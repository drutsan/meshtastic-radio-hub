"use strict";
// Radio hub shell: language switch, shared strings and small helpers for every tool page.
(() => {
  const HUB = /*HUB_DATA*/null;
  const KEY = 'rh-lang';
  const LANGS = ['en', 'uk', 'ru'];
  const LOCALE = { en: 'en-US', uk: 'uk-UA', ru: 'ru-RU' };
  const nav = navigator.language || '';
  const guess = /^uk\b/i.test(nav) ? 'uk' : /^(ru|be|kk)\b/i.test(nav) ? 'ru' : 'en';
  // Pages under uk/ and ru/ are written in their language and keep it. The English address opens in the visitor's
  // own: the one they picked before, else their browser's.
  const written = document.documentElement.lang;
  let lang = written === 'en' ? null : written;
  // ?lang=en comes from the switch's English link opened in a new tab: a choice, so it is kept like a click on the
  // switch, and it leaves the address.
  if (!lang && /[?&]lang=en(&|$)/.test(location.search)) {
    lang = 'en';
    try {
      localStorage.setItem(KEY, lang);
      const rest = location.search.replace(/([?&])lang=en(&|$)/, '$1').replace(/[?&]$/, '');
      history.replaceState(history.state, '', './' + rest + location.hash);
    } catch (e) { /* private mode or a file: the mark stays, so a reload is English too */ }
  }
  if (!lang) { try { lang = localStorage.getItem(KEY); } catch (e) { /* private mode */ } }
  if (!LANGS.includes(lang)) lang = guess;
  const subs = [];
  const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en ?? '');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // The folder of hub.js, where every tool keeps its own files (models, terrain) once for all languages.
  const HOME = (document.currentScript?.src || '').replace(/hub\.js(\?.*)?$/, '');
  const asset = path => `${HOME}${document.body.dataset.page}/${path}`;
  const lookup = key => key.split('.').reduce((v, k) => (v == null ? v : v[k]), HUB);
  const fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n))
    ? n.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—';

  // The switch links this page in each language. A click changes the text in place, so a pasted log or an added file
  // stays, and moves the address to that language's page. Relative links are read from the address: the switch's own
  // are made absolute here, and those between the tools are the same in every language folder.
  const switches = $$('.lang a');
  const pageOf = new Map(switches.map(a => [a, a.href]));
  switches.forEach(a => { a.href = pageOf.get(a); });
  // A link about to be opened in a new tab takes the tool's settings along, and English its mark (see above).
  const forNewTab = a => { a.href = pageOf.get(a) + (a.dataset.lang === 'en' ? '?lang=en' : '') + location.hash; };

  function applyShell() {
    document.documentElement.lang = lang;
    $$('[data-s]').forEach(e => { const v = lookup(e.dataset.s); if (v) e.textContent = T(v); });
    $$('[data-sl]').forEach(e => { const v = lookup(e.dataset.sl); if (v) e.setAttribute('aria-label', T(v)); });
    switches.forEach(a => { if (a.dataset.lang === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const t = document.body.dataset.title;
    if (t) { const v = lookup(t); if (v) document.title = `${T(v)} | Perunlight`; }
  }
  function applyDict(dict) {
    $$('[data-i]').forEach(e => { const v = dict[e.dataset.i]; if (v) e.textContent = T(v); });
    $$('[data-ih]').forEach(e => { const v = dict[e.dataset.ih]; if (v) e.innerHTML = T(v); });
    $$('[data-ip]').forEach(e => { const v = dict[e.dataset.ip]; if (v) e.placeholder = T(v); });
    $$('[data-il]').forEach(e => { const v = dict[e.dataset.il]; if (v) e.setAttribute('aria-label', T(v)); });
  }
  function setLang(l) {
    if (!LANGS.includes(l)) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
    const to = switches.find(a => a.dataset.lang === l);
    if (to) { try { history.replaceState(history.state, '', pageOf.get(to) + location.search + location.hash); } catch (e) { /* opened from a file */ } }
    applyShell();
    subs.forEach(f => f(l));
  }
  switches.forEach(a => {
    ['pointerdown', 'focus', 'contextmenu'].forEach(type => a.addEventListener(type, () => forNewTab(a)));
    a.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { forNewTab(a); return; }
      e.preventDefault();
      setLang(a.dataset.lang);
    });
  });

  // Skip link: focus the main region without going to #main. The tools keep their settings in
  // location.hash and reread it on hashchange, so a jump to #main would reset them.
  const skip = $('a.skip'), main = $('#main');
  if (skip && main) skip.addEventListener('click', e => { e.preventDefault(); main.focus({ preventScroll: true }); main.scrollIntoView(); });

  // Printing: unfold the folded parts of a form, so the printout shows every setting, and fold them back after.
  let unfolded = [];
  addEventListener('beforeprint', () => { unfolded = $$('form details').filter(d => !d.open); unfolded.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => { unfolded.forEach(d => { d.open = false; }); unfolded = []; });

  async function copyText(text, okEl, fallbackEl, okMsg, failMsg) {
    try {
      await navigator.clipboard.writeText(text);
      if (okEl) { okEl.textContent = okMsg; setTimeout(() => { okEl.textContent = ''; }, 2500); }
      if (fallbackEl) fallbackEl.hidden = true;
    } catch (e) {
      if (okEl) okEl.textContent = failMsg;
      if (fallbackEl) { fallbackEl.hidden = false; fallbackEl.value = text; fallbackEl.focus(); fallbackEl.select(); }
    }
  }

  // Phone layout for stacked tables: copy each column head into its cells
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('table.stack td:not([data-label])')) {
      let i = 0, q = c;
      while ((q = q.previousElementSibling)) i += q.colSpan;
      c.dataset.label = c.closest('table').rows[0]?.cells[i]?.textContent || '';
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.RH = { get lang() { return lang; }, T, $, $$, esc, fmt, lookup, asset, applyDict, setLang, copyText, onLang: f => subs.push(f) };
  applyShell();
})();
