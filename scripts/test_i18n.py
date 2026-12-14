"""Every visible string of the hub has English, Russian and Ukrainian text.

Run: python3 -m unittest scripts/test_i18n.py
Or, for a report on some files only: python3 scripts/test_i18n.py pages/lora-link-budget/src/1-link.js ...

JavaScript: every call of L and of the helpers that take a text in each language has three arguments
(en, ru, uk); every object literal with en and ru keys also has uk; the ${...} placeholders of the Ukrainian
text match the Russian ones; Ukrainian text has none of the Russian-only letters ы э ъ ё; and no code picks
words with lang === 'ru' (units and words go through L instead). JSON and the build shell: every {en, ru} has uk.
"""
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CALLS = {'L': 3, 'HF': 3, 'fileError': 3, 'bad': 3}
RUSSIAN_ONLY = re.compile('[ыэъёЫЭЪЁ]')
REGEX_BEFORE_WORDS = {'return', 'typeof', 'case', 'of', 'in', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'}


def js_files():
    files = sorted(ROOT.glob('shared/*.js')) + sorted(ROOT.glob('pages/*/src/*.js'))
    files.append(ROOT / 'pages' / 'meshtastic-boot-log-doctor' / 'app.js')
    return files


# ---- a small JavaScript tokenizer: enough to find calls, arguments and object keys ----

def _skip_string(src, i):
    q = src[i]
    i += 1
    while i < len(src):
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if c == q:
            return i + 1
        i += 1
    raise ValueError('unterminated string')


def _skip_braced_code(src, i):
    """i just after '${'; returns the index after the matching '}'."""
    depth = 1
    while i < len(src):
        c = src[i]
        if c in '\'"':
            i = _skip_string(src, i)
            continue
        if c == '`':
            i = _skip_template(src, i)
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    raise ValueError('unterminated ${')


def _skip_template(src, i):
    i += 1
    while i < len(src):
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if c == '`':
            return i + 1
        if c == '$' and src[i + 1:i + 2] == '{':
            i = _skip_braced_code(src, i + 2)
            continue
        i += 1
    raise ValueError('unterminated template')


def _skip_regex(src, i):
    i += 1
    cls = False
    while i < len(src):
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if cls:
            if c == ']':
                cls = False
        elif c == '[':
            cls = True
        elif c == '/':
            i += 1
            while i < len(src) and src[i].isalpha():
                i += 1
            return i
        elif c == '\n':
            raise ValueError('unterminated regex')
        i += 1
    raise ValueError('unterminated regex')


def tokenize(src):
    """Tokens (kind, text, start) with kind in ident, num, str, tpl, regex, punct."""
    toks, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c.isspace():
            i += 1
        elif src.startswith('//', i):
            i = src.find('\n', i)
            i = n if i < 0 else i
        elif src.startswith('/*', i):
            i = src.index('*/', i) + 2
        elif c in '\'"':
            j = _skip_string(src, i)
            toks.append(('str', src[i:j], i))
            i = j
        elif c == '`':
            j = _skip_template(src, i)
            toks.append(('tpl', src[i:j], i))
            i = j
        elif c == '/':
            prev = toks[-1] if toks else None
            if prev is None or (prev[0] == 'punct' and prev[1] not in ')]}') or (prev[0] == 'ident' and prev[1] in REGEX_BEFORE_WORDS):
                j = _skip_regex(src, i)
                toks.append(('regex', src[i:j], i))
                i = j
            else:
                toks.append(('punct', c, i))
                i += 1
        elif c.isalpha() or c in '_$':
            j = i
            while j < n and (src[j].isalnum() or src[j] in '_$'):
                j += 1
            toks.append(('ident', src[i:j], i))
            i = j
        elif c.isdigit():
            j = i
            while j < n and (src[j].isalnum() or src[j] in '._'):
                j += 1
            toks.append(('num', src[i:j], i))
            i = j
        else:
            toks.append(('punct', c, i))
            i += 1
    return toks


def _line(src, pos):
    return src.count('\n', 0, pos) + 1


def calls(src, toks):
    """(name, line, [argument token lists]) for every call of a name in CALLS."""
    out = []
    for k, (kind, text, pos) in enumerate(toks):
        if kind != 'ident' or text not in CALLS or k + 1 >= len(toks) or toks[k + 1][1] != '(':
            continue
        if k > 0 and (toks[k - 1][1] == '.' or toks[k - 1][1] in ('function',)):
            continue
        depth, args, cur, m = 0, [], [], k + 1
        while m < len(toks):
            t = toks[m]
            if t[1] in '([{' and t[0] == 'punct':
                depth += 1
                if depth > 1:
                    cur.append(t)
            elif t[1] in ')]}' and t[0] == 'punct':
                depth -= 1
                if depth == 0:
                    if cur:
                        args.append(cur)
                    break
                cur.append(t)
            elif t[1] == ',' and t[0] == 'punct' and depth == 1:
                args.append(cur)
                cur = []
            else:
                cur.append(t)
            m += 1
        out.append((text, _line(src, pos), args))
    return out


def objects(src, toks):
    """(line, keys) for every brace pair, with the keys written as `key:` or shorthand right inside it."""
    out, stack = [], []
    for k, (kind, text, pos) in enumerate(toks):
        if kind == 'punct' and text == '{':
            stack.append((pos, set()))
        elif kind == 'punct' and text == '}':
            if stack:
                start, keys = stack.pop()
                out.append((_line(src, start), keys))
        elif kind == 'ident' and stack:
            prev = toks[k - 1][1] if k else ''
            nxt = toks[k + 1][1] if k + 1 < len(toks) else ''
            if prev in ('{', ',') and nxt in (':', ',', '}'):
                stack[-1][1].add(text)
    return out


def template_code(tok):
    """(offset in the token, code) for each ${...} of a template token."""
    src, i, found = tok[1], 1, []
    while i < len(src) - 1:
        if src[i] == '\\':
            i += 2
            continue
        if src[i] == '$' and src[i + 1] == '{':
            j = _skip_braced_code(src, i + 2)
            found.append((i + 2, src[i + 2:j - 1]))
            i = j
            continue
        i += 1
    return found


def placeholders(tok):
    """The ${...} expressions of a template token, language-neutral (x.en, x.ru, x.uk all read x.LANG)."""
    if tok[0] != 'tpl':
        return []
    src, i, found = tok[1], 1, []
    while i < len(src) - 1:
        if src[i] == '\\':
            i += 2
            continue
        if src[i] == '$' and src[i + 1] == '{':
            j = _skip_braced_code(src, i + 2)
            expr = re.sub(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"", "''", src[i + 2:j - 1].strip())  # words inside may differ
            found.append(re.sub(r'\.(en|ru|uk)\b', '.LANG', expr))
            i = j
            continue
        i += 1
    return sorted(found)


def _literal_text(arg):
    return ''.join(t[1] for t in arg if t[0] in ('str', 'tpl'))


def check_js(path):
    return check_js_source(path.read_text(), path.relative_to(ROOT))


def check_js_source(src, rel, nested=False):
    toks = tokenize(src)
    problems = []
    # Code inside ${...} of templates can hold more calls: check it too, keeping line numbers.
    for kind, text, pos in toks:
        if kind == 'tpl':
            for off, code in template_code((kind, text, pos)):
                pad = '\n' * (_line(src, pos + off) - 1)
                problems += check_js_source(pad + code, rel, nested=True)
    for name, line, args in calls(src, toks):
        need = CALLS[name]
        if len(args) != need:
            problems.append(f'{rel}:{line}: {name}(...) has {len(args)} arguments, needs {need} (en, ru, uk)')
            continue
        ru, uk = args[-2], args[-1]
        uk_text = _literal_text(uk)
        if RUSSIAN_ONLY.search(uk_text):
            problems.append(f'{rel}:{line}: Ukrainian text has a Russian-only letter: {uk_text[:80]}')
        ph_ru = sorted(p for t in ru for p in placeholders(t))
        ph_uk = sorted(p for t in uk for p in placeholders(t))
        if ph_ru != ph_uk:
            problems.append(f'{rel}:{line}: placeholders differ: ru {ph_ru} vs uk {ph_uk}')
        ru_text = _literal_text(ru)
        if ru_text and ru_text == uk_text and re.search('[а-яА-ЯіїєґІЇЄҐ]', ru_text) and len(ru_text.split()) > 2:
            problems.append(f'{rel}:{line}: Ukrainian text is the Russian text copied: {ru_text[:80]}')
    for line, keys in objects(src, toks):
        if 'en' in keys and 'ru' in keys and 'uk' not in keys:
            problems.append(f'{rel}:{line}: object with en and ru has no uk')
    for m in ([] if nested else re.finditer(r"lang\s*[!=]==?\s*'ru'", src)):
        problems.append(f'{rel}:{_line(src, m.start())}: picks words with {m.group(0)}; use L(en, ru, uk)')
    # Ukrainian object values: { ..., uk: '...' }
    for k, (kind, text, pos) in enumerate(toks):
        if kind == 'ident' and text == 'uk' and k + 2 < len(toks) and toks[k + 1][1] == ':' and toks[k + 2][0] in ('str', 'tpl'):
            if RUSSIAN_ONLY.search(toks[k + 2][1]):
                problems.append(f'{rel}:{_line(src, pos)}: Ukrainian text has a Russian-only letter: {toks[k + 2][1][:80]}')
    return problems


def check_json_tree(node, where, problems):
    if isinstance(node, dict):
        if 'en' in node and 'ru' in node:
            uk = node.get('uk')
            if not isinstance(uk, str) or not uk.strip():
                problems.append(f'{where}: has en and ru but no uk')
            elif RUSSIAN_ONLY.search(uk):
                problems.append(f'{where}: Ukrainian text has a Russian-only letter: {uk[:80]}')
        for k, v in node.items():
            check_json_tree(v, f'{where}.{k}', problems)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            check_json_tree(v, f'{where}[{i}]', problems)


def check_data():
    problems = []
    check_json_tree(json.loads((ROOT / 'tools.json').read_text()), 'tools.json', problems)
    sys.path.insert(0, str(ROOT))
    import build
    check_json_tree(build.SHELL, 'build.SHELL', problems)
    return problems


# Labels the shell may leave as they are: the brand, the switch's own trilingual name, and the language
# buttons, each named in its own language (and marked with lang).
FIXED_LABELS = re.compile(r'^(Perunlight|Language / Мова / Язык|EN, English|UA, Українська|RU, Русский)$')


def check_shell_labels():
    """Every aria-label the shell writes either is fixed (FIXED_LABELS) or follows the language:
    data-sl names a shell string with en, ru and uk, and its English is the label in the page."""
    sys.path.insert(0, str(ROOT))
    import build
    data = build.hub_data()
    problems = []
    parts = [build.header('https://example.org', '', '')]
    for t in build.TOOLS:
        parts += [build.header('https://example.org', '../', t['slug']), build.hero('https://example.org', t['slug'])]
    parts += [build.hero('https://example.org', ''), build.footer('https://example.org', '../', 'github', 'lora-path-profile')]
    for tag in re.findall(r'<[a-z][^>]*\baria-label="[^"]*"[^>]*>', '\n'.join(parts)):
        label = re.search(r'\baria-label="([^"]*)"', tag).group(1)
        key = re.search(r'\bdata-sl="([^"]*)"', tag)
        if FIXED_LABELS.match(label):
            continue
        if not key:
            problems.append(f'aria-label="{label}" stays English: give it data-sl and a shell string')
            continue
        value = data
        for k in key.group(1).split('.'):
            value = value.get(k) if isinstance(value, dict) else None
        if not (isinstance(value, dict) and all(value.get(lang) for lang in ('en', 'ru', 'uk'))):
            problems.append(f'data-sl="{key.group(1)}" is not a shell string in en, ru and uk')
        elif build.E(value['en']) != label:
            problems.append(f'aria-label="{label}" differs from the English of {key.group(1)}: {value["en"]}')
    return sorted(set(problems))


class Ukrainian(unittest.TestCase):
    def test_tokenizer_handles_regex_with_quotes_and_templates(self):
        src = "const a = /['′’]/g; const b = `x ${f('y', `z ${1}`)} w`; L('a', 'б', 'в');"
        names = [c[0] for c in calls(src, tokenize(src))]
        self.assertEqual(names.count('L'), 1)

    def test_calls_inside_template_placeholders_are_checked(self):
        src = "const a = 1;\nconst b = `${T(L('dB', 'дБ'))} x`;"
        self.assertEqual(check_js_source(src, 'probe.js'), ['probe.js:2: L(...) has 2 arguments, needs 3 (en, ru, uk)'])

    def test_placeholders_ignore_words_inside_expressions(self):
        src = "L(`${n} ${n === 1 ? 'cell' : 'cells'}`, `${n} ${n === 1 ? 'клетка' : 'клетки'}`, `${n} ${n === 1 ? 'клітинка' : 'клітинки'}`); L(`${x.en}`, `${x.ru}`, `${x.uk}`);"
        self.assertEqual(check_js_source(src, 'probe.js'), [])

    def test_a_dropped_placeholder_is_caught(self):
        self.assertTrue(check_js_source("L(`${a} b`, `${a} б`, `в`);", 'probe.js'))

    def test_every_script_string_has_ukrainian(self):
        problems = [p for f in js_files() for p in check_js(f)]
        self.assertEqual(problems[:40], [], f'{len(problems)} problems')

    def test_tools_and_shell_have_ukrainian(self):
        problems = check_data()
        self.assertEqual(problems[:40], [], f'{len(problems)} problems')

    def test_shell_landmark_and_field_names_follow_the_language(self):
        self.assertEqual(check_shell_labels(), [])

    def test_page_field_names_follow_the_language(self):
        self.assertEqual(check_page_labels(), [])


def check_page_labels():
    """Every aria-label a tool's body.html writes has data-il naming a string of that page's script, with uk and ru,
    whose English is the label itself, so the name follows the language switch."""
    problems = []
    for body in sorted(ROOT.glob('pages/*/body.html')):
        page = body.parent
        src = '\n'.join(f.read_text() for f in sorted([*page.glob('src/*.js'), *page.glob('app.js')]))
        for tag in re.findall(r'<[a-z][^>]*\baria-label="[^"]*"[^>]*>', body.read_text()):
            label = re.search(r'\baria-label="([^"]*)"', tag).group(1)
            key = re.search(r'\bdata-il="([^"]*)"', tag)
            if not key:
                problems.append(f'{page.name}: aria-label="{label}" stays English: give it data-il and a page string')
                continue
            entry = re.search(r'\b' + re.escape(key.group(1)) + r'\s*:\s*(L\(\s*([\'"])(.*?)\2|\{\s*en:\s*([\'"])(.*?)\4)', src)
            if not entry:
                problems.append(f'{page.name}: data-il="{key.group(1)}" has no string in the page script')
            elif (entry.group(3) or entry.group(5)) != label:
                problems.append(f'{page.name}: aria-label="{label}" differs from the English of {key.group(1)}')
    return problems


if __name__ == '__main__':
    if len(sys.argv) > 1:
        found = [p for f in sys.argv[1:] for p in check_js(Path(f).resolve())]
        print('\n'.join(found) if found else 'ok')
        print(len(found), 'problems')
        sys.exit(1 if found else 0)
    unittest.main()
