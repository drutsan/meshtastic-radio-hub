"""Checks on the page shell build.py writes (run: python3 -m unittest scripts/test_build.py)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402
from terrain_build import NOTICE  # noqa: E402


class Footer(unittest.TestCase):
    def test_path_profile_footer_carries_the_copernicus_notice(self):
        foot = build.footer('https://example.org', '../', 'github', 'lora-path-profile')
        for sentence in NOTICE:
            self.assertIn(build.E(sentence), foot)

    def test_other_pages_do_not(self):
        for slug in ('lora-link-budget', None):
            self.assertNotIn('WorldDEM', build.footer('https://example.org', '../', 'github', slug))


if __name__ == '__main__':
    unittest.main()
