"""Checks on the page shell build.py writes (run: python3 -m unittest scripts/test_build.py)."""
import html
import json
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


def without_media(media):
    """The stylesheet with every @media block whose condition contains `media` cut out."""
    out, i = '', 0
    for m in re.finditer(r'@media([^{]*)\{', CSS):
        if media not in m.group(1) or m.start() < i:
            continue
        out += CSS[i:m.start()]
        depth, j = 1, m.end()
        while depth:
            depth += {'{': 1, '}': -1}.get(CSS[j], 0)
            j += 1
        i = j
    return out + CSS[i:]


def props(decls):
    """{property: value} of declarations; a later one wins, as in the browser."""
    return {k.strip(): v.strip() for d in decls for k, v in re.findall(r'([\w-]+)\s*:\s*([^;]+)', d)}


def screen(selector):
    """Declarations of `selector` on screen (print rules left out), merged."""
    return props(d for sel, d in re.findall(r'([^{}]+)\{([^{}]*)\}', without_media('print'))
                 if selector in [s.strip() for s in sel.split(',')])


def printed(selector):
    """Declarations that @media print adds for `selector`, merged."""
    return props(d for sel, d in css_blocks('print') if selector in [s.strip() for s in sel.split(',')])


ROOT_VARS = props([re.search(r':root\s*\{([^}]*)\}', CSS).group(1)])


def colour(value, scope=None):
    """(r, g, b) of a hex colour or var(--x), looked up first in `scope` (custom properties set there), then :root."""
    value = value.strip()
    m = re.fullmatch(r'var\((--[\w-]+)\)', value)
    if m:
        return colour((scope or {}).get(m.group(1)) or ROOT_VARS[m.group(1)])
    h = value.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))


def contrast(a, b):
    """WCAG 2 contrast ratio of two (r, g, b) colours."""
    def lum(c):
        ch = [x / 255 for x in c]
        ch = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in ch]
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


WHITE = (255, 255, 255)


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
        # The English pages; scripts/test_lang.py checks the ones in uk/ and ru/.
        cls.pages = {p.parent.name if p.parent != cls.tmp else '': p.read_text() for p in cls.tmp.rglob('index.html')
                     if p.relative_to(cls.tmp).parts[0] not in ('uk', 'ru')}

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

    def test_language_links_are_named_by_their_visible_text(self):
        # WCAG 2.5.3: "click UA" has to work in voice control, so the name starts with the visible text.
        for slug, page in self.pages.items():
            links = [t for t in Tags(page).tags if t['tag'] == 'a' and 'data-lang' in t['attrs']]
            self.assertEqual([b['text'] for b in links], ['EN', 'UA', 'RU'], slug)
            for b in links:
                name = b['attrs'].get('aria-label', b['text'])
                self.assertTrue(name.startswith(b['text'] + ', '), f'{slug}: {name!r}')
                self.assertEqual(b['attrs'].get('lang'), b['attrs']['data-lang'], slug)

    def test_static_text_is_the_english_the_shell_switches_from(self):
        # Without JavaScript (and for crawlers) the page shows the English written into the HTML; shell/hub.js
        # replaces it from tools.json. pages/index/body.html repeats some of it, so the two must not drift.
        def lookup(key):
            v = build.hub_data()
            for k in key.split('.'):
                v = v[k]
            return build.en(v)
        for slug, page in self.pages.items():
            for t in Tags(page).tags:
                key = t['attrs'].get('data-s')
                if key:
                    self.assertEqual(' '.join(t['text'].split()), ' '.join(lookup(key).split()), f'{slug or "index"}: {key}')

    def test_every_page_names_itself(self):
        # Page-specific CSS (such as the wiring page's print rules) hooks on body[data-page].
        for slug, page in self.pages.items():
            body = next(t for t in Tags(page).tags if t['tag'] == 'body')
            self.assertEqual(body['attrs'].get('data-page'), slug or 'index')


class StructuredData(unittest.TestCase):
    """The perunlight copy's ld+json (ld_json() needs no private footer details)."""

    @staticmethod
    def graph(slug):
        canonical = f'{build.SITE}/tools/{slug + "/" if slug else ""}'
        tag = build.ld_json(slug, 'Title | Perunlight', 'Description.', canonical)
        return json.loads(re.search(r'>(.*)</script>', tag, re.S).group(1).replace('<\\/', '</'))['@graph']

    def test_graph_is_the_page_and_its_breadcrumbs_only(self):
        # Search engines read WebApplication as an app listing and want ratings or reviews for it, which a free tool
        # page has none of; the page and its breadcrumb trail are all the structured data these pages carry.
        for slug in [''] + [t['slug'] for t in build.TOOLS]:
            nodes = self.graph(slug)
            self.assertEqual(sorted(n['@type'] for n in nodes), ['BreadcrumbList', 'WebPage'], slug or 'hub index')
            canonical = f'{build.SITE}/tools/{slug + "/" if slug else ""}'
            page = next(n for n in nodes if n['@type'] == 'WebPage')
            self.assertEqual(page['url'], canonical, slug)
            crumbs = next(n for n in nodes if n['@type'] == 'BreadcrumbList')['itemListElement']
            self.assertEqual(crumbs[-1]['item'], canonical, slug)

class Print(unittest.TestCase):
    def test_only_the_wiring_page_leaves_its_form_out_of_print(self):
        # Every tool's form is #form; a printed result needs the settings it came from.
        hidden = [sel for sel, decl in css_blocks('print') if 'display: none' in decl and '#form' in sel]
        self.assertTrue(hidden, 'the wiring page prints its form again')
        for sel in hidden:
            for part in sel.split(','):
                if '#form' in part:
                    self.assertTrue(part.strip().startswith('[data-page="meshtastic-wiring"]'), part.strip())

    def test_boot_log_evidence_wraps_on_paper(self):
        # A diagnosis quotes the log lines that prove it in <pre>; on paper a line cut at the margin loses the proof.
        pre = printed('.f pre')
        self.assertEqual(pre.get('white-space'), 'pre-wrap', pre)
        self.assertEqual(pre.get('overflow'), 'visible', pre)

    def test_boot_log_doctor_prints_the_diagnosis_without_the_log_box(self):
        # A textarea prints as one cut-off box that cannot split across pages (page 1 came out empty), and the
        # Open file, Clear and example buttons do nothing on paper; the evidence lines carry the log that matters.
        hidden = [p.strip() for sel, decl in css_blocks('print') if 'display: none' in decl for p in sel.split(',')]
        self.assertIn('[data-page="meshtastic-boot-log-doctor"] .panel:has(#log)', hidden)
        self.assertIn('#copyrow', hidden)

    def test_light_text_of_dark_panels_and_the_footer_prints_dark(self):
        # Paper is white: the planner's parts list and the footer turn their light-on-dark text dark,
        # through the colours their children take (custom properties inherit).
        for scope in ('.dark', '.site-foot'):
            vars_ = printed(scope)
            for var in ('--on-dark', '--on-dark-2', '--brand-on-dark'):
                self.assertIn(var, vars_, f'{scope} keeps the screen {var} on paper')
                self.assertGreaterEqual(contrast(colour(vars_[var], vars_), WHITE), 4.5, f'{scope} {var}')
            self.assertGreaterEqual(contrast(colour(vars_['color']), WHITE), 4.5, scope)

    def test_white_text_on_a_filled_label_prints_dark(self):
        # Browsers drop backgrounds when printing by default, which left white text (the index's Open buttons,
        # the planner's step numbers) on white paper.
        for sel in ('.btn', 'legend .n'):
            p = printed(sel)
            self.assertIn(p.get('background'), ('none', 'transparent'), sel)
            self.assertGreaterEqual(contrast(colour(p['color']), WHITE), 4.5, sel)


class Contrast(unittest.TestCase):
    def test_a_disabled_button_looks_off_and_ignores_hover(self):
        # The cases page disables its STL downloads while a size is wrong; they looked and hovered like live ones.
        for sel in ('.btn:disabled', '.btn:disabled:hover'):
            p = screen(sel)
            self.assertEqual(p.get('cursor'), 'not-allowed', sel)
            self.assertNotIn('brand', p.get('background', ''), sel)
            self.assertNotEqual(p.get('background'), screen('.btn').get('background'), sel)
            self.assertGreaterEqual(contrast(colour(p['color']), colour(p['background'])), 4.5, sel)

    def test_placeholder_text_is_readable(self):
        # WCAG 1.4.3: the search fields' only examples ("e.g. 433 or nRF52") are placeholders.
        p = screen('input::placeholder')
        a = float(p.get('opacity', '1'))
        for ground in ('--ground', '--bad-bg'):
            bg = colour(f'var({ground})')
            seen = tuple(round(a * c + (1 - a) * g) for c, g in zip(colour(p['color']), bg))
            self.assertGreaterEqual(contrast(seen, bg), 4.5, f'{p} on {ground}')

    def test_focus_ring_shows_on_dark_panels(self):
        # WCAG 1.4.11: the brand ring is 2.68:1 on the planner's dark parts panel.
        for scope in ('.dark', '.site-foot'):
            ring = screen(f'{scope} :focus-visible').get('outline-color', 'var(--brand)')
            self.assertGreaterEqual(contrast(colour(ring), colour('var(--ink)')), 3, scope)


class Fields(unittest.TestCase):
    def test_a_field_marked_invalid_gets_a_red_border(self):
        # The tools mark an out-of-range number with aria-invalid="true"; the shell draws it in the error colour.
        rules = [decl for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', CSS) if '[aria-invalid="true"]' in sel]
        self.assertTrue(any('var(--brand)' in d or 'var(--bad)' in d for d in rules), rules)

    def test_the_note_under_an_invalid_field_is_in_the_error_colour(self):
        # The link budget and the channel calculator write the limits into <small id="<field>Err">.
        rules = [decl for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', CSS) if '[id$="Err"]' in sel]
        self.assertTrue(any('var(--bad)' in d for d in rules), rules)


class HubText(unittest.TestCase):
    """What the hub index says about the tools, in all three languages."""

    @staticmethod
    def page_source(slug):
        d = build.ROOT / 'pages' / slug
        return '\n'.join(p.read_text() for p in [d / 'body.html', *sorted(d.glob('src/*.js')), *d.glob('app.js')])

    def test_the_build_group_text_covers_each_of_its_tools(self):
        # The group text is the heading over all of its cards; it spoke only of antennas.
        words = {'lora-antenna-calculator': {'en': 'antenna', 'ru': 'антенн', 'uk': 'антен'},
                 'meshtastic-wiring': {'en': 'wire', 'ru': 'распа', 'uk': 'розпа'},
                 'meshtastic-cases': {'en': 'case', 'ru': 'корпус', 'uk': 'корпус'}}
        group = next(g for g in build.DATA['groups'] if g['id'] == 'build')
        self.assertEqual(sorted(t['slug'] for t in build.TOOLS if t['group'] == 'build'), sorted(words))
        for slug, w in words.items():
            for lang, stem in w.items():
                self.assertIn(stem, group['text'][lang].lower(), f'{slug} {lang}')

    def test_the_hub_description_and_lede_name_the_cases(self):
        hub = build.DATA['hub']
        self.assertIn('case', hub['desc']['en'])
        for lang, stem in {'en': 'case', 'ru': 'корпус', 'uk': 'корпус'}.items():
            self.assertIn(stem, hub['lede'][lang], lang)

    def test_the_hub_says_which_cable_figures_are_not_datasheet_values(self):
        # The link budget takes РК cables from typical reference figures, not from a maker's datasheet.
        self.assertIn('typical reference figures for РК cables', self.page_source('lora-link-budget'))
        for lang, stem in {'en': 'typical', 'ru': 'типов', 'uk': 'типов'}.items():
            self.assertIn(stem, build.DATA['hub']['a2'][lang], lang)
            self.assertIn('РК', build.DATA['hub']['a2'][lang], lang)

    def test_the_channel_card_promises_no_qr_reader_the_page_lacks(self):
        # The page decodes the link a QR code holds; it reads no image and no camera.
        src = self.page_source('meshtastic-channel-calculator')
        self.assertNotRegex(src, r'BarcodeDetector|getUserMedia|type="file"|FileReader')
        card = build.BY_SLUG['meshtastic-channel-calculator']['card']
        self.assertNotRegex(card['en'], r'(?:and|or) QR codes')
        self.assertRegex(card['en'], r'links (?:behind|from|in) QR codes')

    def test_the_path_card_names_every_tile_format_the_page_reads(self):
        self.assertIn('.hgt', self.page_source('lora-path-profile'))
        for lang, text in build.BY_SLUG['lora-path-profile']['card'].items():
            self.assertIn('Copernicus', text, lang)
            self.assertIn('SRTM', text, lang)


class Readme(unittest.TestCase):
    README = (build.ROOT / 'README.md').read_text()

    @staticmethod
    def cited():
        """(page, text) of the English Sources section of every page."""
        for d in sorted((build.ROOT / 'pages').iterdir()):
            body = d / 'body.html'
            if body.exists():
                for m in re.finditer(r'<h2[^>]*>[^<]*[Ss]ources</h2>(.*?)</section>', body.read_text(), re.S):
                    yield d.name, html.unescape(re.sub(r'<[^>]+>', ' ', m.group(1)))

    def test_readme_names_every_source_file_datasheet_and_maker_the_pages_cite(self):
        seen, missing = 0, []
        for slug, text in self.cited():
            files = re.findall(r'\b[\w-]+\.(?:cpp|h|proto)\b', text)
            chips = re.findall(r'\b(?:SX\d{4}(?:/\d)?|LLCC68|LR\d{4})\b', text)
            makers = [m for m in ('Semtech', 'Times Microwave', 'Belden', 'Amphenol', 'TE', 'RadioLib', 'ITU-R', 'Copernicus')
                      if re.search(rf'\b{m}\b', text)]
            for name in files + chips + makers:
                seen += 1
                if not re.search(rf'(?<![\w-]){re.escape(name)}(?![\w-])', self.README):
                    missing.append(f'{slug}: {name}')
        self.assertGreater(seen, 10)
        self.assertEqual(missing, [])

    def test_the_whole_suite_says_which_test_needs_the_firmware_checkout(self):
        # scripts/test_wiring_extract.py errors without ../fw-upstream or $MESHTASTIC_FW; on a fresh clone the
        # suite as written failed with 5 errors.
        start = self.README.index('The whole suite')
        intro, block = re.match(r'(.*?)```\n(.*?)```', self.README[start:], re.S).groups()
        lines = [ln for ln in block.splitlines() if 'test_wiring_extract' in ln]
        for ln in lines:
            self.assertNotRegex(ln, r'test_(?:build|i18n|terrain_build)\.py', 'the firmware test takes the others down with it')
        if lines:
            self.assertRegex(intro, r'fw-upstream|MESHTASTIC_FW')


def png_size(path):
    head = path.read_bytes()[:24]
    assert head[:8] == b'\x89PNG\r\n\x1a\n', path
    return int.from_bytes(head[16:20], 'big'), int.from_bytes(head[20:24], 'big')


class OwnModels(unittest.TestCase):
    """Our own cases on the cases page: the files their tables link, the pictures they show, and nothing else in models/."""
    DIR = build.ROOT / 'pages' / 'meshtastic-cases' / 'static' / 'models'
    BODY = (build.ROOT / 'pages' / 'meshtastic-cases' / 'body.html').read_text()
    SRC = (build.ROOT / 'pages' / 'meshtastic-cases' / 'src' / '1-data.js').read_text()
    VIEWS = ('closed', 'open', 'exploded', 'print')

    @classmethod
    def block(cls):
        return re.search(r'\nconst OWN = \[(.*?)\n\];', cls.SRC, re.S).group(1)

    @classmethod
    def listed(cls):
        return {name: int(size) for name, size in re.findall(r"file: '([^']+)', bytes: (\d+)", cls.block())}

    @classmethod
    def slugs(cls):
        return re.findall(r"slug: '([a-z0-9-]+)'", cls.block())

    @classmethod
    def pictures(cls):
        """Every case's four renders, as renderOwn() names them."""
        return [f'{slug}-{v}.png' for slug in cls.slugs() for v in cls.VIEWS]

    def test_every_listed_file_is_there_with_its_size(self):
        files, slugs = self.listed(), self.slugs()
        self.assertGreaterEqual(len(slugs), 1)
        self.assertEqual(len(slugs), len(set(slugs)))
        self.assertGreaterEqual(len(files), 9 * len(slugs) // 2)
        for name, size in files.items():
            self.assertTrue(any(name.startswith(slug + '-') for slug in slugs), name)
            self.assertTrue((self.DIR / name).is_file(), name)
            self.assertEqual((self.DIR / name).stat().st_size, size, name)

    def test_every_picture_is_there_at_the_size_the_page_gives_it(self):
        tags = [t for t in Tags(self.BODY).tags if t['tag'] == 'img']
        self.assertEqual(len(tags), 4)
        for t in tags:
            a = t['attrs']
            self.assertTrue(a['src'].removeprefix('models/') in self.pictures(), a['src'])
            self.assertEqual((a.get('width'), a.get('height')), ('1200', '800'), a['src'])
            self.assertTrue(a.get('alt', '').strip(), a['src'])
            self.assertTrue(re.fullmatch(r'oi[1-4]', a.get('id', '')), a['src'])
        for name in self.pictures():
            self.assertEqual(png_size(self.DIR / name), (1200, 800), name)
        self.assertIn('img', re.findall(r'\.own-[a-z]+ (img)', CSS))

    def test_nothing_else_lies_in_the_folder(self):
        want = set(self.listed()) | set(self.pictures()) | {'license.txt'}
        self.assertEqual(sorted(p.name for p in self.DIR.iterdir()), sorted(want))

    def test_the_licence_file_names_every_case_and_the_same_licence_as_the_page(self):
        lic = (self.DIR / 'license.txt').read_text()
        self.assertIn('CC BY-NC 4.0', lic)
        self.assertIn('https://creativecommons.org/licenses/by-nc/4.0/', lic)
        for slug in self.slugs():
            self.assertIn(f'{slug}-*', lic)
        self.assertIn('https://creativecommons.org/licenses/by-nc/4.0/', (build.ROOT / 'pages' / 'meshtastic-cases' / 'src' / '5-page.js').read_text())

    def test_stl_files_are_closed_solids(self):
        import struct
        from collections import Counter
        for name in self.listed():
            if not name.endswith('.stl'):
                continue
            b = (self.DIR / name).read_bytes()
            n = struct.unpack('<I', b[80:84])[0]
            self.assertEqual(len(b), 84 + 50 * n, name)
            edges = Counter()
            for i in range(n):
                v = struct.unpack('<9f', b[84 + 50 * i + 12:84 + 50 * i + 48])
                p = [tuple(round(x, 3) for x in v[k:k + 3]) for k in (0, 3, 6)]
                # A sliver whose two corners round to one point has no area: dropping it
                # leaves its two neighbours sharing the edge, so a closed mesh stays closed.
                if len(set(p)) < 3:
                    continue
                for a, c in ((p[0], p[1]), (p[1], p[2]), (p[2], p[0])):
                    edges[(a, c)] += 1
            bad = sum(1 for (a, c), k in edges.items() if k != 1 or edges.get((c, a)) != 1)
            self.assertEqual(bad, 0, name)

    def test_the_build_puts_them_next_to_the_page(self):
        tmp = Path(tempfile.mkdtemp())
        try:
            build.build('github', tmp)
            for name in [*self.listed(), *self.pictures(), 'license.txt']:
                self.assertEqual((tmp / 'meshtastic-cases' / 'models' / name).read_bytes(), (self.DIR / name).read_bytes(), name)
        finally:
            shutil.rmtree(tmp)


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
