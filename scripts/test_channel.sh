#!/bin/sh
# Run the channel calculator page script against a fake DOM, then scripts/test_channel.js, under JavaScriptCore.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
exec "$JSC" scripts/jsc_dom_stub.js shared/radio.js pages/meshtastic-channel-calculator/src/*.js scripts/test_channel.js
