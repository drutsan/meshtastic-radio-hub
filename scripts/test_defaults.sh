#!/bin/sh
# Every tool opens on the Ukrainian default region whatever the browser language: EU_868, which firmware 2.8
# uses for Ukraine on 868 MHz (UA_868 was removed), labelled with Ukraine first.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
check() { # name, expected, expression, files...
  name=$1; want=$2; expr=$3; shift 3
  for l in ru-RU kk-KZ uk-UA en-US; do
    printf "navigator = { language: '%s' }; var localStorage = { getItem: () => null, setItem() {} };\n" "$l" > "$T/nav.js"
    printf "print(%s);\n" "$expr" > "$T/check.js"
    got=$("$JSC" scripts/jsc_dom_stub.js "$T/nav.js" "$@" "$T/check.js" 2>&1 | tail -1)
    if [ "$got" = "$want" ]; then :; else echo "FAIL $name ($l): $got"; fail=1; fi
  done
}
P=pages/lora-path-profile/src
N=pages/meshtastic-node-planner/src
check 'link budget' EU_868 'S.r' shared/radio.js shared/cables.js pages/lora-link-budget/src/*.js
check 'antenna calculator' EU_868 'S.reg' shared/radio.js shared/cables.js pages/lora-antenna-calculator/src/*.js
check 'channel calculator' EU_868 'S.r' shared/radio.js pages/meshtastic-channel-calculator/src/*.js
check 'node planner' EU_868 '(load(), S.r)' $N/1-logic.js $N/2-boards.js $N/3-ui.js
check 'path profile' EU_868 'DEFAULTS.r' shared/radio.js $P/0-cells.js $P/1-inflate.js $P/2-geo.js $P/3-terrain.js $P/4-profile.js $P/5-state.js
check 'region label' true "REGION.EU_868.label.en.startsWith('Ukraine') && REGION.EU_868.label.ru.startsWith('Украина')" shared/radio.js
check 'planner region label' true "REGIONS.find(r => r[0] === 'EU_868')[6].en.startsWith('Ukraine')" $N/1-logic.js
if [ $fail = 0 ]; then echo 'all passed'; else echo 'failed'; exit 1; fi
