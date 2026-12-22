#!/bin/sh
# Run the 2.8 upgrade page against a fake DOM, then scripts/test_upgrade.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
exec "$JSC" scripts/jsc_dom_stub.js scripts/test_upgrade.js
