#!/usr/bin/env python3
"""Write the small terrain fixtures used by scripts/test_terrain_build.py and scripts/test_profile.js.

Fixture cell N10E020: 12 x 12 samples, PixelIsPoint, tie point (20.0, 11.0), 1/12 degree spacing,
height(r, c) = 100 + 10*r + c except (5, 6) = 500. The float32 file adds 0.4 to every value.
The zlib fixtures hold payload() compressed in different ways, for the page's own inflate.

Usage: python3 scripts/make_terrain_fixtures.py
"""
import math
import struct
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import terrain_build  # noqa: E402

OUT = ROOT / 'scripts' / 'fixtures'
N = 12


def height(r, c):
    return 500 if (r, c) == (5, 6) else 100 + 10 * r + c


def payload():
    """65 536 LCG bytes, a repeated sentence, then zeros: random, repetitive and flat data in one stream."""
    out = bytearray()
    x = 1
    for _ in range(65536):
        x = (1103515245 * x + 12345) % 2 ** 31
        out.append((x >> 16) & 255)
    out += b'Meshtastic path profile ' * 4000
    out += bytes(40000)
    return bytes(out)


def tiff(values, *, float32, tile, compression, predictor, big_endian=False):
    """A tiled GeoTIFF of an N x N grid (values row-major from north), little-endian unless big_endian."""
    bo = '>' if big_endian else '<'
    across = math.ceil(N / tile)
    tiles = []
    for ty in range(across):
        for tx in range(across):
            rows = []
            for y in range(tile):
                row = []
                for x in range(tile):
                    r, c = ty * tile + y, tx * tile + x
                    row.append(values[r * N + c] if r < N and c < N else 0)
                if float32:
                    raw = struct.pack('>%df' % tile, *row)
                    if predictor == 3:
                        planes = b''.join(bytes(raw[4 * i + k] for i in range(tile)) for k in range(4))
                        raw = bytes([planes[0]] + [(planes[j] - planes[j - 1]) & 255 for j in range(1, len(planes))])
                    else:
                        raw = struct.pack(bo + '%df' % tile, *row)
                else:
                    if predictor == 2:
                        row = [row[0]] + [((row[i] - row[i - 1] + 32768) & 0xffff) - 32768 for i in range(1, tile)]
                    raw = struct.pack(bo + '%dh' % tile, *row)
                rows.append(raw)
            data = b''.join(rows)
            tiles.append(zlib.compress(data, 9) if compression == 8 else data)
    entries = [
        (256, 4, [N]), (257, 4, [N]), (258, 3, [32 if float32 else 16]), (259, 3, [compression]),
        (262, 3, [1]), (277, 3, [1]), (284, 3, [1]), (317, 3, [predictor]),
        (322, 3, [tile]), (323, 3, [tile]), (324, 4, None), (325, 4, [len(t) for t in tiles]),
        (339, 3, [3 if float32 else 2]),
        (33550, 12, [1 / 12, 1 / 12, 0.0]), (33922, 12, [0.0, 0.0, 0.0, 20.0, 11.0, 0.0]),
        (34735, 3, [1, 1, 0, 3, 1024, 0, 1, 2, 1025, 0, 1, 2, 2048, 0, 1, 4326]),
    ]
    size = {3: 2, 4: 4, 12: 8}
    fmt = {3: 'H', 4: 'I', 12: 'd'}
    ifd_off = 8
    ifd_len = 2 + 12 * len(entries) + 4
    extra_off = ifd_off + ifd_len
    extra = bytearray()
    # Tile data goes after the IFD's out-of-line values, so the offsets are known once those are laid out.
    blobs = []
    for tag, typ, vals in entries:
        count = len(tiles) if vals is None else len(vals)
        blobs.append((tag, typ, vals, count))
    out_of_line = sum(size[typ] * count for _, typ, _, count in blobs if size[typ] * count > 4)
    data_off = extra_off + out_of_line
    offsets, pos = [], data_off
    for t in tiles:
        offsets.append(pos)
        pos += len(t)
    ifd = struct.pack(bo + 'H', len(blobs))
    for tag, typ, vals, count in blobs:
        vals = offsets if vals is None else vals
        packed = struct.pack(bo + '%d%s' % (count, fmt[typ]), *vals)
        if len(packed) <= 4:
            ifd += struct.pack(bo + 'HHI', tag, typ, count) + packed.ljust(4, b'\0')
        else:
            ifd += struct.pack(bo + 'HHII', tag, typ, count, extra_off + len(extra))
            extra += packed
    ifd += struct.pack(bo + 'I', 0)
    return (b'MM' if big_endian else b'II') + struct.pack(bo + 'HI', 42, ifd_off) + ifd + bytes(extra) + b''.join(tiles)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    ints = [height(r, c) for r in range(N) for c in range(N)]
    floats = [v + 0.4 for v in ints]
    (OUT / 'N10E020_deflate_p3.tif').write_bytes(tiff(floats, float32=True, tile=16, compression=8, predictor=3))
    (OUT / 'N10E020_int16_tiles.tif').write_bytes(tiff(ints, float32=False, tile=8, compression=1, predictor=1))
    (OUT / 'N10E020_int16_p2.tif').write_bytes(tiff(ints, float32=False, tile=8, compression=8, predictor=2))
    (OUT / 'N10E020_be_float.tif').write_bytes(tiff(floats, float32=True, tile=16, compression=8, predictor=1, big_endian=True))
    spike = list(floats)
    spike[3 * N + 4] = 2.5e38  # a damaged download: one impossible height
    (OUT / 'N10E020_spike.tif').write_bytes(tiff(spike, float32=True, tile=16, compression=8, predictor=1))
    (OUT / 'N10E020.bin').write_bytes(terrain_build.encode_bin(10, 20, N, N, ints))
    p = payload()
    for level in (0, 1, 6, 9):
        (OUT / f'zlib_l{level}.z').write_bytes(zlib.compress(p, level))
    fixed = zlib.compressobj(9, zlib.DEFLATED, 15, 9, zlib.Z_FIXED)
    (OUT / 'zlib_fixed.z').write_bytes(fixed.compress(p) + fixed.flush())
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size)


if __name__ == '__main__':
    main()
