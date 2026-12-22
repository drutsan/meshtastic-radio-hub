"""The Ukrainian and Russian pages at their own addresses (run: python3 -m unittest scripts/test_lang.py).

Search engines index one language per address, so every hub page is also written to uk/ and ru/ with its text already
in that language. Scripts, styles, models and terrain stay in one copy beside the English pages.
"""
import json
import re
import shutil
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build  # noqa: E402

LANGS = ('en', 'uk', 'ru')
OTHERS = ('uk', 'ru')
SLUGS = [''] + [t['slug'] for t in build.TOOLS]
VOID = {'meta', 'link', 'input', 'br', 'img', 'hr', 'source', 'path', 'rect', 'circle', 'line'}
SILENT = {'script', 'style'}


def path(lang, slug):
    """The page's folder under the hub, as a link: '', 'ru/', 'ru/lora-link-budget/'."""
    return ('' if lang == 'en' else lang + '/') + (slug + '/' if slug else '')


class Page(HTMLParser):
    """Tags with attributes and inner text, plus every text node with the lang it is in and its element."""

    def __init__(self, src):
        super().__init__()
        self.tags, self.open, self.texts = [], [], []
        self.feed(src)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        t = {'tag': tag, 'attrs': a, 'text': '', 'lang': a.get('lang') or (self.open[-1]['lang'] if self.open else None)}
        self.tags.append(t)
        if tag not in VOID:
            self.open.append(t)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.open or self.open[-1]['tag'] != tag:
            raise AssertionError(f'</{tag}> closes <{self.open[-1]["tag"] if self.open else "nothing"}>')
        self.open.pop()

    def handle_data(self, data):
        for t in self.open:
            t['text'] += data
        if data.strip() and self.open and self.open[-1]['tag'] not in SILENT:
            self.texts.append((' '.join(data.split()), self.open[-1]))

    def all(self, tag, **attrs):
        return [t for t in self.tags if t['tag'] == tag and all(t['attrs'].get(k.replace('_', '-')) == v for k, v in attrs.items())]


def squash(s):
    return ' '.join(re.sub(r'<[^>]+>', '', s).split())


class Languages(unittest.TestCase):
    """The GitHub Pages build, written to a temporary folder."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        build.build('github', cls.tmp)
        cls.pages = {}
        for lang in LANGS:
            for slug in SLUGS:
                f = cls.tmp / path(lang, slug) / 'index.html'
                if f.exists():
                    cls.pages[lang, slug] = Page(f.read_text())

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    def test_every_page_is_there_in_every_language(self):
        self.assertEqual(sorted(self.pages), sorted((lang, slug) for lang in LANGS for slug in SLUGS))

    def test_the_language_folders_hold_pages_only(self):
        # 67 MB of terrain and the case models are served once, from the English folders.
        for lang in OTHERS:
            files = sorted(p.relative_to(self.tmp / lang).as_posix() for p in (self.tmp / lang).rglob('*') if p.is_file())
            self.assertEqual(files, sorted((slug + '/' if slug else '') + 'index.html' for slug in SLUGS), lang)

    def test_each_page_says_its_language_and_address(self):
        for (lang, slug), p in self.pages.items():
            url = f'{build.SITE}/tools/{path(lang, slug)}'
            where = f'{lang}/{slug}'
            self.assertEqual(p.all('html')[0]['attrs']['lang'], lang, where)
            self.assertEqual([t['attrs']['href'] for t in p.all('link', rel='canonical')], [url], where)
            self.assertEqual(p.all('meta', property='og:url')[0]['attrs']['content'], url, where)
            self.assertEqual(p.all('meta', property='og:locale')[0]['attrs']['content'], {'en': 'en_US', 'uk': 'uk_UA', 'ru': 'ru_RU'}[lang], where)

    def test_the_versions_of_a_page_name_each_other(self):
        # Search engines drop hreflang that is not mutual, so all three pages carry the same list, themselves included.
        for (lang, slug), p in self.pages.items():
            got = {t['attrs']['hreflang']: t['attrs']['href'] for t in p.all('link', rel='alternate')}
            want = {l: f'{build.SITE}/tools/{path(l, slug)}' for l in LANGS}
            self.assertEqual(got, {**want, 'x-default': want['en']}, f'{lang}/{slug}')

    def test_titles_and_descriptions_are_in_the_language_and_unique(self):
        titles, descs = {}, {}
        for (lang, slug), p in self.pages.items():
            t = build.BY_SLUG[slug] if slug else build.DATA['hub']
            title, desc = p.all('title')[0]['text'], p.all('meta', name='description')[0]['attrs']['content']
            self.assertEqual(title, t['title'][lang] + ' | Perunlight')
            self.assertEqual(desc, t['desc'][lang])
            self.assertEqual(p.all('meta', property='og:title')[0]['attrs']['content'], title)
            self.assertEqual(p.all('meta', property='og:description')[0]['attrs']['content'], desc)
            self.assertNotIn(title, titles, f'{lang}/{slug} and {titles.get(title)}')
            self.assertNotIn(desc, descs, f'{lang}/{slug} and {descs.get(desc)}')
            titles[title] = descs[desc] = f'{lang}/{slug}'
            if lang != 'en':
                self.assertGreater(len(re.findall('[а-яіїєґё]', desc.lower())), len(desc) * .25, f'{lang}/{slug}: {desc}')
                self.assertLessEqual(len(desc), 320, f'{lang}/{slug}')

    def test_shell_text_is_in_the_language(self):
        data = build.hub_data()
        for (lang, slug), p in self.pages.items():
            for t in p.tags:
                for attr, got in (('data-s', squash(t['text'])), ('data-sl', t['attrs'].get('aria-label'))):
                    if attr in t['attrs']:
                        v = data
                        for k in t['attrs'][attr].split('.'):
                            v = v[k]
                        self.assertEqual(got, squash(v[lang] if isinstance(v, dict) else v), f'{lang}/{slug}: {t["attrs"][attr]}')

    # Names, units and code that read the same in every language.
    SAME = re.compile(r'^(?:[\d\s.,:;·–—+%°±×≈/|()→↓#-]|https://meshtastic\.org/e/#…|CC BY-NC|Natural Earth|EN|UA|RU|Perunlight|Meshtastic|LoRa|GPS|SMA|USB|E22|STL|3MF|STEP|DIY|MHz|dBi?|dBm|mm|km|JSON|CLI|YAML|RAK|SX\d+|WisBlock)*$')

    def test_no_english_is_left_in_the_page_text(self):
        # The text a crawler reads before any script runs. Text marked lang="en" (the Copernicus notice) is quoted as it is.
        left = []
        for (lang, slug), p in self.pages.items():
            if lang == 'en':
                continue
            for text, el in p.texts:
                if el['lang'] == lang and not re.search('[а-яіїєґё]', text.lower()) and not self.SAME.match(text):
                    left.append(f'{lang}/{slug}: <{el["tag"]} {el["attrs"].get("id") or el["attrs"].get("data-i") or ""}> {text[:80]}')
            for t in p.tags:
                for attr in ('alt', 'placeholder', 'aria-label', 'title'):
                    v = t['attrs'].get(attr)
                    if v and t['lang'] == lang and not re.search('[а-яіїєґё]', v.lower()) and not self.SAME.match(v):
                        left.append(f'{lang}/{slug}: {attr}={v[:80]}')
        self.assertEqual(left, [])

    def test_ukrainian_pages_have_no_russian_letters(self):
        for (lang, slug), p in self.pages.items():
            if lang == 'uk':
                bad = [text[:80] for text, el in p.texts if el['lang'] == 'uk' and re.search('[ыэъё]', text.lower())]
                self.assertEqual(bad, [], slug)

    def test_the_markup_is_the_same_in_every_language(self):
        # The scripts find their elements by id and data attributes; a translation must not lose or add any.
        def frame(p):
            return [(t['tag'], t['attrs'].get('id'), t['attrs'].get('data-i'), t['attrs'].get('data-s'), t['attrs'].get('class')) for t in p.tags if t['tag'] not in ('a', 'code', 'b', 'strong', 'em', 'i')]
        for slug in SLUGS:
            for lang in OTHERS:
                self.assertEqual(frame(self.pages[lang, slug]), frame(self.pages['en', slug]), f'{lang}/{slug}')

    def test_every_relative_link_and_file_exists(self):
        for (lang, slug), p in self.pages.items():
            for t in p.tags:
                for attr in ('href', 'src'):
                    v = t['attrs'].get(attr)
                    if not v or re.match(r'[a-z]+:|//|/|#', v):
                        continue
                    target = (self.tmp / path(lang, slug) / re.split('[?#]', v)[0]).resolve()
                    self.assertTrue(target.is_relative_to(self.tmp.resolve()), f'{lang}/{slug}: {v} leaves the hub')
                    self.assertTrue((target / 'index.html' if target.is_dir() else target).is_file(), f'{lang}/{slug}: {v}')

    def test_tool_links_stay_in_the_language(self):
        for (lang, slug), p in self.pages.items():
            for t in p.all('a'):
                href = t['attrs'].get('href', '')
                if 'data-lang' in t['attrs'] or re.match(r'[a-z]+:|/|#', href):
                    continue
                target = (self.tmp / path(lang, slug) / re.split('[?#]', href)[0]).resolve()
                if target.is_dir():
                    rel = PurePosixPath(target.relative_to(self.tmp.resolve()).as_posix())
                    self.assertEqual(rel.parts[0] if rel.parts and rel.parts[0] in OTHERS else 'en', lang, f'{lang}/{slug}: {href}')

    def test_the_language_switch_links_the_same_page(self):
        # Links, not buttons: crawlers follow them, they work without JavaScript, and they open in a new tab.
        for (lang, slug), p in self.pages.items():
            links = [t for t in p.tags if 'data-lang' in t['attrs']]
            self.assertEqual([(t['tag'], t['text'], t['attrs']['data-lang']) for t in links], [('a', 'EN', 'en'), ('a', 'UA', 'uk'), ('a', 'RU', 'ru')])
            for t in links:
                a = t['attrs']
                self.assertEqual((self.tmp / path(lang, slug) / a['href']).resolve(), (self.tmp / path(a['data-lang'], slug)).resolve(), f'{lang}/{slug} -> {a["data-lang"]}')
                self.assertEqual((a.get('lang'), a.get('hreflang')), (a['data-lang'],) * 2)
                self.assertEqual(a.get('aria-current'), 'true' if a['data-lang'] == lang else None, f'{lang}/{slug}')

    def test_structured_data_is_in_the_language(self):
        for lang in LANGS:
            for slug in SLUGS:
                url = f'{build.SITE}/tools/{path(lang, slug)}'
                tag = build.ld_json(slug, 'Title | Perunlight', 'Description.', url, lang)
                graph = json.loads(re.search(r'>(.*)</script>', tag, re.S).group(1).replace('<\\/', '</'))['@graph']
                page = next(n for n in graph if n['@type'] == 'WebPage')
                self.assertEqual((page['inLanguage'], page['url']), (lang, url))
                crumbs = next(n for n in graph if n['@type'] == 'BreadcrumbList')['itemListElement']
                self.assertEqual(crumbs[1]['item'], f'{build.SITE}/tools/{path(lang, "")}')
                self.assertEqual(crumbs[1]['name'], build.DATA['hub']['name'][lang])
                self.assertEqual(crumbs[-1]['item'], url)
                if slug:
                    self.assertEqual(crumbs[-1]['name'], build.BY_SLUG[slug]['name'][lang])


if __name__ == '__main__':
    unittest.main()
