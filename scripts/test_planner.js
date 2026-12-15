// Headless tests for the node planner. Run: sh scripts/test_planner.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const text = sel => String(RH.$(sel).textContent);
const html = sel => String(RH.$(sel).innerHTML);
// Set the four answers (and nothing else) and render the page.
const plan = (r, u, b, m = []) => { Object.assign(S, { r, u, b, m, pick: null }); render(); };

// ---- 1: no "Best fit" for a bad match ----
// Review fixes
t('the join step gives the no-slot LongFast frequency of the chosen region', () => {
  plan('UA_433', 'pocket', 'ready'); ok(/434\.375/.test(html('#steps')) && !/433\.875/.test(html('#steps')), html('#steps'));
  plan('EU_433', 'pocket', 'ready'); ok(/433\.875/.test(html('#steps')), html('#steps'));
});
t('Russian and Ukrainian pages have no English "or" between flasher names and name the log tool in their language', () => {
  for (const [l, or, doc] of [['ru', 'или', 'Разбор лога загрузки'], ['uk', 'або', 'Розбір журналу завантаження']]) {
    lang = l;
    plan('EU_868', 'base', 'diy'); S.pick = 'heltecv4'; render();
    ok(/Heltec V4/.test(text('#verdict')), text('#verdict'));
    ok(new RegExp('</code> ' + or + ' <code>').test(html('#steps')) && !/ or /.test(html('#steps')), l + ': ' + html('#steps'));
    ok(html('#steps').includes(doc) && !/Boot log doctor/.test(html('#steps')), l + ': ' + html('#steps'));
    ok(T(UI.doc).includes(doc), T(UI.doc));
  }
  lang = 'en'; render();
});
t('the planner speaks Russian and Ukrainian in its result', () => {
  for (const [l, word] of [['ru', 'Прошейте'], ['uk', 'Прошийте']]) { lang = l; plan('EU_868', 'pocket', 'ready'); ok(html('#steps').includes(word), l + ': ' + html('#steps')); }
  lang = 'en'; render();
});
t('an empty, zero or out-of-range power field is marked and not used', () => {
  plan('EU_868', 'solar', 'kit');
  const keep = { ma: S.ma, sun: S.sun, days: S.days }, before = html('#powres');
  for (const [id, v] of [['sun', '0.05'], ['ma', '0'], ['days', '']]) {
    const el = RH.$('#' + id); el.value = v; fire('input', '#' + id, { target: el });
    ok(/#|0\.1|1/.test(text('#' + id + 'Err')) && RH.$('#' + id + 'Err').hidden === false, id + ': ' + text('#' + id + 'Err'));
  }
  eq(html('#powres'), before);
  const el = RH.$('#sun'); el.value = '2'; fire('input', '#sun', { target: el });
  eq(RH.$('#sunErr').hidden, true); eq(S.sun, 2);
  Object.assign(S, keep); 
  render();
});
t('the UA_433 label agrees with the national network\'s QR code', () => {
  const row = REGIONS.find(r => r[0] === 'UA_433');
  for (const l of ['en', 'ru', 'uk']) ok(!/(uses|работает на|працює на) EU_433/.test(row[6][l]) && /QR/.test(row[6][l]), l + ': ' + row[6][l]);
});
t('UA_433 solar repeater, ready device: no best fit', () => {
  plan('UA_433', 'solar', 'ready');
  ok(!/T-Echo/.test(text('#verdict')), text('#verdict'));
  ok(/no ready device/i.test(text('#verdict')), text('#verdict'));
  ok(!/best fit/i.test(text('#kicker')), text('#kicker'));
  ok(!/best fit/i.test(text('#jumpT')), text('#jumpT'));
  ok(RH.$('#partsband').hidden === true, 'parts list hidden');
  ok(RH.$('#stepsband').hidden === true, 'checklist hidden');
});
t('a bad match points to Board + parts and its pick', () => {
  plan('UA_433', 'solar', 'ready');
  ok(/Board \+ parts/.test(html('#why')), html('#why'));
  ok(/Heltec Mesh Node T114|RAK WisBlock/.test(html('#why')), html('#why'));
  ok(/data-build="kit"/.test(html('#why')), 'a button that switches to Board + parts');
});
t('the Board + parts button switches the build', () => {
  plan('UA_433', 'solar', 'ready');
  fire('click', '#why', { target: { closest: () => ({ dataset: { build: 'kit' } }) } });
  eq(S.b, 'kit');
  ok(!/no ready device/i.test(text('#verdict')), text('#verdict'));
  ok(RH.$('#partsband').hidden === false, 'parts list shown');
});
t('EU_433 base station, ready device: no best fit', () => {
  plan('EU_433', 'base', 'ready');
  ok(/no ready device/i.test(text('#verdict')), text('#verdict'));
});
t('a sealed pocket device is no solar repeater, even with a screen required', () => {
  plan('EU_868', 'solar', 'ready', ['screen']);
  ok(/no ready device/i.test(text('#verdict')), text('#verdict'));
});
t('the table does not call a poor match a fit', () => {
  plan('UA_433', 'solar', 'ready');
  ok(!/Best fit/.test(html('#tbl')), 'no best fit row');
  ok(/Poor fit/.test(html('#tbl')), 'poor fit status');
});
t('good matches still get a best fit', () => {
  plan('EU_868', 'solar', 'ready'); eq(text('#verdict'), 'Seeed SenseCAP Solar Node'); ok(/^Best fit/.test(text('#kicker')));
  plan('EU_433', 'pocket', 'ready'); eq(text('#verdict'), 'LILYGO T-Echo');
  plan('UA_433', 'solar', 'kit'); eq(text('#verdict'), 'Heltec Mesh Node T114');
  ok(RH.$('#partsband').hidden === false);
});
t('a DIY 2.4 GHz pocket node points to Board + parts', () => {
  plan('LORA_24', 'pocket', 'diy');
  ok(/data-build="kit"/.test(html('#why')), html('#why'));
});
t('also-fits never lists a poor match', () => {
  for (const [r] of REGIONS) for (const [u] of USES) for (const [b] of BUILDS) {
    plan(r, u, b);
    for (const id of [...html('#alts').matchAll(/data-pick="([^"]+)"/g)].map(m => m[1])) ok(ranked.find(j => j.b.id === id).s >= MIN_FIT, `${r} ${u} ${b}: ${id}`);
  }
});

// ---- 2: current boards ----
t('Base station + Ready on 868/915 picks the Station G3, not the discontinued G2', () => {
  for (const r of ['EU_868', 'US']) { plan(r, 'base', 'ready'); eq(text('#verdict'), 'Station G3'); }
});
t('the Station G3 is in the list with its flasher name', () => {
  const b = BOARDS.find(b => b.name === 'Station G3'); ok(b, 'missing');
  eq([b.flash, b.bands, b.kind, b.ant, b.batt], ['Station G3', ['hf'], 'ready', 'sma', 'no']);
});
t('the Heltec Wireless Tracker V2 is in the list and ranks above the V1.1', () => {
  const b = BOARDS.find(b => b.name === 'Heltec Wireless Tracker V2'); ok(b, 'missing');
  eq([b.flash, b.bands, b.gps, b.tx], ['Heltec Wireless Tracker V2', ['hf'], 'in', 28]);
  plan('EU_868', 'tracker', 'kit'); const s = id => ranked.find(j => j.b.id === id).s; ok(s(b.id) > s('tracker'));
});

// ---- 3: solar sizing ----
t('the default bad-month sun is 1 hour', () => eq(S.sun, 1));
t('the panel also refills the battery after the sunless days', () => {
  const b = BOARDS.find(b => b.id === 't114'), keep = { ma: S.ma, sun: S.sun, days: S.days };
  Object.assign(S, { ma: 10, sun: 1, days: 3 }); const a = power(b);
  eq([a.day, a.mah], [240, 1500]);
  // 240 mAh a day plus the 720 mAh of three sunless days refilled within three days, at 3.7 V and 60%
  eq(a.w, 3);
  S.days = 6; const c = power(b);
  ok(c.w > a.w, `${a.w} W for 3 days, ${c.w} W for 6`);
  Object.assign(S, keep);
});
t('the sizing links PVGIS to look up your own sun hours', () => {
  plan('EU_868', 'solar', 'kit');
  ok(/href="https:\/\/re\.jrc\.ec\.europa\.eu\/pvg_tools\/[a-z]{2}\/"/.test(html('#sunNote')), html('#sunNote'));
});
t('a carried node with a built-in battery gets its runtime per charge, not the solar sizing', () => {
  plan('EU_433', 'tracker', 'ready'); eq(text('#verdict'), 'LILYGO T-Echo');
  ok(!/callout warn/.test(html('#powres')) && /850 mAh/.test(html('#powres')) && /3 days/.test(html('#powres')), html('#powres'));
  ok(!/panel|sun/i.test(html('#powres')), html('#powres'));
  eq([RH.$('#sunF').hidden, RH.$('#daysF').hidden, RH.$('#sunNote').hidden], [true, true, true]);
});
t('a solar node keeps the battery and panel sizing, and a built-in battery too small for it is flagged', () => {
  plan('EU_868', 'solar', 'kit'); ok(/Solar panel/.test(html('#powres')), html('#powres'));
  eq([RH.$('#sunF').hidden, RH.$('#daysF').hidden], [false, false]);
  S.pick = 'techo'; render();
  ok(text('#verdict') !== 'LILYGO T-Echo' || (/callout warn/.test(html('#powres')) && /850/.test(html('#powres'))), html('#powres'));
});
t('a built-in battery big enough is not flagged', () => {
  plan('EU_868', 'tracker', 'ready'); S.pick = 'pocketv3'; render(); eq(text('#verdict'), 'RAK WisMesh Pocket V3');
  ok(!/callout warn/.test(html('#powres')), html('#powres'));
  plan('EU_868', 'solar', 'kit'); ok(!/callout warn/.test(html('#powres')), 'no built-in battery');
});

// ---- 4: flashing ----
// Display names in the web flasher's device list (api.meshtastic.org/resource/deviceHardware, 14 Dec 2026).
const FLASHER = ['Seeed Card Tracker T1000-E', 'LILYGO T-Echo', 'RAK WisMesh Pocket V3', 'Heltec MeshPocket', 'LILYGO T-Deck', 'LILYGO T-LoRa Pager',
  'RAK WisMesh Repeater', 'Seeed SenseCAP Solar Node', 'Station G2', 'Station G3', 'Heltec V3', 'Heltec V4', 'Heltec V4 R8', 'Heltec Wireless Tracker V1.1',
  'Heltec Wireless Tracker V2', 'Heltec Mesh Node T114', 'LILYGO T-Beam Supreme', 'LILYGO T-LoRa T3-S3', 'RAK WisBlock 4631', 'Seeed Xiao NRF52840 Kit',
  'Seeed Wio Tracker L1', 'NRF52 Pro-micro DIY'];
// Other targets in the same list that the board notes name (deviceHardware, 15 Dec 2026).
const FLASHER_MORE = ['Heltec MeshPocket V2', 'LILYGO T-Echo Plus'];
t('every flasher name is the one the web flasher shows', () => {
  for (const b of BOARDS) if (!b.pio) for (const n of [].concat(b.flash)) ok(FLASHER.includes(n), `${b.id}: ${n}`);
});
const flashStep = id => T(steps(BOARDS.find(b => b.id === id), REGIONS.find(x => x[0] === 'EU_868')).find(([h]) => /Flash Meshtastic/.test(T(h)))[1]);
t('T1000-E: no reset button, hold its button for 3 s while it starts, bootloader 2.5 or later', () => {
  const s = flashStep('t1000e');
  ok(!/double-press reset/i.test(s), s);
  ok(/hold/i.test(s) && /\b3 s/.test(s) && /2\.5 or later/.test(s) && /Seeed Card Tracker T1000-E/.test(s), s);
});
t('Pro Micro: short RST to GND twice', () => { const s = flashStep('promicro'); ok(/RST/.test(s) && /GND/.test(s) && !/double-press reset/i.test(s), s); });
t('other nRF52840 boards keep the double-press', () => { for (const id of ['techo', 'meshpocket', 't114', 'rak4631', 'xiao', 'wiol1']) ok(/double-press reset/i.test(flashStep(id)), id); });
t('ESP32 boards get no bootloader text', () => ok(!/reset|bootloader/i.test(flashStep('heltecv3')), flashStep('heltecv3')));
t('T-Deck: the flash step says how to reach download mode (1200bps reset, or the trackball at power-on)', () => {
  for (const [l, re] of [['en', /1200bps reset/], ['ru', /1200bps reset/], ['uk', /1200bps reset/]]) {
    lang = l; const s = T(steps(BOARDS.find(b => b.id === 'tdeckplus'), REGIONS[0]).find(([h]) => h.en === 'Flash Meshtastic')[1]);
    ok(re.test(s) && /trackball|трекбол/.test(s) && /2–3/.test(s), l + ': ' + s);
  }
  lang = 'en';
});

// ---- 5: SX1268 build flag ----
const stepText = (id, reg) => steps(BOARDS.find(b => b.id === id), REGIONS.find(x => x[0] === reg)).map(([h, d]) => T(h) + ': ' + T(d)).join('\n');
t('ESP32-S3 + E22-400M30S: the build step adds -D TCXO_OPTIONAL', () => {
  const s = stepText('ebytes3', 'EU_433');
  ok(s.includes('PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e EBYTE_ESP32-S3 -t upload') && /#12657/.test(s), s);
  ok(!/PLATFORMIO_BUILD_FLAGS/.test(stepText('ebytes3', 'EU_868')), 'not for the 868 MHz module');
});
t('no board text sends people to the unmerged PR #12658', () => ok(!/12658/.test(JSON.stringify(BOARDS))));
t('the ESP32-S3 + E22 is no longer marked down at 433 MHz', () => {
  const sc = reg => { plan(reg, 'base', 'diy'); return ranked.find(j => j.b.id === 'ebytes3').s; };
  eq(sc('EU_433'), sc('EU_868'));
});

// ---- 6: regions new in firmware 2.8 ----
t('EU_866 and EU_N_868 are in the list, from the firmware table', () => {
  eq(REGIONS.find(r => r[0] === 'EU_866').slice(0, 6), ['EU_866', 865.6, 867.6, 2.5, 27, 'hf']);
  eq(REGIONS.find(r => r[0] === 'EU_N_868').slice(0, 6), ['EU_N_868', 869.4, 869.65, 10, 27, 'hf']);
  for (const c of ['EU_866', 'EU_N_868']) { const r = REGIONS.find(r => r[0] === c); for (const l of ['en', 'ru', 'uk']) ok(/2\.8\+/.test(r[6][l]), c + ' ' + l); }
});
t('the region and preset steps name each region\'s own default preset and firmware', () => {
  const hf = BOARDS.find(b => b.id === 'heltecv3');
  const keep = c => T(steps(hf, REGIONS.find(r => r[0] === c)).find(([h]) => /Keep the preset/.test(T(h)))[1]);
  ok(/^LiteFast\b/.test(keep('EU_866')), keep('EU_866'));
  ok(/^NarrowSlow\b/.test(keep('EU_N_868')), keep('EU_N_868'));
  ok(/^LongFast\b/.test(keep('EU_868')), keep('EU_868'));
  const set = c => T(steps(hf, REGIONS.find(r => r[0] === c)).find(([h]) => /Set the region/.test(T(h)))[1]);
  ok(/firmware 2\.8 or later/.test(set('EU_866')) && /firmware 2\.8 or later/.test(set('EU_N_868')), set('EU_866'));
  ok(!/2\.8/.test(set('EU_868')), set('EU_868'));
});
t('the region line writes 2.5% as 2,5% in Russian and Ukrainian', () => {
  const r = REGIONS.find(r => r[0] === 'EU_866');
  ok(/<b>2\.5%<\/b>/.test(UI.regionInfo.en(r)), UI.regionInfo.en(r));
  ok(/<b>2,5%<\/b>/.test(UI.regionInfo.ru(r)) && /<b>2,5%<\/b>/.test(UI.regionInfo.uk(r)), UI.regionInfo.ru(r));
});
t('a link to EU_866 opens on EU_866', () => { location.hash = '#r=EU_866&u=home&b=kit'; load(); eq(S.r, 'EU_866'); location.hash = ''; });

// ---- 7: the jump link keeps the settings ----
t('the "jump to the result" link carries the settings, not #out', () => {
  plan('UA_433', 'solar', 'kit', ['gps']); save();
  eq(RH.$('#jump').href, location.hash);
  ok(/^#r=UA_433&u=solar&b=kit&m=gps$/.test(location.hash), location.hash);
});

t('pairing: a board with an optional screen gives both PIN cases', () => {
  const b = BOARDS.find(b => b.screen === 'opt'); ok(b, 'no board with an optional screen');
  const r = REGIONS.find(r => r[0] === 'EU_433');
  const pair = steps(b, r).find(([h]) => h.en === 'Pair the app');
  ok(/123456/.test(pair[1].en) && /screen/.test(pair[1].en), pair[1].en);
  for (const l of ['ru', 'uk']) ok(/123456/.test(pair[1][l]), pair[1][l]);
});

t('a portable dev board links its case item to the cases page with the board chosen, and copies it as plain text', () => {
  plan('EU_868', 'pocket', 'kit'); S.pick = 't114'; render();
  ok(html('#parts').includes('<a href="../meshtastic-cases/#b=t114">'), html('#parts'));
  const copied = window._text();
  ok(/Case — /.test(copied) && !/<a /.test(copied), copied);
});
t('a ready-made device gets no case item', () => {
  plan('EU_868', 'pocket', 'ready'); S.pick = 'techo'; render();
  ok(!html('#parts').includes('meshtastic-cases'), html('#parts'));
});

// ---- 8: review findings, December 2026 ----
t('Station G2/G3: no claim that the firmware caps the output; set TX power below the limit by the amplifier gain', () => {
  for (const [id, db] of [['stationg3', 12], ['stationg2', 16]]) for (const r of ['EU_868', 'RU', 'US']) {
    for (const [l, cap, minus] of [['en', /firmware limits output/, `minus ${db} dB`], ['ru', /прошивка ограничит/, `минус ${db} дБ`], ['uk', /прошивка обмежить/, `мінус ${db} дБ`]]) {
      lang = l; plan(r, 'base', 'ready'); S.pick = id; render();
      eq(text('#verdict'), BOARDS.find(b => b.id === id).name);
      ok(!cap.test(html('#why')) && html('#why').includes(minus), `${id} ${r} ${l}: ${html('#why')}`);
    }
  }
  lang = 'en';
  plan('RU', 'base', 'kit'); S.pick = 'heltecv4'; render();
  ok(/firmware limits output/.test(html('#why')), 'a board whose firmware takes the gain off keeps the cap note: ' + html('#why'));
});
const wireLink = (r, u, id) => { plan(r, u, 'diy'); S.pick = id; render(); eq(text('#verdict'), BOARDS.find(b => b.id === id).name); return (html('#steps').match(/meshtastic-wiring\/#b=\w+&m=(\w+)/) || [])[1]; };
t('the wiring link opens the module the parts list suggests: the 3.3 V M22S for a carried Pro Micro node, the 1 W M30S for a fixed one', () => {
  for (const u of ['pocket', 'tracker']) { eq(wireLink('EU_868', u, 'promicro'), 'e22_900m22s'); eq(wireLink('UA_433', u, 'promicro'), 'e22_400m22s'); }
  for (const u of ['home', 'solar', 'base']) { eq(wireLink('EU_868', u, 'promicro'), 'e22_900m30s'); eq(wireLink('UA_433', u, 'promicro'), 'e22_400m30s'); }
  for (const u of ['home', 'base']) { eq(wireLink('EU_868', u, 'ebytes3'), 'e22_900m30s'); eq(wireLink('EU_433', u, 'ebytes3'), 'e22_400m30s'); }
});
t('a carried Pro Micro node at 433 MHz is offered the 22 dBm E22-400M22S, as at 868/915 MHz', () => {
  for (const l of ['en', 'ru', 'uk']) {
    lang = l; plan('UA_433', 'tracker', 'diy'); eq(text('#verdict'), 'Pro Micro nRF52840 + Ebyte E22');
    ok(/E22-400M22S/.test(html('#parts')) && /E22-400M30S/.test(html('#parts')) && /E22-400M22S/.test(html('#facts')), l + ': ' + html('#parts'));
  }
  lang = 'en';
});
t('Heltec V4 at 433 MHz is the 22 dBm low-power version: shown and scored as such, and not the base station pick', () => {
  for (const r of ['UA_433', 'EU_433']) {
    plan(r, 'base', 'kit'); ok(text('#verdict') !== 'Heltec V4', r + ': ' + text('#verdict'));
    S.pick = 'heltecv4'; render(); eq(text('#verdict'), 'Heltec V4');
    ok(!/High output power/.test(html('#why')), r + ': ' + html('#why'));
    ok(/22 dBm/.test(html('#facts')) && !/28 dBm/.test(html('#facts')) && !/\+ PA/.test(html('#facts')), r + ': ' + html('#facts'));
    ok(/<td>Heltec V4<\/td><td>Board<\/td><td>SX1262 · ESP32-S3<\/td>/.test(html('#tbl')), r + ': ' + html('#tbl'));
  }
  plan('EU_868', 'base', 'kit'); S.pick = 'heltecv4'; render();
  ok(/28 dBm/.test(html('#facts')) && /SX1262 \+ PA/.test(html('#facts')) && /High output power/.test(html('#why')), html('#facts'));
});
t('RAK4631: the screen offered works with the web flasher\'s RAK WisBlock 4631 build; the RAK14000 e-ink is flagged as needing another build', () => {
  plan('UA_433', 'solar', 'kit', ['screen']); S.pick = 'rak4631'; render(); eq(text('#verdict'), 'RAK WisBlock RAK4631 + RAK19007');
  const item = html('#parts').split('<li>').find(li => /<b>Screen<\/b>/.test(li)) || '';
  ok(/RAK1921/.test(item) && !/or RAK14000/.test(item), item);
  ok(!/RAK14000/.test(item) || (/rak4631_eink/.test(item) && /web flasher/.test(item)), item);
});
t('ESP32-S3 + E22: its EBYTE_ESP32-S3 build has no screen, so it does not pass "Screen" and gets the 123456 PIN', () => {
  for (const u of ['home', 'base']) for (const r of ['EU_433', 'EU_868']) {
    plan(r, u, 'diy', ['screen']);
    ok(ranked.find(j => j.b.id === 'ebytes3').out.some(o => o[0] === 'screen'), `${r} ${u}: ${text('#verdict')}`);
    ok(!/I2C OLED on SDA 8/.test(html('#parts')), html('#parts'));
  }
  const pair = steps(BOARDS.find(b => b.id === 'ebytes3'), REGIONS[0]).find(([h]) => h.en === 'Pair the app')[1].en;
  ok(/123456/.test(pair) && !/screen fitted/.test(pair), pair);
});
t('T3-S3: the antenna socket is SMA, so no U.FL pigtail', () => {
  plan('UA_433', 'home', 'kit'); S.pick = 't3s3'; render(); eq(text('#verdict'), 'LILYGO T3-S3');
  ok(/Connector: SMA/.test(html('#parts')) && !/U\.FL \(IPEX\) to SMA bulkhead pigtail/.test(html('#parts')), html('#parts'));
});
t('DIY E22 builds: the module has an IPEX (U.FL) socket, not SMA, so the outdoor parts list adds the pigtail', () => {
  for (const [u, id] of [['base', 'ebytes3'], ['solar', 'promicro'], ['home', 'ebytes3']]) {
    plan('UA_433', u, 'diy'); S.pick = id; render(); eq(text('#verdict'), BOARDS.find(b => b.id === id).name);
    ok(!/SMA antenna connector/.test(html('#why')), `${u}: ${html('#why')}`);
    ok(/U\.FL \(IPEX\) to SMA bulkhead pigtail/.test(html('#parts')), `${u}: ${html('#parts')}`);
  }
});
t('MeshPocket and T-Echo name the build their newer versions need', () => {
  const cav = id => BOARDS.find(b => b.id === id).cav.map(c => c.en).join(' ');
  ok(/"Heltec MeshPocket V2"/.test(cav('meshpocket')), cav('meshpocket'));
  ok(/"LILYGO T-Echo Plus"/.test(cav('techo')), cav('techo'));
  for (const n of ['Heltec MeshPocket V2', 'LILYGO T-Echo Plus']) ok(FLASHER_MORE.includes(n), n);
});
const stepOf = (re) => (steps(top0(), region()).find(([h]) => re.test(T(h))) || [, ''])[1];
const top0 = () => BOARDS.find(b => b.name === text('#verdict'));
t('joining the national network: the QR code brings the network\'s keys; slot 1 set by hand gives only the public default channel', () => {
  for (const r of ['EU_433', 'UA_433']) for (const [l, right, wrong] of [
    ['en', /only puts the node on 433\.125 MHz with the public default channel/, /or keep LongFast and set Frequency slot/],
    ['ru', /на 433,125 МГц только с публичным каналом по умолчанию/, /или оставьте LongFast/],
    ['uk', /на 433,125 МГц лише з публічним каналом за замовчуванням/, /або залиште LongFast/]]) {
    lang = l; plan(r, 'pocket', 'ready');
    ok(right.test(html('#steps')) && !wrong.test(html('#steps')) && /meshtastic\.kyiv\.ua\/join/.test(html('#steps')), `${r} ${l}: ${html('#steps')}`);
  }
  lang = 'en';
});
t('the channel step: nodes hear by frequency and preset, read by channel name and key; in Ukraine at 433 MHz keep the QR code\'s channels', () => {
  for (const [l, wrong, right] of [['en', /same region, preset and channel/, /same frequency and preset/], ['ru', /тем же регионом, пресетом и каналом/, /на той же частоте/], ['uk', /тим самим регіоном, пресетом і каналом/, /на тій самій частоті/]]) {
    lang = l;
    for (const r of ['EU_433', 'UA_433', 'EU_868']) { plan(r, 'pocket', 'ready'); ok(!wrong.test(html('#steps')) && right.test(html('#steps')), `${r} ${l}: ${html('#steps')}`); }
  }
  lang = 'en';
  for (const r of ['EU_433', 'UA_433']) { plan(r, 'pocket', 'ready'); const k = T(stepOf(/Keep the preset/)); ok(/^LongFast and the channels the QR code set/.test(k) && !/default channel/.test(k), k); }
  plan('EU_868', 'pocket', 'ready'); ok(/^LongFast and the default channel/.test(T(stepOf(/Keep the preset/))), T(stepOf(/Keep the preset/)));
});
t('the Wi-Fi step sends people to the hosted web client (2.7 serves none on the node) and names the settings section as each app does', () => {
  for (const [l, menu, wrong] of [['en', 'Network settings', /настройках Network/], ['ru', 'настройках «Сеть»', /настройках Network/], ['uk', 'налаштуваннях «Мережа»', /налаштуваннях Network/]]) {
    lang = l; plan('EU_433', 'home', 'kit');
    const w = T(stepOf(/^Wi-Fi/));
    ok(w.includes('client.meshtastic.org') && !/open http:\/\/meshtastic\.local|на http:\/\/meshtastic\.local/.test(w) && w.includes(menu) && !wrong.test(w), l + ': ' + w);
  }
  lang = 'en';
});
const clickPick = id => fire('click', '#alts', { target: { closest: () => ({ dataset: { pick: id } }) } });
t('a "Use this" pick is kept in the link, so the copied plan\'s link reopens it', () => {
  plan('EU_868', 'pocket', 'ready'); eq(text('#verdict'), 'Seeed SenseCAP T1000-E');
  clickPick('pocketv3'); eq(text('#verdict'), 'RAK WisMesh Pocket V3');
  ok(/&p=pocketv3$/.test(location.hash), location.hash);
  const h = location.hash; S.pick = null; location.hash = h; load(); render();
  eq(text('#verdict'), 'RAK WisMesh Pocket V3'); ok(/^Your pick/.test(text('#kicker')), text('#kicker'));
  clickPick('t1000e'); eq(text('#verdict'), 'Seeed SenseCAP T1000-E'); ok(!/p=/.test(location.hash), location.hash);
  location.hash = '#r=EU_868&u=pocket&b=ready&p=nope'; load(); render(); eq(text('#verdict'), 'Seeed SenseCAP T1000-E');
  location.hash = '';
});
t('after "Use this" the table and the jump link call the pick "Your pick" and the planner\'s own best fit "Best fit"', () => {
  plan('EU_868', 'pocket', 'ready'); clickPick('pocketv3');
  const row = n => html('#tbl').split('<tr').find(r => r.includes(`<td>${n}</td>`)) || '';
  ok(/Your pick/.test(row('RAK WisMesh Pocket V3')) && !/Best fit/.test(row('RAK WisMesh Pocket V3')), row('RAK WisMesh Pocket V3'));
  ok(/Best fit/.test(row('Seeed SenseCAP T1000-E')), row('Seeed SenseCAP T1000-E'));
  ok(/^Your pick: RAK WisMesh Pocket V3/.test(text('#jumpT')), text('#jumpT'));
  plan('EU_868', 'pocket', 'ready'); ok(/^Best fit: Seeed SenseCAP T1000-E/.test(text('#jumpT')), text('#jumpT'));
});
t('"Use this" jumps to the result without animation when reduced motion is asked for', () => {
  let got = null; RH.$('#out').scrollIntoView = o => { got = o; };
  const keep = matchMedia;
  matchMedia = () => ({ matches: true }); plan('EU_868', 'pocket', 'ready'); clickPick('pocketv3'); eq(got && got.behavior, 'auto');
  matchMedia = () => ({ matches: false }); clickPick('t1000e'); eq(got && got.behavior, 'smooth');
  matchMedia = keep;
});
t('choices that no board meets together in any build type or band: the page names the clash and does not blame the build type', () => {
  plan('EU_433', 'home', 'kit', ['wifi', 'lp']); eq(text('#verdict'), T(UI.none));
  const w = html('#why');
  ok(/“Long battery life”/.test(w) && /“Wi-Fi \(MQTT, web\)”/.test(w) && /ESP32/.test(w) && /nRF52840/.test(w), w);
  ok(!/Try another build type/.test(w) && !/No 433 MHz version/.test(w), w);
  plan('EU_868', 'standalone', 'ready', ['lp']);
  ok(/“Messenger without a phone”/.test(html('#why')) && /“Long battery life”/.test(html('#why')) && /pick another use/.test(html('#why')) && !/Try another build type/.test(html('#why')), html('#why'));
  for (const [l, q] of [['ru', /«Долго без зарядки»/], ['uk', /«Довго без заряджання»/]]) { lang = l; plan('EU_433', 'home', 'kit', ['wifi', 'lp']); ok(q.test(html('#why')), l + ': ' + html('#why')); }
  lang = 'en';
  plan('CN', 'pocket', 'ready'); eq(text('#verdict'), T(UI.none));
  ok(/What ruled boards out/.test(html('#why')) && /Try another build type/.test(html('#why')), 'a clash another build type or band solves keeps the counts: ' + html('#why'));
});

t('the copied plan starts with a header in the page language, with decimal commas in Russian and Ukrainian', () => {
  for (const [l, head] of [['en', 'Meshtastic node plan · UA_433 (433–434.7 MHz) · Pocket node'], ['ru', 'План узла Meshtastic · UA_433 (433–434,7 МГц) · Карманный узел'], ['uk', 'План вузла Meshtastic · UA_433 (433–434,7 МГц) · Кишеньковий вузол']]) {
    lang = l; plan('UA_433', 'pocket', 'ready'); eq(window._text().split('\n')[0], head);
  }
  lang = 'en';
});
t('the use and build groups: one Tab stop on the checked option, arrow keys move and select, each group named by its question', () => {
  plan('EU_433', 'pocket', 'ready'); build();
  for (const [el, key] of [['#use', 'u'], ['#build', 'b']]) {
    const h = html(el);
    eq((h.match(/tabindex="0"/g) || []).length, 1);
    ok(new RegExp(`id="${key}-${S[key]}"[^>]*tabindex="0"`).test(h), h);
  }
  const opts = USES.map(([v]) => ({ dataset: { v }, attrs: {}, setAttribute(k, x) { this.attrs[k] = x; } }));
  RH.$('#use').querySelectorAll = () => opts;
  let focused = null; for (const [v] of USES) RH.$('#u-' + v).focus = () => { focused = v; };
  const key = k => fire('keydown', '#use', { key: k, preventDefault() {} });
  key('ArrowRight'); eq([S.u, focused], ['standalone', 'standalone']);
  eq(opts.map(o => [o.attrs['aria-checked'], o.tabIndex]), USES.map(([v]) => [String(v === 'standalone'), v === 'standalone' ? 0 : -1]));
  key('ArrowLeft'); key('ArrowUp'); eq(S.u, 'base');
  key('ArrowDown'); eq(S.u, 'pocket');
  key('Enter'); eq(S.u, 'pocket');
  const body = readFile('pages/meshtastic-node-planner/body.html');
  for (const [id, q] of [['use', 'q2'], ['build', 'q3']]) ok(new RegExp(`id="${id}" role="radiogroup" aria-labelledby="${q}t"`).test(body) && new RegExp(`id="${q}t" data-i="${q}"`).test(body), id);
});
// Every text the planner can show in one language: board data, UI strings, and the result for every region, use and build.
function allText(l) {
  const out = [], walk = v => { if (typeof v === 'function') return; if (v && typeof v === 'object') { if (typeof v[l] === 'string') out.push(v[l]); else for (const k in v) walk(v[k]); } };
  walk(BOARDS); walk(UI);
  lang = l;
  for (const [r] of REGIONS) for (const [u] of USES) for (const [b] of BUILDS) { plan(r, u, b); out.push(html('#parts'), html('#steps'), html('#why'), html('#powres'), html('#tbl')); }
  lang = 'en';
  return out.join('\n');
}
t('the board table speaks Ukrainian and Russian: header, chip descriptions and the 2.4 GHz band', () => {
  for (const [l, head, g24, g2, g3] of [['uk', 'Радіо · процесор', '2,4 ГГц', 'SX1262 + підсилювач 35 дБм', 'SX1262 + PA і LNA'], ['ru', 'Радио · процессор', '2,4 ГГц', 'SX1262 + усилитель 35 дБм', 'SX1262 + PA и LNA']]) {
    lang = l; plan('EU_868', 'base', 'ready'); const tb = html('#tbl');
    ok(tb.includes(`<th>${head}</th>`) && !/CPU/.test(tb), l + ': header');
    ok(tb.includes(g2 + ' · ESP32-S3') && tb.includes(g3 + ' · ESP32-S3') && !/dBm PA|PA and LNA/.test(tb), l + ': ' + tb);
    ok(/<td>433, 868\/915, 2,4 ГГц<\/td>/.test(tb), l + ': bands');
  }
  lang = 'en'; plan('EU_868', 'base', 'ready'); ok(/SX1262 \+ 35 dBm PA/.test(html('#tbl')) && /<td>433, 868\/915, 2\.4 GHz<\/td>/.test(html('#tbl')), html('#tbl'));
});
t('Ukrainian: no Russianism "носимий", and "вебфлешер" as one word', () => {
  const uk = allText('uk');
  ok(!/носим/i.test(uk), (uk.match(/.{40}носим.{20}/i) || [])[0]);
  ok(!/веб-флешер/i.test(uk), (uk.match(/.{40}веб-флешер.{20}/i) || [])[0]);
});
t('Russian: battery cells are "аккумуляторы", not "ячейки"', () => {
  const ru = allText('ru');
  ok(!/ячейк/i.test(ru), (ru.match(/.{40}ячейк.{20}/i) || [])[0]);
});
t('one 18650 cell is singular and not "in parallel"', () => {
  ok(!/cells|parallel/.test(UI.pow.cells.en(1)) && /cell/.test(UI.pow.cells.en(1)), UI.pow.cells.en(1));
  ok(/cells of 3000 mAh in parallel/.test(UI.pow.cells.en(2)), UI.pow.cells.en(2));
  ok(!/параллельно/.test(UI.pow.cells.ru(1)) && /параллельно/.test(UI.pow.cells.ru(2)), UI.pow.cells.ru(1));
  ok(!/паралельно/.test(UI.pow.cells.uk(1)) && /паралельно/.test(UI.pow.cells.uk(2)), UI.pow.cells.uk(1));
  plan('EU_868', 'solar', 'diy'); eq(power(BOARDS.find(b => b.id === 'promicro')).cells, 1);
  ok(!/cells of 3000 mAh in parallel/.test(html('#parts')) && !/protected cells/.test(html('#parts')) && /1 × 18650 cell of 3000 mAh, protected/.test(html('#parts')), html('#parts'));
});


t('after Use this, the keyboard focus moves to the plan instead of falling to the page top', () => {
  plan('EU_868', 'pocket', 'ready');
  let to = null; RH.$('#out').focus = o => { to = o || {}; };
  const id = [...html('#alts').matchAll(/data-pick="([^"]+)"/g)].map(m => m[1])[0];
  clickPick(id);
  ok(to && to.preventScroll === true, 'focus on #out');
  ok(/id="out"[^>]*tabindex="-1"|tabindex="-1"[^>]*id="out"/.test(readFile('pages/meshtastic-node-planner/body.html')), '#out can take focus');
});


t('Station G2/G3: the amplifier note counts from the region: what 0 puts out, the setting to use, or that the limit cannot be kept', () => {
  const why = (r, id, l = 'en') => { lang = l; plan(r, 'base', 'ready'); S.pick = id; render(); const w = html('#why'); lang = 'en'; return w; };
  // 0 means the region's limit, capped at the radio's 19 dBm (SX126X_MAX_POWER 19 in both variants), then the amplifier adds its gain.
  ok(/about 35 dBm here/.test(why('EU_868', 'stationg2')) && /Set TX power to 11 dBm/.test(why('EU_868', 'stationg2')), why('EU_868', 'stationg2'));
  ok(/about 35 dBm here/.test(why('RU', 'stationg2')) && /Set TX power to 4 dBm/.test(why('RU', 'stationg2')), why('RU', 'stationg2'));
  ok(/about 29 dBm here/.test(why('JP', 'stationg2')) && /cannot keep to that limit/.test(why('JP', 'stationg2')) && !/Set TX power to -/.test(why('JP', 'stationg2')), why('JP', 'stationg2'));
  ok(/about 30 dBm here/.test(why('PH_868', 'stationg2')) && /1 dBm, it puts out about 17 dBm/.test(why('PH_868', 'stationg2')), why('PH_868', 'stationg2'));
  ok(/about 25 dBm here/.test(why('JP', 'stationg3')) && /Set TX power to 1 dBm/.test(why('JP', 'stationg3')), why('JP', 'stationg3'));
  ok(/около 29 дБм/.test(why('JP', 'stationg2', 'ru')) && /не укладывается/.test(why('JP', 'stationg2', 'ru')), why('JP', 'stationg2', 'ru'));
  ok(/близько 26 дБм/.test(why('PH_868', 'stationg3', 'uk')) && /Ставте потужність 2 дБм/.test(why('PH_868', 'stationg3', 'uk')), why('PH_868', 'stationg3', 'uk'));
});


t('the plan is announced as one short status line, not the whole panel, so focusing it after Use this is not read twice', () => {
  const body = readFile('pages/meshtastic-node-planner/body.html');
  ok(!/id="out"[^>]*aria-live|aria-live[^>]*id="out"/.test(body) && /class="visually-hidden" role="status" id="planLive"/.test(body), 'status line');
  plan('EU_868', 'pocket', 'ready');
  ok(text('#planLive').includes(text('#verdict')) && text('#planLive').includes('EU_868'), text('#planLive'));
  clickPick('pocketv3');
  ok(/RAK WisMesh Pocket V3/.test(text('#planLive')), text('#planLive'));
});


t('a link opened on the page that is already open (the address changes, no reload) shows its plan', () => {
  plan('EU_433', 'pocket', 'ready');
  location.hash = '#r=EU_866&u=home&b=kit'; fire('hashchange');
  eq(S.r, 'EU_866'); eq(S.u, 'home'); eq(S.b, 'kit');
  ok(/EU_866/.test(text('#kicker')), text('#kicker'));
  location.hash = ''; plan('EU_433', 'pocket', 'ready');
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
