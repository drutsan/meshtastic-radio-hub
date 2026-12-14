"use strict";
// Radio hub shell: language switch, shared strings and small helpers for every tool page.
(() => {
  const HUB = /*HUB_DATA*/null;
  const KEY = 'rh-lang';
  const LANGS = ['en', 'uk', 'ru'];
  const LOCALE = { en: 'en-US', uk: 'uk-UA', ru: 'ru-RU' };
  const nav = navigator.language || '';
  const guess = /^uk\b/i.test(nav) ? 'uk' : /^(ru|be|kk)\b/i.test(nav) ? 'ru' : 'en';
  let lang;
  try { lang = localStorage.getItem(KEY); } catch (e) { lang = null; }
  if (!LANGS.includes(lang)) lang = guess;
  const subs = [];
  const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en ?? '');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lookup = key => key.split('.').reduce((v, k) => (v == null ? v : v[k]), HUB);
  const fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n))
    ? n.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—';

  function applyShell() {
    document.documentElement.lang = lang;
    $$('[data-s]').forEach(e => { const v = lookup(e.dataset.s); if (v) e.textContent = T(v); });
    $$('[data-sl]').forEach(e => { const v = lookup(e.dataset.sl); if (v) e.setAttribute('aria-label', T(v)); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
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
    applyShell();
    subs.forEach(f => f(l));
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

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
  window.RH = { get lang() { return lang; }, T, $, $$, esc, fmt, lookup, applyDict, setLang, copyText, onLang: f => subs.push(f) };
  applyShell();
})();
