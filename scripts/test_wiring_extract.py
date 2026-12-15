"""Tests for scripts/wiring_extract.py. Needs a firmware checkout at ../fw-upstream (or $MESHTASTIC_FW)."""
import os
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FW = Path(os.environ.get('MESHTASTIC_FW', ROOT.parent / 'fw-upstream'))
sys.path.insert(0, str(ROOT / 'scripts'))

import wiring_extract as wx  # noqa: E402


def value(pins, name):
    return pins[name][0]


class ExtractEnv(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.promicro = wx.extract_env(FW, 'nrf52_promicro_diy_tcxo')
        cls.tenergy = wx.extract_env(FW, 't-energy-s3_e22')
        cls.ebyte = wx.extract_env(FW, 'EBYTE_ESP32-S3')

    def test_arithmetic_pin_resolves_to_number(self):
        # LORA_CS (32 + 13) is P1.13
        self.assertEqual(value(self.promicro, 'LORA_CS'), 45)
        self.assertEqual(value(self.promicro, 'SX126X_DIO1'), 10)
        self.assertEqual(value(self.promicro, 'SX126X_RXEN'), 17)

    def test_alias_pin_resolves_through_other_macro(self):
        # SX126X_CS is defined as LORA_CS
        self.assertEqual(value(self.promicro, 'SX126X_CS'), 45)
        self.assertEqual(value(self.tenergy, 'LORA_CS'), 5)

    def test_radiolib_nc_is_none(self):
        self.assertIsNone(value(self.promicro, 'SX126X_TXEN'))

    def test_tcxo_optional_is_extracted(self):
        self.assertIs(value(self.promicro, 'TCXO_OPTIONAL'), True)

    def test_flag_macro_is_true(self):
        self.assertIs(value(self.promicro, 'SX126X_DIO2_AS_RF_SWITCH'), True)

    def test_float_macro_keeps_value(self):
        self.assertEqual(value(self.promicro, 'SX126X_DIO3_TCXO_VOLTAGE'), 1.8)

    def test_t_energy_s3_e22_radio_pins(self):
        got = {k: value(self.tenergy, k) for k in ('SX126X_CS', 'SX126X_BUSY', 'SX126X_DIO1', 'SX126X_RESET', 'SX126X_TXEN', 'SX126X_RXEN')}
        self.assertEqual(got, {'SX126X_CS': 5, 'SX126X_BUSY': 48, 'SX126X_DIO1': 47, 'SX126X_RESET': 1, 'SX126X_TXEN': 10, 'SX126X_RXEN': 12})

    def test_active_ifdef_branch_only(self):
        # EBYTE_ESP32-S3 ships option 2: TXEN via DIO2, RXEN on GPIO 10
        self.assertIsNone(value(self.ebyte, 'SX126X_TXEN'))
        self.assertEqual(value(self.ebyte, 'SX126X_RXEN'), 10)
        self.assertEqual(value(self.ebyte, 'SX126X_CS'), 14)

    def test_relative_firmware_path_gives_same_pins(self):
        rel = Path(os.path.relpath(FW))
        self.assertEqual(wx.extract_env(rel, 'nrf52_promicro_diy_tcxo'), self.promicro)

    def test_every_pin_has_a_variant_source_line(self):
        for pins in (self.promicro, self.tenergy, self.ebyte):
            for name, (_, path, line) in pins.items():
                self.assertTrue(path.startswith('variants/'), (name, path))
                self.assertGreater(line, 0, name)


class EnvInfo(unittest.TestCase):
    def test_release_build_is_in_web_flasher(self):
        info = wx.env_info(FW, 'nrf52_promicro_diy_tcxo')
        self.assertEqual(info['display'], 'NRF52 Pro-micro DIY')
        self.assertTrue(info['flasher'])
        self.assertEqual(info['variant'], 'variants/nrf52840/diy/nrf52_promicro_diy_tcxo/variant.h')

    def test_extra_build_is_not_in_web_flasher(self):
        self.assertFalse(wx.env_info(FW, 't-energy-s3_e22')['flasher'])

    def test_release_build_without_a_display_name_is_not_in_web_flasher(self):
        # The web flasher lists boards by their display name; these release builds have none (api.meshtastic.org
        # deviceHardware has no pico2, pico2w, seeed_xiao_rp2040 or seeed_xiao_rp2350).
        for env in ('pico2', 'pico2w', 'seeed_xiao_rp2040', 'seeed_xiao_rp2350'):
            info = wx.env_info(FW, env)
            self.assertIsNone(info['display'], env)
            self.assertFalse(info['flasher'], env)
        for env in ('pico', 'picow', 'meshtastic-diy-v1'):
            self.assertTrue(wx.env_info(FW, env)['flasher'], env)


class PiConfigs(unittest.TestCase):
    def test_meshadv_pins(self):
        conf = wx.pi_configs(FW)['lora-MeshAdv-900M30S.yaml']
        self.assertEqual(conf['lora'], {'Module': 'sx1262', 'CS': 21, 'IRQ': 16, 'Busy': 20, 'Reset': 18, 'TXen': 13, 'RXen': 12,
                                        'DIO3_TCXO_VOLTAGE': True})
        self.assertIn('raspberry-pi', conf['compatible'])
        self.assertIn('Reset: 18', conf['text'])

    def test_only_pi_and_usb_configs(self):
        for conf in wx.pi_configs(FW).values():
            self.assertTrue({'raspberry-pi', 'usb'} & set(conf['compatible']), conf['name'])


class Generated(unittest.TestCase):
    def test_generated_file_is_current(self):
        fresh = wx.render(wx.collect(FW))
        self.assertEqual((ROOT / wx.OUT).read_text(), fresh)


if __name__ == '__main__':
    unittest.main()
