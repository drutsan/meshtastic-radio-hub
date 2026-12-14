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
"""
import math
import struct
import zlib

BUCKET = 'https://copernicus-dem-90m.s3.amazonaws.com'
MAGIC = b'RHT1'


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
