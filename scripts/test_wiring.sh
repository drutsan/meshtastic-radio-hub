#!/bin/sh
# Run the wiring page's pure logic (everything but 5-render.js) and scripts/test_wiring.js under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
SRC=pages/meshtastic-wiring/src
FILES=$(ls "$SRC"/*.js | grep -v render)
exec "$JSC" scripts/jsc_stub.js $FILES scripts/test_wiring.js
