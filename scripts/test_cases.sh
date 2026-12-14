#!/bin/sh
# Run the printable cases page against a fake DOM, then scripts/test_cases.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Loaded before the page: a fmt that keeps decimals, elements that keep their attributes, and a download
# that keeps the file instead of saving it.
cat > "$T/pre.js" <<'EOF'
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[RH.lang] ?? x.en ?? '');
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n) ? n.toFixed(d) : '—');
{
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
var SAVED = [];
var Blob = class { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type; } };
var URL = { createObjectURL: b => { SAVED.push(b); return 'blob:' + SAVED.length; }, revokeObjectURL() {} };
var document = { body: { appendChild() {} }, createElement: () => ({ click() { SAVED[SAVED.length - 1].name = this.download; }, remove() {} }) };
var setTimeout = f => 0;
EOF
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" pages/meshtastic-cases/src/*.js scripts/test_cases.js
