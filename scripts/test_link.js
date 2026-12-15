// Headless tests for the link budget: terrain loss hand-off (tl), transmit power cap, chip limits, field limits. Run: sh scripts/test_link.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const go = h => { location.hash = h; fire('hashchange'); };
const html = sel => String(RH.$(sel).innerHTML);
const formInput = el => fire('input', '#form', { target: el });
const formChange = el => fire('change', '#form', { target: el });

t('without tl the page is unchanged: horizon warning for low antennas far apart', () => { go('#r=UA_433&ha=2&hb=2&d=40'); ok(/radio horizon/i.test(html('#pnotes'))); ok(!/path profile/i.test(html('#pnotes'))); });
t('with tl the flat-ground warnings give way to the terrain note', () => { go('#r=UA_433&ha=2&hb=2&d=40&tl=7.0'); ok(/path profile/i.test(html('#pnotes'))); ok(!/radio horizon/i.test(html('#pnotes'))); ok(!/too low for the distance/i.test(html('#verdict'))); });
t('tl adds to the path loss', () => { go('#r=UA_433&d=10'); const a = calc().pl; go('#r=UA_433&d=10&tl=7.5'); ok(Math.abs(calc().pl - a - 7.5) < 1e-9); ok(/Terrain, from the path profile/.test(html('#bstats'))); });
t('tl = 0 still counts as checked', () => { go('#r=UA_433&ha=2&hb=2&d=40&tl=0'); ok(/path profile/i.test(html('#pnotes'))); });
t('a large diffraction loss from the path profile is kept', () => { go('#r=UA_433&d=60&tl=66.4'); eq(S.tl, 66.4); ok(/diffraction loss/.test(html('#pnotes')), html('#pnotes')); ok(!/knife-edge/.test(html('#pnotes'))); });
t('tl out of range is ignored', () => { go('#r=UA_433&tl=151'); eq(S.tl, null); go('#r=UA_433&tl=-1'); eq(S.tl, null); go('#r=UA_433&tl='); eq(S.tl, null); });
t('editing the distance drops tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#d'); el.id = 'd'; el.value = '41'; formInput(el); eq(S.tl, null); ok(!/tl=/.test(location.hash)); });
t('editing a height drops tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#hb'); el.id = 'hb'; el.value = '12'; formInput(el); eq(S.tl, null); });
t('editing the frequency or the region drops tl', () => {
  go('#r=UA_433&d=40&tl=7'); const f = RH.$('#f'); f.id = 'f'; f.value = '434'; formInput(f); eq(S.tl, null);
  go('#r=UA_433&d=40&tl=7'); const r = RH.$('#region'); r.id = 'region'; r.value = 'EU_868'; formChange(r); eq(S.tl, null);
});
t('editing the transmit power keeps tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#tx'); el.id = 'tx'; el.value = '20'; formInput(el); eq(S.tl, 7); });
t('the hash keeps tl', () => { go('#r=UA_433&d=40&tl=7'); render(); save(); ok(/tl=7/.test(location.hash)); });
t('the margin heading says terrain is included', () => { go('#r=UA_433&d=40&tl=7'); ok(/terrain/i.test(String(RH.$('#marginH').textContent))); go('#r=UA_433&d=40'); ok(/free space/i.test(String(RH.$('#marginH').textContent))); });

// Final review #1: after a hand-off the page must not contradict the profile.
t('with tl the range panel does not claim the flat-ground horizon', () => {
  go('#r=EU_868&f=869.525&ha=10&hb=10&d=86.20&tl=0.0');
  ok(!/radio horizon/i.test(String(RH.$('#rangeLbl').textContent)), String(RH.$('#rangeLbl').textContent));
  ok(!/Earth gets in the way/i.test(html('#rnotes')));
  go('#r=EU_868&f=869.525&ha=10&hb=10&d=86.20');
  ok(/radio horizon/i.test(String(RH.$('#rangeLbl').textContent)));
});
t('with tl a negative margin does not say "even in free space"', () => {
  go('#r=UA_433&f=434.375&ha=10&hb=10&d=72.49&tl=30.0');
  ok(calc().margin < 0);
  ok(!/free space/i.test(html('#verdict')), html('#verdict'));
  ok(/terrain/i.test(html('#verdict')));
});
t('with tl a good margin does not warn about hills still to come', () => {
  go('#r=UA_433&ha=10&hb=10&d=40&tl=10');
  ok(calc().margin >= 10 && calc().margin < 20, String(calc().margin));
  ok(!/hill|clear line of sight/i.test(html('#verdict')), html('#verdict'));
});
t('with tl a thin margin does not promise a perfectly clear path', () => {
  go('#r=UA_433&ha=10&hb=10&d=40&tl=20');
  ok(calc().margin >= 0 && calc().margin < 10, String(calc().margin));
  ok(!/perfectly clear/i.test(html('#verdict')), html('#verdict'));
});

// Transmit power: the firmware clamps it to the region cap unless the owner is licensed (RadioInterface.cpp)
const text = sel => String(RH.$(sel).textContent);
const near = (a, b, d = 0.05) => ok(Math.abs(a - b) <= d, a + ' is not ' + b);
t('22 dBm in UA_433 is sent at the 10 dBm cap, and the page says so', () => {
  go('#r=UA_433&tx=22&ga=2&d=10');
  eq(calc().tx, 10);
  near(calc().eirp, 12);
  ok(/capped/i.test(html('#bstats')) && /22/.test(html('#bstats')), html('#bstats'));
  ok(/10 dBm/.test(text('#txNote')) && /22/.test(text('#txNote')), text('#txNote'));
  const capped = calc().margin;
  go('#r=UA_433&tx=10&ga=2&d=10');
  near(calc().margin, capped);
});
t('licensed (ham) mode lifts the cap', () => {
  go('#r=UA_433&tx=22&ham=1');
  eq(calc().tx, 22);
  ok(!/capped/i.test(html('#bstats')), html('#bstats'));
  render(); save(); ok(/ham=1/.test(location.hash), location.hash);
  go('#r=UA_433&tx=22');
  const el = RH.$('#ham'); el.id = 'ham'; el.checked = true; formChange(el);
  eq(S.ham, true); eq(calc().tx, 22);
});
t('0 dBm means the region maximum, then the limit of the chip, as in the firmware', () => {
  go('#r=EU_868&tx=0'); eq(calc().tx, 22);
  ok(/27/.test(text('#txNote')) && /22/.test(text('#txNote')) && /amplifier/.test(text('#txNote')), text('#txNote'));
  go('#r=EU_868&tx=0&chip=sx127x'); eq(calc().tx, 20);
  go('#r=EU_433&tx=0'); eq(calc().tx, 10); ok(!/amplifier/.test(text('#txNote')), text('#txNote'));
});
t('switching region from the default power gives the new region its default power', () => {
  go('');
  eq(S.tx, 10);
  const r = RH.$('#region'); r.id = 'region'; r.value = 'EU_868'; formChange(r);
  eq(S.tx, 22); eq(calc().tx, 22);
  r.value = 'EU_433'; formChange(r); eq(S.tx, 10);
});
t('a power typed by hand is kept on a region switch, capped by the new region', () => {
  go('#r=EU_868&tx=14');
  const r = RH.$('#region'); r.id = 'region'; r.value = 'EU_433'; formChange(r); eq(S.tx, 10);
  go('#r=US&tx=27'); r.value = 'EU_868'; formChange(r); eq(S.tx, 27);
});
t('the EIRP shown uses the power the node really sends', () => {
  go('#r=UA_433&tx=22&ga=5&ca=RG58&la=10&na=1');
  near(calc().eirp, 10 + 5 - calc().lossA);
  ok(html('#bstats').includes(`EIRP of node A</dt><dd>${calc().eirp} dBm`), html('#bstats'));
});
t('an amateur region without licensed mode is flagged', () => {
  go('#r=ITU1_70CM');
  ok(/licensed/i.test(html('#verdict')), html('#verdict'));
  go('#r=ITU1_70CM&ham=1');
  ok(!/licensed/i.test(html('#verdict')), html('#verdict'));
});

// Chips: bandwidth, spreading factor and frequency limits (RadioLib, datasheets)
t('LLCC68 and LR2021 are offered, SX1262 and SX1268 apart', () => {
  ok(CHIPS.llcc68 && CHIPS.lr2021 && CHIPS.sx1268, Object.keys(CHIPS).join());
  ok(/LLCC68/.test(html('#chip')) && /LR2021/.test(html('#chip')), html('#chip'));
});
t('LongSlow does not run on the LLCC68: no result, and the chips that can are named', () => {
  go('#r=EU_868&p=LONG_SLOW&chip=llcc68');
  eq(html('#margin'), '—');
  ok(/SF12/.test(html('#verdict')) && /SX1262/.test(html('#verdict')), html('#verdict'));
  ok(!/LLCC68/.test(html('#verdict').split('SX1262')[1] || ''), html('#verdict'));
  eq(html('#range'), '—');
});
t('LongFast on the LLCC68 is outside its datasheet: figure extrapolated', () => {
  go('#r=EU_868&p=LONG_FAST&chip=llcc68');
  near(calc().sens, -131.5);
  ok(html('#margin') !== '—');
  ok(/extrapolated/i.test(text('#sensNote')), text('#sensNote'));
  go('#r=EU_868&p=MEDIUM_SLOW&chip=llcc68');
  near(calc().sens, -129);
  ok(!/extrapolated/i.test(text('#sensNote')), text('#sensNote'));
});
t('the preset table marks presets the chip cannot run', () => {
  go('#r=EU_868&chip=llcc68');
  const row = html('#cmp').split('<tr').find(r => /LongSlow/.test(r));
  ok(/not on this chip/i.test(row), row);
});
t('Tiny presets (15.6 kHz) do not run on LR11xx or LR2021', () => {
  eq(chipCheck('lr11xx', 15.6, 7, 433).ok, false);
  eq(chipCheck('lr2021', 15.6, 7, 433).ok, false);
  eq(chipCheck('sx126x', 15.6, 7, 433).ok, true);
  eq(chipCheck('lr11xx', 62.5, 7, 433).ok, true);
});
t('SX1262 does not reach 144 MHz; SX1268 is a 410–810 MHz chip', () => {
  eq(chipCheck('sx126x', 15.6, 7, 145).ok, false);
  eq(chipCheck('sx1276', 15.6, 7, 145).ok, true);
  eq(chipCheck('sx1268', 250, 11, 869.5).ok, false);
  eq(chipCheck('sx1268', 250, 11, 433.875).ok, true);
  go('#r=ITU1_2M&ham=1&chip=sx126x');
  eq(html('#margin'), '—');
  ok(/150/.test(html('#verdict')), html('#verdict'));
  go('#r=ITU1_2M&ham=1&chip=sx127x');
  ok(html('#margin') !== '—');
});
t('LR2021 sensitivity from its datasheet, with boosted gain', () => {
  near(sensitivity('lr2021', 250, 11), -136.5);
  near(sensitivity('lr2021', 125, 12), -142.5);
  near(sensitivity('lr2021', 62.5, 8), -133);
});

// Out-of-range numbers: mark the field, give the limits, say the result is not for the typed value
const invalid = id => String(RH.$('#' + id).ariaInvalid) === 'true';
t('600 km is marked, not used, and the result says so', () => {
  go('#r=UA_433&d=60');
  const el = RH.$('#d'); el.id = 'd'; el.value = '600'; formInput(el);
  eq(S.d, 60);
  ok(invalid('d'), 'd not marked');
  ok(/500/.test(text('#dErr')), text('#dErr'));
  ok(/not for the value you typed/.test(html('#stale')) && /60/.test(html('#stale')), html('#stale'));
  el.value = '50'; formInput(el);
  eq(S.d, 50); ok(!invalid('d')); eq(html('#stale'), ''); eq(text('#dErr'), '');
});
t('an empty or too-high transmit power is marked too', () => {
  go('#r=UA_433&tx=10');
  const el = RH.$('#tx'); el.id = 'tx'; el.value = '40'; formInput(el);
  eq(S.tx, 10); ok(invalid('tx'));
  el.value = ''; formInput(el); ok(invalid('tx'));
  el.value = '5'; formInput(el); ok(!invalid('tx')); eq(S.tx, 5);
});
t('an out-of-range value in the URL is marked, and drops the terrain loss it came with', () => {
  go('#r=UA_433&d=600&tl=7');
  eq(S.d, 5); eq(S.tl, null);
  ok(invalid('d')); eq(String(RH.$('#d').value), '600');
  ok(/not for the value you typed/.test(html('#stale')), html('#stale'));
  go('#r=UA_433&d=60');
  ok(!invalid('d')); eq(html('#stale'), '');
});

// Audit: the chip's own power limit (RF95Interface.cpp: RF95_MAX_POWER 20, and 18–19 dBm become 17 on PA_BOOST;
// RadioInterface::limitPower clamps to it last, licensed or not)
t('the default power follows the chip: an SX127x board in EU_868 is counted at 20 dBm', () => {
  go('#r=EU_868&chip=sx127x');
  eq(S.tx, 20); eq(calc().tx, 20);
  ok(/SX127|SX1276/.test(text('#txNote')) && !/SX1262/.test(text('#txNote')), text('#txNote'));
  ok(/20 dBm/.test(text('#txNote')), text('#txNote'));
  go('#r=EU_868');
  eq(S.tx, 22); eq(calc().tx, 22);
});
t('an SX127x cannot send 18 or 19 dBm: the firmware sets 17', () => {
  go('#r=CN&chip=sx127x'); eq(calc().tx, 17); ok(/17/.test(text('#txNote')), text('#txNote'));
  go('#r=CN&chip=sx127x&tx=0'); eq(calc().tx, 17);
  go('#r=EU_868&chip=sx127x&tx=19'); eq(calc().tx, 17); ok(/18 or 19/.test(text('#txNote')), text('#txNote'));
  go('#r=EU_868&chip=sx127x&tx=17'); eq(calc().tx, 17);
  go('#r=EU_868&chip=sx127x&tx=20'); eq(calc().tx, 20);
  go('#r=CN&tx=19'); eq(calc().tx, 19);
});
t('a typed power above the chip limit counts a board with an amplifier, and the note says what one without sends', () => {
  go('#r=EU_868&tx=30'); eq(calc().tx, 27);
  ok(/amplifier/.test(text('#txNote')) && /22 dBm/.test(text('#txNote')), text('#txNote'));
  go('#r=EU_868&chip=sx127x&tx=25'); eq(calc().tx, 25);
  ok(/amplifier/.test(text('#txNote')) && /20 dBm/.test(text('#txNote')) && !/SX1262/.test(text('#txNote')), text('#txNote'));
});
t('changing the chip moves a power still at its default, and keeps a typed one', () => {
  go('#r=EU_868');
  const c = RH.$('#chip'); c.id = 'chip'; c.value = 'sx1276'; formChange(c);
  eq(S.tx, 20); eq(String(RH.$('#tx').value), '20');
  c.value = 'sx126x'; formChange(c); eq(S.tx, 22);
  go('#r=EU_868&tx=14'); c.value = 'sx1276'; formChange(c); eq(S.tx, 14);
  go('#r=EU_868&chip=sx127x');
  const r = RH.$('#region'); r.id = 'region'; r.value = 'US'; formChange(r); eq(S.tx, 20);
  fire('click', '#reset'); eq(S.tx, txDefault(S.r, S.chip));
});
t('licensed mode: the note does not state a firmware cap', () => {
  for (const h of ['#r=EU_433&tx=10&ham=1', '#r=EU_433&tx=5&ham=1', '#r=EU_433&ham=1&tx=22']) {
    go(h);
    ok(!/Firmware cap in/.test(text('#txNote')), h + ': ' + text('#txNote'));
    ok(/Licensed mode/.test(text('#txNote')), h + ': ' + text('#txNote'));
  }
  go('#r=EU_433&tx=10'); ok(/Firmware cap in EU_433: 10 dBm/.test(text('#txNote')), text('#txNote'));
});

// Audit: the SX1278 (Ra-01, Ra-02) covers 137–525 MHz only; the SX1276 137–1020 (Semtech product pages)
t('the SX1278 is its own chip and does not run on 868 MHz; the SX1276 does', () => {
  ok(CHIPS.sx1276 && CHIPS.sx1278, Object.keys(CHIPS).join());
  eq(chipCheck('sx1278', 250, 11, 869.525).ok, false);
  eq(chipCheck('sx1278', 250, 11, 433.875).ok, true);
  eq(chipCheck('sx1278', 15.6, 7, 145).ok, true);
  eq(chipCheck('sx1276', 250, 11, 869.525).ok, true);
  go('#r=EU_868&chip=sx1278');
  eq(html('#margin'), '—');
  ok(/525/.test(html('#verdict')) && /SX1276/.test(html('#verdict')), html('#verdict'));
  ok(/SX1278/.test(html('#chip')) && /Ra-01/.test(html('#chip')), html('#chip'));
  go('#r=EU_868&chip=sx1276');
  ok(html('#margin') !== '—');
});
t('both are SX127x chips: 20 dBm at most, 17 for 18 or 19', () => {
  go('#r=EU_868&chip=sx1276'); eq(S.tx, 20); eq(calc().tx, 20);
  go('#r=ITU1_70CM&ham=1&chip=sx1278'); eq(S.tx, 20); eq(calc().tx, 20);
  go('#r=ITU1_70CM&ham=1&chip=sx1278&tx=19'); eq(calc().tx, 17);
  eq(sensitivity('sx1278', 125, 12), sensitivity('sx1276', 125, 12));
});
t('an old link with chip=sx127x opens on the SX1276', () => {
  go('#r=EU_868&chip=sx127x'); eq(S.chip, 'sx1276'); eq(S.tx, 20);
  render(); save(); ok(/chip=sx1276/.test(location.hash), location.hash);
});

// Audit: after a terrain hand-off the Range panel gives the checked path, not a free-space distance
t('with tl out of reach, the Range panel shows the checked path and that it does not reach', () => {
  go('#r=EU_433&f=433.875&ha=10&hb=10&d=59.94&tl=52.7');
  ok(calc().margin < 0, String(calc().margin));
  ok(html('#range').startsWith('59.94'), html('#range'));
  ok(!html('#range').includes(String(km(calc().fs10)).split(' ')[0]), html('#range'));
  ok(/does not reach/i.test(text('#rangeLbl')), text('#rangeLbl'));
  ok(/only for this path/i.test(html('#rnotes')), html('#rnotes'));
  ok(/Free space, 10 dB reserve/.test(html('#rstats')), html('#rstats'));
});
t('with tl in reach, the Range panel says the checked path is reached', () => {
  go('#r=UA_433&ha=10&hb=10&d=40&tl=10');
  ok(calc().margin >= 0);
  ok(html('#range').startsWith('40'), html('#range'));
  ok(/reaches/i.test(text('#rangeLbl')) && !/not reach/i.test(text('#rangeLbl')), text('#rangeLbl'));
  go('#r=UA_433&ha=10&hb=10&d=40');
  ok(/radio horizon/i.test(text('#rangeLbl')), text('#rangeLbl'));
});

// Audit: with a typed sensitivity (Other chip) the preset table still shows the steps between presets
t('Other chip: the typed sensitivity holds for the chosen preset, the other rows move by the SX1262 steps', () => {
  go('#r=EU_433&chip=custom&sens=-130');
  const reg = REGION[S.r], sel = presetParams(S.p, reg), keys = regionPresets(reg, '28');
  eq(calc().sens, -130);
  for (const k of keys) {
    const pp = presetParams(k, reg);
    near(calc(k).sens, -130 + sensitivity('sx126x', pp.bw, pp.sf) - sensitivity('sx126x', sel.bw, sel.sf), 1e-9);
  }
  ok(new Set(keys.map(k => calc(k).sens)).size > 1, 'all rows the same');
  const rows = html('#cmp').split('<tr').slice(2);
  for (const r of rows) ok(/class="pick"/.test(r) ? !/scaled/.test(r) : /scaled/.test(r), r);
  eq(RH.$('#cmpNote').hidden, false);
  ok(/SX1262/.test(text('#cmpNote')) && /scaled/.test(text('#cmpNote')), text('#cmpNote'));
  go('#r=EU_433');
  eq(RH.$('#cmpNote').hidden, true);
  ok(!/scaled/.test(html('#cmp')));
});

// Audit: connector pairs are whole numbers; picking a cable over a marked length clears the mark
t('a fractional number of connector pairs is marked, not rounded silently', () => {
  go('#r=UA_433');
  const el = RH.$('#na'); el.id = 'na'; el.value = '1.5'; formInput(el);
  eq(S.na, 0); ok(invalid('na'), 'na not marked');
  ok(/whole number/.test(text('#naErr')) && /10/.test(text('#naErr')), text('#naErr'));
  ok(/not for the value you typed/.test(html('#stale')), html('#stale'));
  el.value = '2'; formInput(el); eq(S.na, 2); ok(!invalid('na')); eq(html('#stale'), '');
  go('#r=UA_433&nb=0.5'); eq(S.nb, 0); ok(invalid('nb'));
  go('#r=UA_433&d=600'); ok(!/whole number/.test(text('#dErr')), text('#dErr'));
});
t('choosing a cable over a marked length sets 5 m and clears the mark', () => {
  go('#r=UA_433');
  const la = RH.$('#la'); la.id = 'la'; la.value = '300'; formInput(la);
  ok(invalid('la'));
  const ca = RH.$('#ca'); ca.id = 'ca'; ca.value = 'LMR-400'; formChange(ca);
  eq(S.la, 5); eq(String(la.value), '5');
  ok(!invalid('la'), 'la still marked'); eq(html('#stale'), ''); eq(text('#laErr'), '');
  buildForm(); eq(String(la.value), '5');
});

// Audit: a link naming an Object.prototype member as the chip or preset falls back to the default instead of stopping the page
t('chip=constructor, __proto__, toString or hasOwnProperty falls back to the default chip', () => {
  for (const k of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    go('#r=EU_433&chip=' + k + '&d=5');
    eq(S.chip, 'sx126x');
    ok(html('#margin') !== '' && html('#margin') !== '—', k + ': ' + html('#margin'));
    ok(html('#range') !== '', k);
  }
});
t('p=constructor or __proto__ falls back to the region default preset', () => {
  for (const k of ['constructor', '__proto__']) { go('#r=EU_433&p=' + k); eq(S.p, REGION.EU_433.def); }
});

t('UA_868 offers only the presets firmware 2.7 has', () => { go('#r=UA_868'); const ks = [...html('#preset').matchAll(/value="([A-Z_]+)"/g)].map(m => m[1]); ok(ks.length > 3 && ks.every(k => !PRESETS[k].since), ks.join()); });

t('the path profile hands over its own address as pp, and the links back reopen that path', () => {
  go('#r=UA_433&d=12.30&ha=2&hb=10&tl=7.0&pp=' + encodeURIComponent('a=50.45,30.52&b=50.40,30.70&ha=2&hb=10'));
  eq(S.pp, 'a=50.45,30.52&b=50.40,30.70&ha=2&hb=10');
  ok(/href="..\/lora-path-profile\/#a=50.45,30.52(&amp;|&)b=50.40,30.70/.test(html('#pnotes')), html('#pnotes'));
  eq(RH.$('#terrA').href, '../lora-path-profile/#a=50.45,30.52&b=50.40,30.70&ha=2&hb=10');
  ok(new URLSearchParams(location.hash.slice(1)).get('pp') === S.pp, location.hash);
  RH.$('#d').value = '20'; fire('input', '#form', { target: { id: 'd', value: '20' } });
  ok(S.tl === null && !S.pp && !/pp=/.test(location.hash), location.hash);
  eq(RH.$('#terrA').href, '../lora-path-profile/');
  go('#r=UA_433&pp=a%3D1'); ok(!S.pp, 'pp without tl is dropped');
});


t('an SX127x at 18 or 19 dBm: 2.8 sets 17, 2.7.x does not start the radio, and the note says to set 17', () => {
  for (const h of ['#r=CN&chip=sx1276', '#r=CN&chip=sx1276&tx=0', '#r=EU_868&chip=sx1276&tx=19']) {
    go(h); eq(calc().tx, 17);
    const n = text('#txNote');
    ok(/2\.8 sets 17 dBm/.test(n) && /2\.7\.x the radio does not start/.test(n) && /set TX power to 17/.test(n), h + ': ' + n);
  }
  const js = readFile('pages/lora-link-budget/src/1-link.js');
  ok(/на 2\.7\.x радио не запускается/.test(js) && /на 2\.7\.x радіо не запускається/.test(js), 'ru and uk notes');
  const src = T(D.ab2);
  ok(/2\.7\.x/.test(src) && !/which sends 17 for 18 or 19/.test(src), src);
  ok(!/\)\.cpp\)/.test(readFile('pages/lora-link-budget/src/1-link.js')), 'no stray .cpp) after a closing bracket');
  ok(!/which sends 17 for 18 or 19/.test(readFile('pages/lora-link-budget/body.html')), 'body.html fallback');
});


t('the default frequency is the stable 2.7 one, as in the channel calculator; a 2.8-only region uses 2.8', () => {
  const f27 = c => radioPlan({ fw: '27', region: c, usePreset: true, preset: REGION[c].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
  eq(regDefault('PH_868').freq, f27('PH_868')); eq(regDefault('LORA_24').freq, f27('LORA_24'));
  const only28 = REGIONS.find(r => r.since);
  ok(only28 && isFinite(regDefault(only28.code).freq), 'a 2.8-only region still has a frequency');
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
