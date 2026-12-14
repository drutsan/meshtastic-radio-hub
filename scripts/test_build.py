"""Checks on the page shell build.py writes (run: python3 -m unittest scripts/test_build.py)."""
import re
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

CSS = re.sub(r'/\*.*?\*/', '', (build.ROOT / 'shell' / 'hub.css').read_text(), flags=re.S)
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


def css_blocks(media):
    """(selector, declarations) of every rule inside @media blocks whose condition contains `media`."""
    out = []
    for m in re.finditer(r'@media([^{]*)\{', CSS):
        if media not in m.group(1):
            continue
        depth, i = 1, m.end()
        while depth:
            depth += {'{': 1, '}': -1}.get(CSS[i], 0)
            i += 1
        out += re.findall(r'([^{}]+)\{([^{}]*)\}', CSS[m.end():i - 1])
    return [(sel.strip(), decl) for sel, decl in out]


def css_rules(selector):
    """Declarations of every rule (in or out of @media) that lists `selector`."""
    return [decl for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', CSS)
            if selector in [s.strip() for s in sel.split(',')]]


class Footer(unittest.TestCase):
    def test_path_profile_footer_carries_the_copernicus_notice(self):
        foot = build.footer('https://example.org', '../', 'github', 'lora-path-profile')
        for sentence in NOTICE:
            self.assertIn(build.E(sentence), foot)

    def test_other_pages_do_not(self):
        for slug in ('lora-link-budget', None):
            self.assertNotIn('WorldDEM', build.footer('https://example.org', '../', 'github', slug))

    def test_the_english_only_notice_says_it_is_english(self):
        # The page itself may be in Ukrainian or Russian; the notice is quoted verbatim in English.
        foot = Tags(build.footer('https://example.org', '../', 'github', 'lora-path-profile'))
        notice = [t for t in foot.tags if 'WorldDEM' in t['text'] and t['tag'] == 'p']
        self.assertTrue(notice)
        self.assertEqual(notice[-1]['attrs'].get('lang'), 'en')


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

    def test_language_buttons_are_named_by_their_visible_text(self):
        # WCAG 2.5.3: "click UA" has to work in voice control, so the name starts with the visible text.
        for slug, page in self.pages.items():
            buttons = [t for t in Tags(page).tags if t['tag'] == 'button' and 'data-lang' in t['attrs']]
            self.assertEqual([b['text'] for b in buttons], ['EN', 'UA', 'RU'], slug)
            for b in buttons:
                name = b['attrs'].get('aria-label', b['text'])
                self.assertTrue(name.startswith(b['text'] + ', '), f'{slug}: {name!r}')
                self.assertEqual(b['attrs'].get('lang'), b['attrs']['data-lang'], slug)

    def test_every_page_names_itself(self):
        # Page-specific CSS (such as the wiring page's print rules) hooks on body[data-page].
        for slug, page in self.pages.items():
            body = next(t for t in Tags(page).tags if t['tag'] == 'body')
            self.assertEqual(body['attrs'].get('data-page'), slug or 'index')


class Print(unittest.TestCase):
    def test_only_the_wiring_page_leaves_its_form_out_of_print(self):
        # Every tool's form is #form; a printed result needs the settings it came from.
        hidden = [sel for sel, decl in css_blocks('print') if 'display: none' in decl and '#form' in sel]
        self.assertTrue(hidden, 'the wiring page prints its form again')
        for sel in hidden:
            for part in sel.split(','):
                if '#form' in part:
                    self.assertTrue(part.strip().startswith('[data-page="meshtastic-wiring"]'), part.strip())


class Fields(unittest.TestCase):
    def test_a_field_marked_invalid_gets_a_red_border(self):
        # The tools mark an out-of-range number with aria-invalid="true"; the shell draws it in the error colour.
        rules = [decl for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', CSS) if '[aria-invalid="true"]' in sel]
        self.assertTrue(any('var(--brand)' in d or 'var(--bad)' in d for d in rules), rules)

    def test_the_note_under_an_invalid_field_is_in_the_error_colour(self):
        # The link budget and the channel calculator write the limits into <small id="<field>Err">.
        rules = [decl for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', CSS) if '[id$="Err"]' in sel]
        self.assertTrue(any('var(--bad)' in d for d in rules), rules)


class HubBar(unittest.TestCase):
    def test_tool_list_wraps_instead_of_hiding_tools(self):
        # On a 375 px phone a scrolling row with a hidden scrollbar showed 2 of 7 tools.
        rules = css_rules('.hub-bar ul')
        self.assertTrue(rules)
        decls = ' '.join(rules)
        self.assertIn('flex-wrap: wrap', decls)
        self.assertNotRegex(decls, r'overflow(-x)?:\s*(auto|scroll|hidden)')
        self.assertNotIn('scrollbar-width: none', decls)
        self.assertFalse(css_rules('.hub-bar ul::-webkit-scrollbar'))


if __name__ == '__main__':
    unittest.main()
