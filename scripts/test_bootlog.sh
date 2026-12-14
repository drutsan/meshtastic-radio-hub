#!/bin/sh
# Run the boot log doctor page script against a fake DOM, then scripts/test_bootlog.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
exec "$JSC" scripts/jsc_dom_stub.js scripts/test_bootlog.js
