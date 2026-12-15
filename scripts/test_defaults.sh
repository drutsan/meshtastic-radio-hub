#!/bin/sh
# Every tool opens on the Ukrainian default region whatever the browser language: EU_433, where Ukraine's
# national Meshtastic network runs (433.125 MHz, LongFast; meshtastic.kyiv.ua/join), labelled with Ukraine first.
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
check 'link budget' EU_433 'S.r' shared/radio.js shared/cables.js pages/lora-link-budget/src/*.js
check 'antenna calculator' EU_433 'S.reg' shared/radio.js shared/cables.js pages/lora-antenna-calculator/src/*.js
check 'channel calculator' EU_433 'S.r' shared/radio.js pages/meshtastic-channel-calculator/src/*.js
check 'node planner' EU_433 '(load(), S.r)' $N/1-logic.js $N/2-boards.js $N/3-ui.js
check 'path profile' EU_433 'DEFAULTS.r' shared/radio.js $P/0-cells.js $P/1-inflate.js $P/2-geo.js $P/3-terrain.js $P/4-profile.js $P/5-state.js
check 'region label' true "['en', 'ru', 'uk'].every(l => REGION.EU_433.label[l].startsWith({ en: 'Ukraine', ru: 'Украина', uk: 'Україна' }[l]))" shared/radio.js
check 'planner region label' true "['en', 'ru', 'uk'].every(l => REGIONS.find(r => r[0] === 'EU_433')[6][l].startsWith({ en: 'Ukraine', ru: 'Украина', uk: 'Україна' }[l]))" $N/1-logic.js
# Ukraine's national network pins Frequency slot 1 (433.125 MHz) in its QR code; LongFast without a pinned slot sits on 433.875.
check 'national network is slot 1' 433.125 "radioPlan({ fw: '28', region: UA_NET.region, usePreset: true, preset: UA_NET.preset, channelNum: UA_NET.slot }).freq.toFixed(3)" shared/radio.js
check 'channel calculator points to the national slot' true "/433[.,]125/.test(String(RH.\$('#fnotes').innerHTML)) && /slot 1|слот 1/i.test(String(RH.\$('#fnotes').innerHTML))" shared/radio.js pages/meshtastic-channel-calculator/src/*.js
check 'no national-network warning once on slot 1' false "(location.hash = '#s=1', readHash(), buildForm(), render(), /class=\"callout (warn|bad)\"><b class=\"lead\">[^<]*(national network|общая сеть|загальна мережа)/i.test(String(RH.\$('#fnotes').innerHTML)))" shared/radio.js pages/meshtastic-channel-calculator/src/*.js
check 'no national-network note on EU_868' false "(location.hash = '#r=EU_868', readHash(), buildForm(), render(), /national network|общая сеть|загальна мережа/i.test(String(RH.\$('#fnotes').innerHTML)))" shared/radio.js pages/meshtastic-channel-calculator/src/*.js
check 'planner tells Ukraine to pin slot 1' true "steps(BOARDS[0], REGIONS.find(r => r[0] === 'EU_433')).some(([h, t]) => /433[.,]125/.test(T(t)) && /slot|слот/i.test(T(t)))" $N/1-logic.js $N/2-boards.js $N/3-ui.js $N/4-render.js
check 'channel calculator falls back to the default' EU_433 "(S.r = 'NOPE', validRegion().code)" shared/radio.js pages/meshtastic-channel-calculator/src/*.js
if [ $fail = 0 ]; then echo 'all passed'; else echo 'failed'; exit 1; fi
