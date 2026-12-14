#!/bin/sh
# Run the link budget page script against a fake DOM, then scripts/test_link.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
exec "$JSC" scripts/jsc_dom_stub.js shared/radio.js shared/cables.js pages/lora-link-budget/src/*.js scripts/test_link.js
