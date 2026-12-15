#!/bin/sh
# Run the antenna calculator page against a fake DOM, then scripts/test_antenna.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Loaded before the page: a T that follows RH.lang, a fmt that keeps decimals, and elements that keep their
# attributes (aria-invalid).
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
EOF
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" shared/radio.js shared/cables.js pages/lora-antenna-calculator/src/*.js scripts/test_antenna.js
