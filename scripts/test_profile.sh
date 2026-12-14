#!/bin/sh
# Run the path profile page's pure logic (everything but 6-render.js) and scripts/test_profile.js under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
SRC=pages/lora-path-profile/src
FILES=$(ls "$SRC"/*.js 2>/dev/null | grep -v render || true)
exec "$JSC" scripts/jsc_stub.js shared/radio.js $FILES scripts/test_profile.js
