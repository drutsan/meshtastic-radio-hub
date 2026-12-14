#!/bin/sh
# Run shell/hub.js (language choice, switch, text and number helpers, skip link, shell labels, printing)
# under JavaScriptCore with a fake browser and the shell strings build.py puts into it.
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python3 -c 'import json, build; print(json.dumps(build.hub_data(), ensure_ascii=False))' > "$T/hub-data.json"
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc scripts/test_hub.js -- "$T/hub-data.json"
