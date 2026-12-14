#!/bin/sh
# Run shell/hub.js (language choice, switch, text and number helpers) under JavaScriptCore with a fake browser.
set -e
cd "$(dirname "$0")/.."
exec /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc scripts/test_hub.js
