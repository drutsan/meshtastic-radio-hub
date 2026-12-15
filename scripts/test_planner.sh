#!/bin/sh
# Run the whole node planner page against a fake DOM, then scripts/test_planner.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
# The parts list text wraps long words such as firmware paths, so a phone-width page does not scroll sideways (WCAG 1.4.10).
for sel in '#parts span' '#parts em'; do
  grep -F "$sel {" shell/hub.css | grep -q 'overflow-wrap: anywhere' || { echo "FAIL $sel in shell/hub.css does not wrap long words"; exit 1; }
done
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Browser globals the planner uses on top of scripts/jsc_dom_stub.js.
cat > "$T/pre.js" <<'JS'
var localStorage = { getItem: () => null, setItem() {} };
var document = { querySelector: s => RH.$(s), querySelectorAll: () => [], documentElement: {}, activeElement: null };
var window = globalThis, innerHeight = 800, matchMedia = () => ({ matches: false });
RH.$('#q').value = '';
// shell/hub.js formats numbers for the page language; the page keeps that language in its own lang.
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n)) ? n.toLocaleString({ en: 'en-US', uk: 'uk-UA', ru: 'ru-RU' }[lang], { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
JS
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" pages/meshtastic-node-planner/src/*.js scripts/test_planner.js
