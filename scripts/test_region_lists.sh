#!/bin/sh
# The link budget, path profile and antenna calculator need only a region's frequencies and power, so they offer every
# region: UA_868, which only the stable 2.7 line has, and the regions only the 2.8 alpha builds have, each labelled with
# its firmware line. EU_433 stays the default.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
check() { # name, expression, files...
  name=$1; expr=$2; shift 2
  printf "print(%s);\n" "$expr" > "$T/check.js"
  got=$("$JSC" scripts/jsc_dom_stub.js "$@" "$T/check.js" 2>&1 | tail -1)
  if [ "$got" = true ]; then :; else echo "FAIL $name: $got"; fail=1; fi
}
TAGGED="r => r.code === 'UA_868' && /2\\.7/.test(r.label.en) && /2\\.7/.test(r.label.uk)"
NEW="r => r.code === 'EU_866' && /2\\.8/.test(r.label.en) && /alpha/.test(r.label.en)"
LB="shared/radio.js shared/cables.js pages/lora-link-budget/src/*.js"
check 'link budget lists UA_868 as 2.7 only' "REGS.some($TAGGED) && REGS.some($NEW) && S.r === 'EU_433'" $LB
check 'link budget opens #r=UA_868' "(location.hash = '#r=UA_868', readHash(), S.r === 'UA_868')" $LB
check 'link budget region menu shows the tag' "/UA_868 — [^<]*firmware 2\\.7 only/.test(String(RH.\$('#region').innerHTML))" $LB
P=pages/lora-path-profile/src
check 'path profile lists UA_868 as 2.7 only' "REGS.some($TAGGED) && REGS.some($NEW) && DEFAULTS.r === 'EU_433'" shared/radio.js $P/0-cells.js $P/1-inflate.js $P/2-geo.js $P/3-terrain.js $P/4-profile.js $P/5-state.js
check 'path profile opens #r=UA_868' "readState('#r=UA_868').r === 'UA_868'" shared/radio.js $P/0-cells.js $P/1-inflate.js $P/2-geo.js $P/3-terrain.js $P/4-profile.js $P/5-state.js
check 'antenna region menu has UA_868, tagged' "/value=\"UA_868\"[^<]*firmware 2\\.7 only/.test(String(RH.\$('#region').innerHTML)) && /value=\"EU_866\"[^<]*alpha/.test(String(RH.\$('#region').innerHTML)) && S.reg === 'EU_433'" shared/radio.js shared/cables.js pages/lora-antenna-calculator/src/*.js
if [ $fail = 0 ]; then echo 'all passed'; else echo 'failed'; exit 1; fi
