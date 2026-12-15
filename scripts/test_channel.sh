#!/bin/sh
# Run the channel calculator page script against a fake DOM, then scripts/test_channel.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Language and number format the tests can switch: T reads RH.lang; fmt is plain String unless a test sets FMT.
cat > "$T/pre.js" <<'PRE'
var FMT = null;
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[RH.lang] ?? x.en ?? '');
RH.fmt = (n, d = 0) => FMT ? FMT(n, d) : String(n);
PRE
"$JSC" scripts/jsc_dom_stub.js "$T/pre.js" shared/radio.js pages/meshtastic-channel-calculator/src/*.js scripts/test_channel.js
