"""Tests for scripts/terrain_build.py. Fixtures come from scripts/make_terrain_fixtures.py."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from terrain_build import (NOTICE, cell_name, cells_for_outline, cells_js, cells_json, cog_tile,  # noqa: E402
                           cog_url, decode_bin, encode_bin, filter_existing, license_text, read_cog)


def FIX(name):
    return (ROOT / 'scripts' / 'fixtures' / name).read_bytes()


def square(lon0, lon1, lat0, lat1):
    return [[(lon0, lat0), (lon1, lat0), (lon1, lat1), (lon0, lat1), (lon0, lat0)]]


H = [500 if (r, c) == (5, 6) else 100 + 10 * r + c for r in range(12) for c in range(12)]


class ReadCog(unittest.TestCase):
    def test_read_cog_deflate_predictor3(self):
        t = read_cog(FIX('N10E020_deflate_p3.tif'))
        self.assertEqual((t['cols'], t['rows'], t['west'], t['north'], t['point']), (12, 12, 20.0, 11.0, True))
        self.assertAlmostEqual(t['dlon'], 1 / 12)
        self.assertAlmostEqual(t['dlat'], 1 / 12)
        self.assertEqual(t['heights'][0], 100)
        self.assertEqual(t['heights'][5 * 12 + 6], 500)
        self.assertEqual(t['heights'][-1], 221)

    def test_read_cog_int16_tiles(self):
        t = read_cog(FIX('N10E020_int16_tiles.tif'))
        self.assertEqual((t['cols'], t['rows']), (12, 12))
        self.assertEqual(t['heights'], H)

    def test_read_cog_rejects_other_files(self):
        with self.assertRaises(ValueError):
            read_cog(b'\xff\xd8\xff\xe0' + b'0' * 100)
        data = FIX('N10E020_deflate_p3.tif')
        with self.assertRaises(ValueError):
            read_cog(data[:len(data) // 2])


class Bin(unittest.TestCase):
    def test_bin_roundtrip(self):
        data = encode_bin(10, 20, 12, 12, H)
        self.assertEqual(data[:4], b'RHT1')
        self.assertEqual(decode_bin(data), {'south': 10, 'west': 20, 'cols': 12, 'rows': 12, 'heights': H})

    def test_bin_negative_heights(self):
        hs = [-369, 0, 2061, -1]
        self.assertEqual(decode_bin(encode_bin(-1, -2, 2, 2, hs))['heights'], hs)

    def test_bin_rejects_other_files(self):
        with self.assertRaises(ValueError):
            decode_bin(b'XXXX' + bytes(20))


class Cells(unittest.TestCase):
    def test_cell_name(self):
        self.assertEqual(cell_name(49.5, 24.5), 'N49E024')
        self.assertEqual(cell_name(-0.5, -0.5), 'S01W001')
        self.assertEqual(cell_name(0.0, 0.0), 'N00E000')

    def test_cog_url(self):
        self.assertEqual(cog_url('N49E024'), 'https://copernicus-dem-90m.s3.amazonaws.com/Copernicus_DSM_COG_30_N49_00_E024_00_DEM/Copernicus_DSM_COG_30_N49_00_E024_00_DEM.tif')
        self.assertEqual(cog_url('S01W001'), 'https://copernicus-dem-90m.s3.amazonaws.com/Copernicus_DSM_COG_30_S01_00_W001_00_DEM/Copernicus_DSM_COG_30_S01_00_W001_00_DEM.tif')

    def test_cells_for_outline_square(self):
        self.assertEqual(cells_for_outline(square(20.5, 21.5, 10.5, 11.5), 0.1), ['N10E020', 'N10E021', 'N11E020', 'N11E021'])

    def test_cells_for_outline_buffer_crosses(self):
        self.assertEqual(cells_for_outline(square(20.2, 20.8, 10.2, 10.95), 0.1), ['N10E020', 'N11E020'])
        self.assertEqual(cells_for_outline(square(20.2, 20.8, 10.2, 10.95), 0), ['N10E020'])

    def test_cells_for_outline_inner_cells(self):
        # A big square: cells with no edge in them are found by their centres.
        self.assertIn('N12E022', cells_for_outline(square(20.5, 24.5, 10.5, 14.5), 0.1))

    def test_filter_existing(self):
        self.assertEqual(filter_existing(['N10E020', 'N11E020'], 'Copernicus_DSM_COG_30_N10_00_E020_00_DEM\n'), (['N10E020'], ['N11E020']))



class Outputs(unittest.TestCase):
    OUTLINE = {'type': 'FeatureCollection', 'features': [
        {'properties': {'ADM0_A3': 'POL'}, 'geometry': {'type': 'Polygon', 'coordinates': [[[0.5, 0.5], [1.5, 0.5], [1.5, 1.5], [0.5, 0.5]]]}},
        {'properties': {'ADM0_A3': 'UKR'}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [
            [[[20.5, 10.5], [22.5, 10.5], [22.5, 11.5], [20.5, 11.5], [20.5, 10.5]]],
            [[[20.5, 12.2], [20.8, 12.2], [20.8, 12.6], [20.5, 12.2]]]]}}]}

    def test_cells_json_shape(self):
        tiles = '\n'.join(cog_tile(c) for c in ['N10E020', 'N10E021', 'N10E022', 'N11E020', 'N11E021', 'N12E020', 'N12E022'])
        j = cells_json(self.OUTLINE, tiles)
        self.assertEqual(sorted(j), ['buffer', 'cells', 'outline_url', 'outline_version', 'sea', 'tile_list_url'])
        self.assertEqual(j['outline_version'], 'v5.1.2')
        self.assertEqual(j['buffer'], 0.1)
        self.assertIn('ne_10m_admin_0_countries_ukr.geojson', j['outline_url'])
        self.assertEqual(j['cells'], ['N10E020', 'N10E021', 'N10E022', 'N11E020', 'N11E021', 'N12E020'])
        # Whole-degree box 10-12 N x 20-22 E: cells with no tile are open sea; listed tiles never are.
        self.assertEqual(j['sea'], ['N11E022', 'N12E021'])
        self.assertFalse(set(j['sea']) & set(j['cells']))
        self.assertNotIn('N12E022', j['sea'])

    def test_cells_js(self):
        js = cells_js(['N10E020', 'N11E020'], ['N45E031'])
        self.assertIn('const BUILTIN_CELLS = new Set(["N10E020","N11E020"]);', js)
        self.assertIn('const SEA_CELLS = new Set(["N45E031"]);', js)

    def test_license_text(self):
        text = license_text()
        self.assertIn('produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved', text)
        self.assertIn('The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-90', text)
        self.assertIn('MIT', text)
        self.assertEqual(NOTICE[0][:22], 'produced using Coperni')


if __name__ == '__main__':
    unittest.main()
