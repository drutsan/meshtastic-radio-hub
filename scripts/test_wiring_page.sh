#!/bin/sh
# Run the whole wiring page (render included) against a fake DOM, then scripts/test_wiring_page.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Loaded before the page: a T that follows RH.lang, elements that keep their attributes, and a #fam whose
# buttons are made anew from its innerHTML, as in a browser, so a rebuilt group loses the focused button.
cat > "$T/pre.js" <<'EOF'
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[RH.lang] ?? x.en ?? '');
var document = { activeElement: null };
var window = globalThis;
var FAM = [];
function famButton(attrText) {
  const a = {};
  for (const [, k, v] of attrText.matchAll(/([\w-]+)="([^"]*)"/g)) a[k] = v;
  const b = {
    dataset: { v: a['data-v'] },
    setAttribute(k, v) { a[k] = String(v); },
    getAttribute: k => (k in a ? a[k] : null),
    get tabIndex() { return 'tabindex' in a ? +a.tabindex : 0; },
    set tabIndex(v) { a.tabindex = String(v); },
    focus() { document.activeElement = b; },
    closest: () => b,
    click() { fire('click', '#fam', { target: b }); },
  };
  return b;
}
{
  let html = '';
  ELEMENTS.set('#fam', {
    id: 'fam',
    addEventListener(type, fn) { (LISTENERS['#fam ' + type] ||= []).push(fn); },
    get innerHTML() { return html; },
    set innerHTML(h) { html = h; FAM = [...h.matchAll(/<button([^>]*)>/g)].map(m => famButton(m[1])); },
  });
  const base = RH.$, seen = new Set();
  RH.$ = sel => {
    const el = base(sel);
    if (!seen.has(sel)) {
      seen.add(sel);
      const attrs = {};
      el.setAttribute = (k, v) => { attrs[k] = String(v); };
      el.getAttribute = k => (k in attrs ? attrs[k] : null);
      el.removeAttribute = k => { delete attrs[k]; };
    }
    return el;
  };
}
RH.$$ = sel => (sel === '#fam .opt' ? FAM : []);
EOF
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" pages/meshtastic-wiring/src/*.js scripts/test_wiring_page.js
