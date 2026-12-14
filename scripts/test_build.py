"""Checks on the page shell build.py writes (run: python3 -m unittest scripts/test_build.py)."""
import shutil
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402
from terrain_build import NOTICE  # noqa: E402

VOID = {'meta', 'link', 'input', 'br', 'img', 'hr', 'source', 'path', 'rect'}


class Tags(HTMLParser):
    """Every start tag with its attributes and the text inside it."""

    def __init__(self, src):
        super().__init__()
        self.tags, self.open = [], []
        self.feed(src)

    def handle_starttag(self, tag, attrs):
        t = {'tag': tag, 'attrs': dict(attrs), 'text': ''}
        self.tags.append(t)
        if tag not in VOID:
            self.open.append(t)

    def handle_endtag(self, tag):
        while self.open and self.open.pop()['tag'] != tag:
            pass

    def handle_data(self, data):
        for t in self.open:
            t['text'] += data


class Footer(unittest.TestCase):
    def test_path_profile_footer_carries_the_copernicus_notice(self):
        foot = build.footer('https://example.org', '../', 'github', 'lora-path-profile')
        for sentence in NOTICE:
            self.assertIn(build.E(sentence), foot)

    def test_other_pages_do_not(self):
        for slug in ('lora-link-budget', None):
            self.assertNotIn('WorldDEM', build.footer('https://example.org', '../', 'github', slug))


class Pages(unittest.TestCase):
    """The GitHub Pages build, written to a temporary folder."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        build.build('github', cls.tmp)
        cls.pages = {p.parent.name if p.parent != cls.tmp else '': p.read_text() for p in cls.tmp.rglob('index.html')}

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    def test_every_tool_page_is_built(self):
        self.assertEqual(sorted(self.pages), sorted([''] + [t['slug'] for t in build.TOOLS]))

    def test_skip_link_target_can_take_focus(self):
        # The skip link moves focus to <main> (shell/hub.js) instead of changing location.hash,
        # where the tools keep their settings.
        for slug, page in self.pages.items():
            tags = Tags(page).tags
            self.assertTrue([t for t in tags if t['tag'] == 'a' and 'skip' in t['attrs'].get('class', '')], slug)
            main = [t for t in tags if t['tag'] == 'main']
            self.assertEqual(len(main), 1, slug)
            self.assertEqual(main[0]['attrs'].get('id'), 'main', slug)
            self.assertEqual(main[0]['attrs'].get('tabindex'), '-1', slug)


if __name__ == '__main__':
    unittest.main()
