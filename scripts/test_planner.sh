#!/bin/sh
# Run the whole node planner page against a fake DOM, then scripts/test_planner.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Browser globals the planner uses on top of scripts/jsc_dom_stub.js.
cat > "$T/pre.js" <<'JS'
var localStorage = { getItem: () => null, setItem() {} };
var document = { querySelector: s => RH.$(s), querySelectorAll: () => [], documentElement: {}, activeElement: null };
var window = globalThis, innerHeight = 800, matchMedia = () => ({ matches: false });
RH.$('#q').value = '';
JS
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" pages/meshtastic-node-planner/src/*.js scripts/test_planner.js
