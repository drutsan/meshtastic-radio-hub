#!/usr/bin/env python3
"""Build the path profile page's built-in terrain from Copernicus GLO-90 tiles.

Each 1 x 1 degree Cloud-Optimised GeoTIFF from the public bucket becomes one small file,
pages/lora-path-profile/static/terrain/<cell>.bin:

    bytes 0-3   b'RHT1'
    bytes 4-5   int16 LE  south latitude of the cell
    bytes 6-7   int16 LE  west longitude of the cell
    bytes 8-9   uint16 LE columns
    bytes 10-11 uint16 LE rows
    bytes 12-15 zero
    then a zlib stream of int16 LE heights in metres, row by row from the north; each row is
    stored as differences from the previous sample in that row (the first against 0).

Sample (r, c) sits at lat = south + 1 - r/rows, lon = west + c/cols (PixelIsPoint, as in the
Copernicus tiles). Standard library only, so the build needs no GDAL.

    python3 -I scripts/terrain_build.py cells   # outline + tile list -> scripts/terrain_cells.json
    python3 -I scripts/terrain_build.py build   # tiles -> static/terrain/*.bin, sums, sources, licence, src/0-cells.js

Downloads go to terrain-cache/ (git-ignored) and are fetched once.
"""
import hashlib
import json
import math
import struct
import sys
import urllib.request
import zlib
from pathlib import Path

BUCKET = 'https://copernicus-dem-90m.s3.amazonaws.com'
MAGIC = b'RHT1'
OUTLINE_VERSION = 'v5.1.2'
OUTLINE_URL = f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/{OUTLINE_VERSION}/geojson/ne_10m_admin_0_countries_ukr.geojson'
TILE_LIST_URL = f'{BUCKET}/tileList.txt'
BUFFER = 0.1
LIMIT_BYTES = 120 * 1000 * 1000
NOTICE = (
    'produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
    'provided under COPERNICUS by the European Union and ESA; all rights reserved',
    'The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability '
    'for any use of the Copernicus WorldDEM-90',
)
ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'terrain-cache'
CELLS_JSON = ROOT / 'scripts' / 'terrain_cells.json'
PAGE = ROOT / 'pages' / 'lora-path-profile'
OUT = PAGE / 'static' / 'terrain'


# ---- GeoTIFF reading -------------------------------------------------------------------------

_TYPES = {1: ('B', 1), 2: ('s', 1), 3: ('H', 2), 4: ('I', 4), 6: ('b', 1), 8: ('h', 2), 9: ('i', 4),
          11: ('f', 4), 12: ('d', 8), 16: ('Q', 8)}


def _ifd0(data):
    if len(data) < 8 or data[:2] not in (b'II', b'MM'):
        raise ValueError('not a TIFF file')
    bo = '<' if data[:2] == b'II' else '>'
    magic, off = struct.unpack(bo + 'HI', data[2:8])
    if magic != 42:
        raise ValueError('not a classic TIFF (BigTIFF is not supported)')
    if off + 2 > len(data):
        raise ValueError('truncated TIFF')
    count = struct.unpack(bo + 'H', data[off:off + 2])[0]
    if off + 2 + 12 * count > len(data):
        raise ValueError('truncated TIFF')
    tags = {}
    for i in range(count):
        e = data[off + 2 + 12 * i: off + 14 + 12 * i]
        tag, typ, n = struct.unpack(bo + 'HHI', e[:8])
        if typ not in _TYPES:
            continue
        fmt, size = _TYPES[typ]
        total = size * n
        if total <= 4:
            raw = e[8:8 + total]
        else:
            at = struct.unpack(bo + 'I', e[8:12])[0]
            if at + total > len(data):
                raise ValueError('truncated TIFF')
            raw = data[at:at + total]
        tags[tag] = raw[:n] if typ == 2 else struct.unpack(bo + fmt * n, raw)
    return bo, tags


def _geokey(tags, key):
    keys = tags.get(34735)
    if not keys:
        return None
    for k in range(4, len(keys), 4):
        if keys[k] == key and keys[k + 1] == 0:
            return keys[k + 3]
    return None


def read_cog(data):
    """Heights of a tiled single-band GeoTIFF (float32 or int16), rounded to whole metres.

    Returns {cols, rows, west, north, dlon, dlat, point, heights}; west/north are the raster's
    tie point (the first sample's position when point is True, its corner otherwise).
    """
    bo, tags = _ifd0(data)

    def one(tag, default=None):
        v = tags.get(tag)
        if v is None:
            if default is None:
                raise ValueError(f'TIFF tag {tag} is missing')
            return default
        return v[0]

    if 322 not in tags:
        raise ValueError('only tiled GeoTIFFs are supported')
    cols, rows = one(256), one(257)
    bits, comp, pred = one(258), one(259, 1), one(317, 1)
    fmt, spp = one(339, 1), one(277, 1)
    tw, th = one(322), one(323)
    offsets, counts = tags.get(324), tags.get(325)
    if spp != 1:
        raise ValueError('only single-band files are supported')
    if (fmt, bits) == (3, 32):
        kind, size = 'f', 4
    elif (fmt, bits) == (2, 16):
        kind, size = 'h', 2
    else:
        raise ValueError(f'unsupported sample format {fmt}/{bits} bits')
    if comp not in (1, 8, 32946):
        raise ValueError(f'unsupported compression {comp}')
    if pred not in (1, 2, 3) or (pred == 3 and kind != 'f') or (pred == 2 and kind != 'h'):
        raise ValueError(f'unsupported predictor {pred}')
    scale, tie = tags.get(33550), tags.get(33922)
    if not scale or not tie or len(tie) < 6:
        raise ValueError('the file has no georeferencing')
    across, down = math.ceil(cols / tw), math.ceil(rows / th)
    if not offsets or not counts or len(offsets) < across * down or len(counts) < across * down:
        raise ValueError('tile table is incomplete')
    dlon, dlat = scale[0], scale[1]
    west, north = tie[3] - tie[0] * dlon, tie[4] + tie[1] * dlat
    heights = [0] * (cols * rows)
    row_bytes = tw * size
    for t in range(across * down):
        raw = data[offsets[t]:offsets[t] + counts[t]]
        if len(raw) != counts[t]:
            raise ValueError('truncated TIFF')
        if comp != 1:
            try:
                raw = zlib.decompress(raw)
            except zlib.error as e:
                raise ValueError(f'tile {t} does not decompress: {e}') from None
        if len(raw) < row_bytes * th:
            raise ValueError(f'tile {t} is short')
        ty, tx = divmod(t, across)
        for y in range(th):
            r = ty * th + y
            if r >= rows:
                break
            row = raw[y * row_bytes:(y + 1) * row_bytes]
            if pred == 3:
                acc = bytearray(row)
                for j in range(1, len(acc)):
                    acc[j] = (acc[j] + acc[j - 1]) & 255
                vals = struct.unpack('>%df' % tw, bytes(acc[k * tw + i] for i in range(tw) for k in range(4)))
            else:
                vals = list(struct.unpack(bo + kind * tw, row))
                if pred == 2:
                    for i in range(1, tw):
                        vals[i] = ((vals[i] + vals[i - 1] + 32768) & 0xFFFF) - 32768
            for x in range(tw):
                c = tx * tw + x
                if c >= cols:
                    break
                v = vals[x]
                if not math.isfinite(v):
                    raise ValueError('the file has empty (no-data) samples')
                heights[r * cols + c] = max(-32767, min(32767, math.floor(v + 0.5)))
    return {'cols': cols, 'rows': rows, 'west': west, 'north': north, 'dlon': dlon, 'dlat': dlat,
            'point': _geokey(tags, 1025) == 2, 'heights': heights}


# ---- our .bin format -------------------------------------------------------------------------

def encode_bin(south, west, cols, rows, heights):
    if len(heights) != cols * rows:
        raise ValueError('heights do not match the grid size')
    deltas = []
    for r in range(rows):
        prev = 0
        for v in heights[r * cols:(r + 1) * cols]:
            deltas.append(((v - prev + 32768) & 0xFFFF) - 32768)
            prev = v
    body = zlib.compress(struct.pack('<%dh' % len(deltas), *deltas), 9)
    return MAGIC + struct.pack('<hhHH4x', south, west, cols, rows) + body


def decode_bin(data):
    if data[:4] != MAGIC or len(data) < 16:
        raise ValueError('not a terrain .bin file')
    south, west, cols, rows = struct.unpack('<hhHH', data[4:12])
    try:
        raw = zlib.decompress(data[16:])
    except zlib.error as e:
        raise ValueError(f'terrain body does not decompress: {e}') from None
    if len(raw) != 2 * cols * rows:
        raise ValueError('terrain body has the wrong size')
    deltas = struct.unpack('<%dh' % (cols * rows), raw)
    heights = []
    for r in range(rows):
        prev = 0
        for d in deltas[r * cols:(r + 1) * cols]:
            prev = ((prev + d + 32768) & 0xFFFF) - 32768
            heights.append(prev)
    return {'south': south, 'west': west, 'cols': cols, 'rows': rows, 'heights': heights}


# ---- cells -----------------------------------------------------------------------------------

def cell_name(lat, lon):
    la, lo = math.floor(lat), math.floor(lon)
    return f"{'N' if la >= 0 else 'S'}{abs(la):02d}{'E' if lo >= 0 else 'W'}{abs(lo):03d}"


def _cell_parts(cell):
    return cell[0], int(cell[1:3]), cell[3], int(cell[4:7])


def cog_tile(cell):
    ns, la, ew, lo = _cell_parts(cell)
    return f'Copernicus_DSM_COG_30_{ns}{la:02d}_00_{ew}{lo:03d}_00_DEM'


def cog_url(cell):
    t = cog_tile(cell)
    return f'{BUCKET}/{t}/{t}.tif'


def _inside(lon, lat, rings):
    hit = False
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if (y1 > lat) != (y2 > lat) and lon < x1 + (lat - y1) * (x2 - x1) / (y2 - y1):
                hit = not hit
    return hit


def cells_for_outline(polygons, buffer):
    """Cells touched by the outline (rings of (lon, lat)) widened by `buffer` degrees, sorted."""
    cells = set()
    b = buffer
    offsets = [(0, 0)] + ([(dx, dy) for dx in (-b, 0, b) for dy in (-b, 0, b) if dx or dy] if b else [])
    for ring in polygons:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            n = max(1, math.ceil(math.hypot(x2 - x1, y2 - y1) / 0.05))
            for k in range(n + 1):
                x, y = x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n
                for dx, dy in offsets:
                    cells.add(cell_name(y + dy, x + dx))
    xs = [x for ring in polygons for x, _ in ring]
    ys = [y for ring in polygons for _, y in ring]
    for la in range(math.floor(min(ys)), math.floor(max(ys)) + 1):
        for lo in range(math.floor(min(xs)), math.floor(max(xs)) + 1):
            if _inside(lo + 0.5, la + 0.5, polygons):
                cells.add(cell_name(la + 0.5, lo + 0.5))
    return sorted(cells)


def filter_existing(cells, tile_list_text):
    """Split cells into those the bucket's tileList.txt has and those it has not (open sea)."""
    have = {line.strip() for line in tile_list_text.splitlines() if line.strip()}
    existing = [c for c in cells if cog_tile(c) in have]
    return existing, [c for c in cells if cog_tile(c) not in have]


# ---- Outputs ---------------------------------------------------------------------------------

def _rings(geometry):
    polys = geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else [geometry['coordinates']]
    return [[(float(x), float(y)) for x, y, *_ in ring] for poly in polys for ring in poly]


def cells_json(outline, tile_list_text, buffer=BUFFER):
    """The built-in cell list: cells along the Ukraine outline (buffered) that have a tile, and the
    open-sea cells (no tile) inside the outline's whole-degree bounding box."""
    feats = [f for f in outline['features'] if f['properties'].get('ADM0_A3') == 'UKR']
    if len(feats) != 1:
        raise ValueError(f'expected one UKR feature, found {len(feats)}')
    rings = _rings(feats[0]['geometry'])
    cells, _ = filter_existing(cells_for_outline(rings, buffer), tile_list_text)
    xs = [x for r in rings for x, _ in r]
    ys = [y for r in rings for _, y in r]
    box = [cell_name(la + 0.5, lo + 0.5) for la in range(math.floor(min(ys)), math.floor(max(ys)) + 1)
           for lo in range(math.floor(min(xs)), math.floor(max(xs)) + 1)]
    _, sea = filter_existing(box, tile_list_text)
    return {'outline_url': OUTLINE_URL, 'outline_version': OUTLINE_VERSION, 'tile_list_url': TILE_LIST_URL,
            'buffer': buffer, 'cells': cells, 'sea': sorted(sea)}


def cells_js(cells, sea):
    q = lambda xs: json.dumps(sorted(xs), separators=(',', ':'))  # noqa: E731
    return ('// Built-in terrain cells and open-sea cells (0 m). Written by scripts/terrain_build.py; do not edit.\n'
            f'const BUILTIN_CELLS = new Set({q(cells)});\n'
            f'const SEA_CELLS = new Set({q(sea)});\n')


def license_text():
    return f"""Terrain data in this folder

The *.bin files are derived from the Copernicus GLO-90 digital surface model (Copernicus WorldDEM-90,
3 arc-second grid): each 1 x 1 degree tile was read from the public bucket {BUCKET},
rounded to whole metres and stored as int16 row differences in a zlib stream (format described in
scripts/terrain_build.py). SOURCES.txt lists the source tile of every file, SHA256SUMS their hashes.

Notice required by the Copernicus WorldDEM-90 licence:

  {NOTICE[0]}.

  {NOTICE[1]}.

The data is used under that licence, not under the MIT licence of the code in this repository; the MIT
licence does not cover these files. Anyone who passes these files on is bound by the same obligations,
including keeping this notice. Their use here does not mean that Copernicus, ESA, the European Union,
DLR or Airbus endorse this project.

The licence: https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf
"""


# ---- CLI -------------------------------------------------------------------------------------

def _fetch(url, dest):
    """Download url to dest once (via a .part file)."""
    if dest.exists():
        return dest.read_bytes()
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={'User-Agent': 'radio-hub-terrain-build'})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    part = dest.with_suffix(dest.suffix + '.part')
    part.write_bytes(data)
    part.replace(dest)
    return data


def cmd_cells():
    outline = json.loads(_fetch(OUTLINE_URL, CACHE / f'ne_10m_admin_0_countries_ukr-{OUTLINE_VERSION}.geojson'))
    tiles = _fetch(TILE_LIST_URL, CACHE / 'tileList.txt').decode()
    j = cells_json(outline, tiles)
    CELLS_JSON.write_text(json.dumps(j, indent=1) + '\n')
    print(f"{len(j['cells'])} cells with tiles, {len(j['sea'])} open-sea cells -> {CELLS_JSON.relative_to(ROOT)}")
    return 0


def _grid(tile, cell):
    ns, la, ew, lo = _cell_parts(cell)
    south, west = la if ns == 'N' else -la, lo if ew == 'E' else -lo
    ok = (tile['point'] and abs(tile['north'] - (south + 1)) < 1e-9 and abs(tile['west'] - west) < 1e-9
          and abs(tile['dlat'] * tile['rows'] - 1) < 1e-9 and abs(tile['dlon'] * tile['cols'] - 1) < 1e-9)
    if not ok:
        raise ValueError(f'{cell}: unexpected grid {tile["cols"]}x{tile["rows"]} at {tile["west"]}, {tile["north"]}')
    return south, west


def cmd_build():
    j = json.loads(CELLS_JSON.read_text())
    cells, out, total = j['cells'], {}, 0
    for i, cell in enumerate(cells, 1):
        tile = read_cog(_fetch(cog_url(cell), CACHE / (cog_tile(cell) + '.tif')))
        south, west = _grid(tile, cell)
        out[cell] = encode_bin(south, west, tile['cols'], tile['rows'], tile['heights'])
        total += len(out[cell])
        print(f'{i}/{len(cells)} {cell} {len(out[cell])} bytes', flush=True)
        if i == 10 and total / i * len(cells) > LIMIT_BYTES:
            print(f'stop: projected total {total / i * len(cells) / 1e6:.0f} MB is over {LIMIT_BYTES / 1e6:.0f} MB; nothing written')
            return 2
    if total > LIMIT_BYTES:
        print(f'stop: total {total / 1e6:.1f} MB is over {LIMIT_BYTES / 1e6:.0f} MB; nothing written')
        return 2
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.bin'):
        if old.stem not in out:
            old.unlink()
    for cell, data in out.items():
        (OUT / f'{cell}.bin').write_bytes(data)
    (OUT / 'SHA256SUMS').write_text(''.join(f'{hashlib.sha256(d).hexdigest()}  {c}.bin\n' for c, d in sorted(out.items())))
    (OUT / 'SOURCES.txt').write_text(f'# cell  source tile (Copernicus GLO-90 DSM); cells from {j["outline_url"]} buffered {j["buffer"]} degrees\n'
                                     + ''.join(f'{c}  {cog_url(c)}\n' for c in sorted(out)))
    (OUT / 'DATA-LICENSE').write_text(license_text())
    (PAGE / 'src' / '0-cells.js').write_text(cells_js(cells, j['sea']))
    print(f'{len(out)} cells, {total} bytes ({total / 1e6:.1f} MB) -> {OUT.relative_to(ROOT)}')
    return 0


if __name__ == '__main__':
    cmds = {'cells': cmd_cells, 'build': cmd_build}
    if len(sys.argv) != 2 or sys.argv[1] not in cmds:
        print(__doc__)
        sys.exit(1)
    sys.exit(cmds[sys.argv[1]]())
