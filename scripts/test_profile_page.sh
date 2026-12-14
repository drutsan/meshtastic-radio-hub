#!/bin/sh
# Run the whole path profile page, rendering included, against a fake DOM under JavaScriptCore.
# Built-in terrain is served from pages/lora-path-profile/static/terrain by a fake fetch.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
exec "$JSC" scripts/jsc_dom_stub.js scripts/test_profile_page_pre.js shared/radio.js pages/lora-path-profile/src/*.js scripts/test_profile_page.js
