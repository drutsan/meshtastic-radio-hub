#!/bin/sh
# Run the link budget page script against a fake DOM, then scripts/test_link.js, under JavaScriptCore.
# A second run, scripts/test_link_locale.js, loads the page itself with the hub's number format and languages.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
"$JSC" scripts/jsc_dom_stub.js shared/radio.js shared/cables.js pages/lora-link-budget/src/*.js scripts/test_link.js
"$JSC" scripts/jsc_dom_stub.js scripts/test_link_locale.js
