// shell/hub.js: which language a visitor gets, the switch, T() and fmt(), the skip link, shell labels and printing.
// Run: sh scripts/test_hub.sh (passes the shell strings from build.py as the first argument).
var window = globalThis;
var store = {};
var localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
var MutationObserver = class { observe() {} };
var navigator;
var location = { hash: '', search: '' };
// The address bar: replaceState moves it, and links resolve against it, as in a browser.
var ADDRESS = 'https://x.test/tools/lora-link-budget/';
var history = { state: null, replaceState(state, title, url) { ADDRESS = resolve(url); } };
function resolve(href) {
  if (/^https?:/.test(href)) return href;
  if (href[0] === '#') return ADDRESS.replace(/#.*/, '') + href;
  const parts = ADDRESS.replace(/[?#].*/, '').split('/').slice(0, -1);
  const [, path, rest] = href.match(/^([^?#]*)(.*)$/);
  for (const seg of path.split('/').slice(0, -1)) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
  return parts.join('/') + '/' + path.split('/').pop() + rest;
}
var WIN = {};
function addEventListener(type, fn) { (WIN[type] ||= []).push(fn); }
const fireWindow = type => (WIN[type] || []).forEach(fn => fn({ type }));
const HUB = JSON.parse(read(arguments[0]));
const SRC = read('shell/hub.js').replace('/*HUB_DATA*/null', () => JSON.stringify(HUB));

// A small fake DOM: elements with attributes, a parent, listeners, focus, and selectors made of
// tag, #id, .class and [attr] parts joined by spaces (descendant), as far as hub.js uses them.
class El {
  constructor(tag, attrs = {}, kids = []) {
    this.tagName = tag.toUpperCase(); this.attrs = { ...attrs }; this.kids = kids; this.on = {}; this.textContent = '';
    kids.forEach(k => { k.parent = this; });
  }
  get dataset() {
    const d = {};
    for (const [k, v] of Object.entries(this.attrs)) if (k.startsWith('data-')) d[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = v;
    return d;
  }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  get lang() { return this.attrs.lang || ''; }
  set lang(v) { this.attrs.lang = String(v); }
  get href() { return resolve(this.attrs.href); }
  set href(v) { this.attrs.href = String(v); }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  click(keys = {}) {
    const ev = { type: 'click', target: this, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...keys };
    for (let el = this; el; el = el.parent) (el.on.click || []).forEach(fn => fn(ev));
    if (!ev.defaultPrevented && this.attrs.href && this.attrs.href.startsWith('#')) location.hash = this.attrs.href;
    return ev;
  }
  fire(type) { (this.on[type] || []).forEach(fn => fn({ type, target: this })); }
  focus() { document.activeElement = this; this.fire('focus'); }
  scrollIntoView() { this.scrolled = true; }
}
function compound(el, c) {
  const m = c.match(/^([a-z]+)?((?:[#.][\w-]+|\[[\w-]+\])*)$/i);
  if (!m) throw new Error('the fake DOM does not know the selector ' + c);
  if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
  return (m[2].match(/[#.][\w-]+|\[[\w-]+\]/g) || []).every(p =>
    p[0] === '#' ? el.attrs.id === p.slice(1) : p[0] === '.' ? (el.attrs.class || '').split(/\s+/).includes(p.slice(1)) : p.slice(1, -1) in el.attrs);
}
function matches(el, sel) {
  return sel.split(',').some(s => {
    const parts = s.trim().split(/\s+/);
    if (!compound(el, parts[parts.length - 1])) return false;
    let i = parts.length - 2;
    for (let p = el.parent; p && i >= 0; p = p.parent) if (compound(p, parts[i])) i--;
    return i < 0;
  });
}
const all = el => [el, ...el.kids.flatMap(all)];
var document, fresh = false;
function page(...kids) { pageIn('en', 'https://x.test/tools/lora-link-budget/', ...kids); }
// A page written in `lang` at `address`; hub.js is one file at the top of the hub.
function pageIn(lang, address, ...kids) {
  fresh = true;
  ADDRESS = address;
  const body = new El('body', { 'data-title': 'hub.title', 'data-page': 'lora-link-budget' }, kids);
  const html = new El('html', { lang }, [body]);
  const list = () => all(html).filter(e => e !== html);
  document = {
    documentElement: html, body, title: '', activeElement: body, currentScript: { src: 'https://x.test/tools/hub.js?v=abc' },
    querySelectorAll: sel => (sel.includes(':') ? [] : list().filter(e => matches(e, sel))),
    querySelector: sel => document.querySelectorAll(sel)[0] || null,
  };
}
const boot = (language, saved, at = { hash: '', search: '' }) => {
  navigator = { language }; store = saved ? { 'rh-lang': saved } : {}; WIN = {}; location = { ...at };
  if (!fresh) page();
  fresh = false;
  (0, eval)(SRC);
  return window.RH;
};

let fails = 0;
const t = (name, fn) => { try { fn(); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); } };
const eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(JSON.stringify(a) + ' != ' + JSON.stringify(b)); };
const ok = (v, msg) => { if (!v) throw new Error(msg || 'expected true'); };

t('Ukrainian browsers get Ukrainian', () => { eq(boot('uk-UA').lang, 'uk'); eq(boot('uk').lang, 'uk'); });
t('Russian, Belarusian and Kazakh browsers get Russian', () => { eq(boot('ru-RU').lang, 'ru'); eq(boot('be-BY').lang, 'ru'); eq(boot('kk-KZ').lang, 'ru'); });
t('other browsers get English', () => { eq(boot('en-US').lang, 'en'); eq(boot('pl-PL').lang, 'en'); });
t('a saved choice wins', () => { eq(boot('ru-RU', 'uk').lang, 'uk'); eq(boot('uk-UA', 'en').lang, 'en'); });
t('an unknown saved choice falls back to the browser', () => eq(boot('uk-UA', 'de').lang, 'uk'));
t('the switch takes Ukrainian and remembers it', () => { const RH = boot('en-US'); RH.setLang('uk'); eq(RH.lang, 'uk'); eq(store['rh-lang'], 'uk'); });
t('T picks the Ukrainian text', () => eq(boot('uk-UA').T({ en: 'a', ru: 'б', uk: 'в' }), 'в'));
t('T falls back to English, not Russian, when a text has no Ukrainian', () => eq(boot('uk-UA').T({ en: 'a', ru: 'б' }), 'a'));
t('numbers use a decimal comma in Ukrainian', () => { const s = boot('uk-UA').fmt(1234.5, 1); if (!/,5$/.test(s) || /\./.test(s)) throw new Error(s); });

// <html lang> names the language on screen, so screen readers pick the right voice.
t('the page language follows the visitor', () => {
  for (const [nav, want] of [['uk-UA', 'uk'], ['ru-RU', 'ru'], ['be-BY', 'ru'], ['en-US', 'en']]) {
    page(); const html = document.documentElement; boot(nav); eq([nav, html.lang], [nav, want]);
  }
});
t('the page language follows the switch', () => {
  page(); const html = document.documentElement; const RH = boot('en-US');
  RH.setLang('ru'); eq(html.lang, 'ru'); RH.setLang('uk'); eq(html.lang, 'uk'); RH.setLang('en'); eq(html.lang, 'en');
});

// Skip link: the tools keep their settings in location.hash, so jumping to #main would reset them.
t('the skip link moves focus to the main region and keeps the hash', () => {
  const skip = new El('a', { class: 'skip', href: '#main' }), main = new El('main', { id: 'main', tabindex: '-1' });
  page(skip, main); const doc = document; boot('en-US');
  location.hash = '#d=12&tx=20';
  const ev = skip.click();
  ok(ev.defaultPrevented, 'the link still navigates to #main');
  eq(location.hash, '#d=12&tx=20');
  ok(doc.activeElement === main, 'focus is on ' + doc.activeElement.tagName);
  ok(main.scrolled, 'the main region is not scrolled into view');
});

// Pages in uk/ and ru/ are written in their language, so the address decides it.
const RU = 'https://x.test/tools/ru/lora-link-budget/';
t('a page at a language address keeps that language', () => {
  for (const [nav, saved] of [['uk-UA', undefined], ['en-US', undefined], ['uk-UA', 'uk'], ['ru-RU', 'en']]) {
    pageIn('ru', RU); const html = document.documentElement; const RH = boot(nav, saved);
    eq([nav, saved, RH.lang, html.lang], [nav, saved, 'ru', 'ru']);
  }
});
t('opening a language address does not change the saved choice', () => {
  pageIn('ru', RU); boot('uk-UA', 'uk'); eq(store['rh-lang'], 'uk');
  pageIn('ru', RU); boot('uk-UA'); ok(!('rh-lang' in store), 'a visit was saved as a choice');
});

// The switch: links to the same page in each language. A click changes the text in place, so a pasted log or a
// chosen file stays, and moves the address to that language's page.
const switchFrom = lang => {
  const to = { en: { en: './', uk: '../uk/lora-link-budget/', ru: '../ru/lora-link-budget/' },
    ru: { en: '../../lora-link-budget/', uk: '../../uk/lora-link-budget/', ru: './' } }[lang];
  const a = ['en', 'uk', 'ru'].map(l => new El('a', { href: to[l], 'data-lang': l, ...(l === lang ? { 'aria-current': 'true' } : {}) }));
  return { box: new El('div', { class: 'lang' }, a), en: a[0], uk: a[1], ru: a[2] };
};
const current = s => ['en', 'uk', 'ru'].filter(l => s[l].getAttribute('aria-current') === 'true').join();
t('the switch changes the text and the address in place', () => {
  const s = switchFrom('en'); page(s.box); const RH = boot('en-US');
  location.hash = '#d=12&tx=20'; let at = '';
  RH.onLang(() => { at = ADDRESS; });
  const ev = s.ru.click();
  ok(ev.defaultPrevented, 'the link leaves the page');
  eq([RH.lang, store['rh-lang'], current(s)], ['ru', 'ru', 'ru']);
  eq(ADDRESS, RU + '#d=12&tx=20');
  eq(at, ADDRESS); // the tools write their settings into the new address, not the old one
});
t('the switch still points at the right pages after a change of address', () => {
  const s = switchFrom('ru'); pageIn('ru', RU, s.box); const RH = boot('en-US');
  s.uk.click(); eq(ADDRESS, 'https://x.test/tools/uk/lora-link-budget/');
  s.en.click(); eq(ADDRESS, 'https://x.test/tools/lora-link-budget/');
  s.ru.click(); eq([ADDRESS, RH.lang, current(s)], [RU, 'ru', 'ru']);
});
t('the switch marks the language on screen, not the one in the HTML', () => {
  const s = switchFrom('en'); page(s.box); boot('uk-UA'); eq(current(s), 'uk');
});
t('a click with a modifier key opens the link as usual', () => {
  const s = switchFrom('en'); page(s.box); const RH = boot('en-US');
  for (const keys of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }]) {
    ok(!s.ru.click(keys).defaultPrevented, JSON.stringify(keys)); eq(RH.lang, 'en');
  }
});
// A new tab reads the English address like any visit: in the saved or the browser's language. The link of the switch
// says that English was picked.
const opened = href => { const [, q, h] = href.match(/^[^?#]*(\?[^#]*)?(#.*)?$/); return { search: q || '', hash: h || '' }; };
t('the English link opened in a new tab gives English, and the choice is kept', () => {
  for (const [nav, saved] of [['ru-RU', undefined], ['en-US', 'uk'], ['uk-UA', 'ru']]) {
    const s = switchFrom('ru'); pageIn('ru', RU, s.box); boot(nav, saved);
    s.en.fire('pointerdown');
    const href = s.en.href, at = opened(href);
    const t2 = switchFrom('en'); pageIn('en', href, t2.box);
    const RH = boot(nav, saved, at);
    eq([nav, saved, RH.lang, current(t2), store['rh-lang']], [nav, saved, 'en', 'en', 'en']);
    eq(ADDRESS, 'https://x.test/tools/lora-link-budget/'); // the mark is gone from the address: it is not for sharing
  }
});
t('the links are plain until used, as crawlers read them; a click with a modifier alone is enough', () => {
  const s = switchFrom('ru'); pageIn('ru', RU, s.box); boot('ru-RU');
  eq(s.en.href, 'https://x.test/tools/lora-link-budget/');
  ok(!s.en.click({ metaKey: true }).defaultPrevented); eq(s.en.href, 'https://x.test/tools/lora-link-budget/?lang=en');
});
t('the mark leaves other queries and the hash alone', () => {
  pageIn('en', 'https://x.test/tools/lora-link-budget/?utm=a&lang=en#d=12');
  eq(boot('ru-RU', undefined, { search: '?utm=a&lang=en', hash: '#d=12' }).lang, 'en');
  eq(ADDRESS, 'https://x.test/tools/lora-link-budget/?utm=a#d=12');
});
t('a language address ignores the mark, and an unknown mark changes nothing', () => {
  pageIn('ru', RU); eq(boot('uk-UA', undefined, { search: '?lang=en', hash: '' }).lang, 'ru');
  ok(!('rh-lang' in store), 'saved from a language address');
  page(); eq(boot('uk-UA', undefined, { search: '?lang=de', hash: '' }).lang, 'uk'); ok(!('rh-lang' in store), 'saved');
});
t('without storage the mark stays in the address, so a reload is still English', () => {
  const real = localStorage.setItem; localStorage.setItem = () => { throw new Error('SecurityError'); };
  try {
    const at = 'https://x.test/tools/lora-link-budget/?lang=en';
    pageIn('en', at); eq(boot('ru-RU', undefined, { search: '?lang=en', hash: '' }).lang, 'en'); eq(ADDRESS, at);
  } finally { localStorage.setItem = real; }
});
t('a switch link opened in a new tab carries the settings of the tool', () => {
  for (const how of ['pointerdown', 'focus', 'contextmenu']) {
    const s = switchFrom('en'); page(s.box); boot('en-US');
    location.hash = '#d=12&tx=20'; s.ru.fire(how); eq([how, s.ru.href], [how, RU + '#d=12&tx=20']);
    location.hash = '#d=13'; s.ru.fire(how); eq([how, s.ru.href], [how, RU + '#d=13']);
    s.ru.click(); eq(ADDRESS, RU + '#d=13');
    s.en.fire(how); s.en.click(); eq(ADDRESS, 'https://x.test/tools/lora-link-budget/#d=13');
  }
});
t('a browser that refuses to change the address still switches the text', () => {
  const s = switchFrom('en'); page(s.box); const RH = boot('en-US');
  const real = history.replaceState; history.replaceState = () => { throw new Error('SecurityError'); };
  try { s.ru.click(); } finally { history.replaceState = real; }
  eq([RH.lang, current(s)], ['ru', 'ru']);
});

// Models and terrain lie once, beside the English page.
t('a tool finds its files from every language address', () => {
  page(); eq(boot('en-US').asset('terrain/N48E030.bin'), 'https://x.test/tools/lora-link-budget/terrain/N48E030.bin');
  pageIn('ru', RU); eq(boot('en-US').asset('terrain/N48E030.bin'), 'https://x.test/tools/lora-link-budget/terrain/N48E030.bin');
});

// Landmark and field names of the shell follow the language switch.
t('shell labels follow the language', () => {
  const nav = new El('nav', { 'aria-label': 'Primary', 'data-sl': 'shell.primary' });
  const hub = new El('nav', { 'aria-label': 'Radio hub', 'data-sl': 'hub.name' });
  page(nav, hub); const RH = boot('uk-UA');
  const S = HUB.shell.primary;
  ok(S && S.uk && S.uk !== S.en, 'shell.primary has no Ukrainian of its own');
  eq(nav.getAttribute('aria-label'), S.uk); eq(hub.getAttribute('aria-label'), HUB.hub.name.uk);
  RH.setLang('ru'); eq(nav.getAttribute('aria-label'), S.ru); eq(hub.getAttribute('aria-label'), HUB.hub.name.ru);
  RH.setLang('en'); eq(nav.getAttribute('aria-label'), 'Primary'); eq(hub.getAttribute('aria-label'), 'Radio hub');
});

// Printing: settings folded away in a form are printed with the rest, then folded again.
t('printing unfolds the folded parts of a form and folds them back after', () => {
  const shut = new El('details'), open = new El('details'), other = new El('details');
  shut.open = false; open.open = true; other.open = false;
  page(new El('form', { id: 'form' }, [shut, open]), other); boot('en-US');
  fireWindow('beforeprint'); eq([shut.open, open.open, other.open], [true, true, false]);
  fireWindow('afterprint'); eq([shut.open, open.open, other.open], [false, true, false]);
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
