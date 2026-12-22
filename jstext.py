"""Reads the {en, ru, uk} texts out of a page's JavaScript, so that build.py can write a page in each language.

A page keeps its texts in one object, `const D = { key: L('en', 'ru', 'uk'), key: { en: '...', ru: '...', uk: '...' } }`,
which the script applies to the elements marked data-i, data-ih, data-ip and data-il. The build applies the same object
to the HTML. scripts/test_i18n.py checks the same calls with the tokenizer below.
"""
import re

REGEX_BEFORE_WORDS = {'return', 'typeof', 'case', 'of', 'in', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'}
ESCAPES = {'n': '\n', 't': '\t', 'r': '\r', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0', '\n': ''}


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


# ---- values ----

def unescape(body):
    """The text of a string or template literal's inside."""
    return re.sub(r'\\(u\{([0-9a-fA-F]+)\}|u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|[\s\S])',
                  lambda m: chr(int(m.group(2) or m.group(3) or m.group(4), 16)) if m.group(2) or m.group(3) or m.group(4)
                  else ESCAPES.get(m.group(1), m.group(1)), body)


def literal(tok, resolve):
    """The value of a string token, or of a template token whose every ${...} resolve() can answer."""
    kind, src, _ = tok
    if kind == 'str':
        return unescape(src[1:-1])
    out, i, start = '', 1, 1
    while i < len(src) - 1:
        if src[i] == '\\':
            i += 2
        elif src[i] == '$' and src[i + 1] == '{':
            j = _skip_braced_code(src, i + 2)
            out += unescape(src[start:i]) + resolve(src[i + 2:j - 1].strip())
            i = start = j
        else:
            i += 1
    return out + unescape(src[start:-1])


class Texts:
    """The texts of one page's script. asset(path) gives the address of one of the tool's own files."""

    def __init__(self, src, asset=lambda p: p):
        self.toks, self.asset = tokenize(src), asset
        k = next((k for k in range(len(self.toks)) if [t[1] for t in self.toks[k:k + 4]] == ['RH', '.', 'applyDict', '(']), None)
        self.name = self.toks[k + 4][1] if k is not None else 'UI'

    def _at(self, k):
        return self.toks[k][1] if k < len(self.toks) else ''

    def resolve(self, expr):
        """${NAME} of a top-level string constant and ${RH.asset('file')}: all that a page's own texts use."""
        m = re.fullmatch(r"RH\.asset\('([^']+)'\)", expr)
        if m:
            return self.asset(m.group(1))
        for k in range(len(self.toks)):
            if self._at(k) == 'const' and self._at(k + 1) == expr and self._at(k + 2) == '=' and self.toks[k + 3][0] in ('str', 'tpl') and self._at(k + 4) == ';':
                return literal(self.toks[k + 3], self.resolve)
        raise ValueError(f'the build cannot work out ${{{expr}}}')

    def value(self, k):
        """{en, ru, uk} of the L(...) call or the { en: ..., ru: ..., uk: ... } object at token k; None for anything else."""
        kinds = [t[0] for t in self.toks[k:k + 12]]
        words = [t[1] for t in self.toks[k:k + 12]]
        texts = {'str', 'tpl'}
        if words[:2] == ['L', '('] and len(words) > 7 and {kinds[2], kinds[4], kinds[6]} <= texts and (words[3], words[5], words[7]) == (',', ',', ')'):
            at = {'en': 2, 'ru': 4, 'uk': 6}
        elif words[:1] == ['{'] and [words[i] for i in (1, 2, 5, 6, 9, 10) if i < len(words)] == ['en', ':', 'ru', ':', 'uk', ':'] and {kinds[3], kinds[7], kinds[11]} <= texts:
            at = {'en': 3, 'ru': 7, 'uk': 11}
        else:
            return None
        return {lang: literal(self.toks[k + i], self.resolve) for lang, i in at.items()}

    def dictionary(self):
        """{key: {en, ru, uk}} of the object the script applies to the page (not of the script's other objects)."""
        start = next(k for k in range(len(self.toks)) if [self._at(k), self._at(k + 1), self._at(k + 2), self._at(k + 3)] == ['const', self.name, '=', '{'])
        out, depth, k = {}, 0, start + 3
        while True:
            kind, word, _ = self.toks[k]
            if kind == 'punct' and word in '([{':
                depth += 1
            elif kind == 'punct' and word in ')]}':
                depth -= 1
                if depth == 0:
                    return out
            elif depth == 1 and kind in ('ident', 'str') and self._at(k + 1) == ':' and self._at(k - 1) in ('{', ','):
                v = self.value(k + 2)
                if v:
                    out[word if kind == 'ident' else unescape(word[1:-1])] = v
            k += 1

    def by_english(self):
        """{English: {en, ru, uk}} of every text in the script. The page's HTML holds the English of texts the script sets
        by itself (a heading, a picture's description); this finds their translations. An English text that the script
        translates in two ways is left out: which one is meant cannot be told."""
        out, twice = {}, set()
        for k in range(len(self.toks)):
            if self._at(k) in ('L', '{'):
                try:
                    v = self.value(k)
                except ValueError:
                    continue
                if v and out.setdefault(v['en'], v) != v:
                    twice.add(v['en'])
        return {text: v for text, v in out.items() if text not in twice}
