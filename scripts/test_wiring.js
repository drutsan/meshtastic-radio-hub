// Headless tests for the wiring page logic. Run: sh scripts/test_wiring.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const find = (ws, sig) => ws.find(w => w.sig === sig);

// ---- Task 2: data ----
t('every build has extracted pins or a Pi config', () => { for (const [id, b] of Object.entries(BUILDS)) ok(b.pi ? PICONF[b.pi] : PINS[b.env], id); });
t('every build module exists', () => { for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) ok(MODULES[m], id + ' ' + m); });
t('every build board exists', () => { for (const [id, b] of Object.entries(BUILDS)) ok(MCUS[b.mcu], id + ' ' + b.mcu); });
t('Pro Micro label of 45 is P1.13', () => eq(MCUS.promicro.label(45), 'P1.13'));
t('ESP32-S3 label of 5 is GPIO 5', () => eq(MCUS.esp32s3.label(5), 'GPIO 5'));
t('XIAO nRF52840 label of 4 is D4', () => eq(MCUS.xiao_nrf.label(4), 'D4'));
t('XIAO RP2040 label of GPIO 6 is D4', () => eq(MCUS.xiao_rp2040.label(6), 'D4'));
t('XIAO RP2350 label of GPIO 5 is D3', () => eq(MCUS.xiao_rp2350.label(5), 'D3'));
t('Pico label of GP3 names physical pin 5', () => eq(T(MCUS.pico.label(3)), 'GP3 · pin 5'));
t('Raspberry Pi BCM 21 is header pin 40', () => eq(PI_HEADER[21], 40));
t('Raspberry Pi label of BCM 8', () => eq(T(MCUS.rpi.label(8)), 'GPIO 8 · pin 24'));
t('every build firmware enables each listed module chip', () => {
  const flag = { SX1262: 'USE_SX1262', SX1268: 'USE_SX1268', LLCC68: 'USE_LLCC68', SX1276: 'USE_RF95', SX1278: 'USE_RF95', LR1121: 'USE_LR1121' };
  for (const [id, b] of Object.entries(BUILDS)) if (!b.pi) for (const m of b.modules) ok(PINS[b.env][flag[MODULES[m].chip]], id + ' ' + m);
});
t('E22-900M30S pad numbers', () => eq([MODULES.e22_900m30s.pads.NSS, MODULES.e22_900m30s.pads.RXEN], [19, 6]));

if (typeof wires === 'function') {
  // ---- Task 3: wires and checks ----
  t('Pro Micro + E22-900M30S radio wires', () => {
    const ws = wires('promicro', 'e22_900m30s', new Set());
    eq(['NSS', 'SCK', 'MOSI', 'MISO', 'NRST', 'BUSY', 'DIO1', 'RXEN'].map(s => T(find(ws, s).from)), ['P1.13', 'P1.11', 'P1.15', 'P0.02', 'P0.09', 'P0.29', 'P0.10', 'P0.17']);
  });
  t('Pro Micro + E22 links TXEN to DIO2 on the module', () => {
    const j = wires('promicro', 'e22_900m30s', new Set()).filter(w => w.kind === 'jumper');
    eq(j.map(w => [w.from, w.to]), [['TXEN', 'DIO2']]);
  });
  t('Pro Micro + E22 feeds VCC from the battery and shares ground', () => {
    const ws = wires('promicro', 'e22_900m30s', new Set());
    eq([find(ws, 'VCC').kind, find(ws, 'GND').kind], ['power', 'gnd']);
    eq(find(ws, 'VCC').src, 'batt');
  });
  t('Pro Micro + RA-01SH has no jumper and RXEN is optional', () => {
    const ws = wires('promicro', 'ra01sh', new Set());
    eq(ws.filter(w => w.kind === 'jumper').length, 0);
    eq(find(ws, 'RXEN').optional, true);
  });
  t('T-Energy-S3 E22 wires TXEN to GPIO 10 and has no DIO2 jumper', () => {
    const ws = wires('tenergy', 'e22_400m30s', new Set());
    eq(find(ws, 'TXEN').from, 'GPIO 10');
    eq(ws.filter(w => w.kind === 'jumper').length, 0);
  });
  t('SX1268 module gets the TCXO note and the TCXO_OPTIONAL build flag', () => {
    ok(checks('tenergy', 'e22_400m30s').some(c => /meshtastic\/firmware#12657/.test(c.text.en) && /-D TCXO_OPTIONAL/.test(c.text.en)));
  });
  t('E22-900M33S warns about 8 dBm', () => ok(checks('promicro', 'e22_900m33s').some(c => /8 dBm/.test(c.text.en))));
  t('Pico + E22 is flagged: RXEN not driven', () => ok(checks('pico', 'e22_900m30s').some(c => c.level === 'bad')));
  t('GPS extra adds its wires', () => {
    const ws = wires('promicro', 'e22_900m30s', new Set(['gps']));
    ok(ws.some(w => w.kind === 'bus' && w.from === 'P0.22'));
  });
  t('every build and module pair wires every required radio signal', () => {
    for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) {
      const ws = wires(id, m, new Set(availableExtras(id)));
      for (const w of ws) if (!w.optional && w.kind !== 'jumper') ok(w.from, id + ' ' + m + ' ' + w.sig);
    }
  });
  t('WIZnet build wires E22P EN to GP3 and bridges T/R CTRL to DIO2', () => {
    const ws = wires('w5500_pico2', 'e22p_868m30s', new Set());
    eq(T(find(ws, 'EN').from), 'GP3 · pin 5');
    eq(ws.filter(w => w.kind === 'jumper').map(w => [w.from, w.to]), [['T/R CTRL', 'DIO2']]);
  });
  t('XIAO M33S build already caps the chip power', () => {
    const cs = checks('xiao_e22_33s', 'e22_900m33s').filter(c => /8 dBm/.test(c.text.en));
    eq(cs.map(c => c.level), ['info']);
  });
  t('SX1268 on a build without TCXO_OPTIONAL is flagged bad', () => {
    ok(checks('tenergy', 'e22_400m30s').some(c => c.level === 'bad' && /12657/.test(c.text.en)));
  });
  t('SX1268 on a TCXO_OPTIONAL build is not flagged by the TCXO bug', () => {
    for (const b of ['promicro', 'diy_v1_1', 'lilka']) ok(!checks(b, 'e22_400m30s').some(c => /12657/.test(c.text.en)), b);
  });
  t('SX1268 on a build without TCXO_OPTIONAL: the build command adds -D TCXO_OPTIONAL', () => {
    ok(/PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e t-energy-s3_e22 -t upload/.test(T(firmwareLine('tenergy', 'e22_400m30s'))), 'T-Energy');
    ok(/PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e EBYTE_ESP32-S3 -t upload/.test(T(firmwareLine('ebyte_s3', 'e22_400m22s'))), 'EBYTE');
    ok(!/PLATFORMIO_BUILD_FLAGS/.test(T(firmwareLine('tenergy', 'e22_900m30s'))), 'not for the SX1262 module');
    ok(/Web flasher/.test(T(firmwareLine('promicro', 'e22_400m30s'))), 'TCXO_OPTIONAL build stays on the web flasher');
  });
  t('no check sends people to the unmerged PR #12658', () => {
    for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) ok(!checks(id, m).some(c => /12658/.test(c.text.en + c.text.ru + c.text.uk)), id + ' ' + m);
  });
  t('ESP32-S3 GPIO 48 warning shows for the T-Energy build', () => ok(checks('tenergy', 'e22_900m30s').some(c => /GPIO 48/.test(c.text.en))));
  t('DIY V1 + E22 warns about RXEN and points to V1.1', () => ok(checks('diy_v1', 'e22_900m30s').some(c => c.level !== 'info' && /V1\.1/.test(c.text.en))));
  t('Raspberry Pi + E22-400 says to set Module: sx1268', () => ok(checks('pi_meshadv', 'e22_400m30s').some(c => /Module: sx1268/.test(c.text.en))));
  t('hi-power module on ESP32 takes 5 V', () => eq(find(wires('diy_v1_1', 'e22_900m30s', new Set()), 'VCC').src, 'v5'));
  t('22 dBm module takes 3.3 V', () => eq(find(wires('promicro', 'ra01sh', new Set()), 'VCC').src, 'v3'));
  t('RFM95 on the Pro Micro uses DIO0 on P0.29', () => eq(find(wires('promicro', 'rfm95', new Set()), 'DIO0').from, 'P0.29'));
  t('Raspberry Pi + MeshAdv wiring', () => {
    const ws = wires('pi_meshadv', 'e22_900m30s', new Set());
    eq(['NSS', 'DIO1', 'BUSY', 'NRST', 'TXEN', 'RXEN', 'SCK'].map(s => T(find(ws, s).from)),
       ['GPIO 21 · pin 40', 'GPIO 16 · pin 36', 'GPIO 20 · pin 38', 'GPIO 18 · pin 12', 'GPIO 13 · pin 33', 'GPIO 12 · pin 32', 'GPIO 11 · pin 23']);
  });
}
if (typeof parseHash === 'function') {
  // ---- Task 4: state ----
  t('unknown build and module fall back to defaults', () => {
    const s = parseHash('#b=nope&m=nope&x=gps,zzz');
    eq([s.b, s.m, [...s.x]], [DEFAULT_BUILD, BUILDS[DEFAULT_BUILD].modules[0], ['gps']]);
  });
  t('a module the build does not list falls back to its first module', () => {
    const s = parseHash('#b=pico&m=rfm95');
    eq([s.b, s.m], ['pico', 'ws_pico_hat']);
  });
  t('an empty or garbled hash gives the default build', () => {
    eq(parseHash('').b, DEFAULT_BUILD);
    eq(parseHash('#%E0%A4%A').b, DEFAULT_BUILD);
  });
  t('a valid hash round-trips', () => {
    const h = toHash({ b: 'tenergy', m: 'e22_400m30s', x: new Set(['gps']) });
    const s = parseHash(h);
    eq([s.b, s.m, [...s.x]], ['tenergy', 'e22_400m30s', ['gps']]);
  });
  t('plain-text wire list names every wire', () => {
    const txt = wireText('promicro', 'e22_900m30s', new Set());
    ok(/P1\.13/.test(txt) && /TXEN/.test(txt) && /DIO2/.test(txt), txt);
  });
}

t('Lilka has no 5 V on its header: a 1 W module takes 3V3 with a warning', () => {
  const vcc = find(wires('lilka', 'e22_400m30s', new Set()), 'VCC');
  eq([vcc.src, T(vcc.from)], ['v3', '3V3 · pin 2 or 11']);
  ok(checks('lilka', 'e22_400m30s').some(c => c.level === 'warn' && /no 5 V/.test(c.text.en)), 'warning');
});
t('M33S on a build without the 8 dBm cap: a "will not work" check and a build flag', () => {
  for (const id of ['promicro', 'ebyte_s3', 'tenergy', 'lilka', 'diy_v1', 'diy_v1_1'])
    ok(checks(id, 'e22_900m33s').some(c => c.level === 'bad' && /EBYTE_E22_900M33S/.test(c.text.en)), id);
  ok(/PLATFORMIO_BUILD_FLAGS="-D EBYTE_E22_900M33S" pio run -e EBYTE_ESP32-S3 -t upload/.test(T(firmwareLine('ebyte_s3', 'e22_900m33s'))), 'command');
  ok(!/PLATFORMIO_BUILD_FLAGS/.test(T(firmwareLine('ebyte_s3', 'e22_900m30s'))), 'not for the M30S');
  ok(!checks('xiao_e22_33s', 'e22_900m33s').some(c => c.level === 'bad'), 'capped build');
});
t('modules that switch to transmit with DIO2 are listed only on builds that drive DIO2', () => {
  const bad = [];
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) {
    const mod = MODULES[m];
    if (mod.fam === 'sx126x' && mod.sw === 'int' && !buildPins(b).SX126X_DIO2_AS_RF_SWITCH) bad.push(`${id} ${m}`);
  }
  eq(bad, []);
});
t('Raspberry Pi: meshtasticd restarts after the config edit, not before', () => {
  const st = piSteps('pi_meshadv', 'e22_900m33s');
  ok(st.edited && !/restart/.test(st.copy) && /SX126X_MAX_POWER: 8/.test(st.lora), 'edit before restart');
  eq(st.restart, 'sudo systemctl restart meshtasticd');
  ok(/restart meshtasticd$/.test(piSteps('pi_meshadv', 'e22_900m30s').copy), 'no edit: restart right after the copy');
});
// ---- board picture ----
{
  const combos = [];
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) if (MODULES[m].sw !== 'hat') {
    combos.push([id, m, new Set()]);
    const av = availableExtras(id); if (av.length) combos.push([id, m, new Set(av)]);
  }
  const drawn = ws => ws.filter(w => w.kind !== 'jumper' && !(w.optional && w.to === '—'));
  t('every board in a build has a picture, or is listed as not drawn', () => {
    for (const b of Object.values(BUILDS)) ok(ART_BOARDS[b.mcu] || NO_ART.has(b.mcu), b.mcu);
  });
  t('every module in a build has a picture', () => {
    for (const b of Object.values(BUILDS)) for (const m of b.modules) ok(MODULES[m].sw === 'hat' || ART_MODULES[MOD_ART[m]], m);
  });
  t('every wire starts on a pin of the board picture', () => {
    for (const [id, m, x] of combos) {
      const art = ART_BOARDS[BUILDS[id].mcu]; if (!art) continue;
      for (const w of drawn(wires(id, m, x))) ok(startPins(art, w).length, `${id} ${m} ${w.sig} (${w.pin ?? w.src ?? w.kind})`);
    }
  });
  t('every wire ends on a pad of the module or part picture', () => {
    for (const [id, m, x] of combos) for (const w of drawn(wires(id, m, x))) ok(endPad(m, w), `${id} ${m} ${w.sig} -> ${w.to}`);
  });
  t('pictures route every wire without two wires lying on top of each other', () => {
    for (const [id, m, x] of combos) {
      if (!ART_BOARDS[BUILDS[id].mcu]) continue;
      const L = pictureLayout(id, m, x);
      ok(L, `${id} ${m}: no layout`);
      eq([`${id} ${m} ${[...x]}`, L.overlaps], [`${id} ${m} ${[...x]}`, 0]);
      eq(L.routes.length, drawn(wires(id, m, x)).length);
    }
  });
  t('no wire runs straight through a pin it does not belong to', () => {
    const bad = combos.filter(([id]) => ART_BOARDS[BUILDS[id].mcu]).map(([id, m, x]) => [id, m, [...x].join('+'), pictureLayout(id, m, x).hits]).filter(r => r[3]);
    eq(bad, []);
  });
  t('ESP32-S3 + E22: NSS starts at GPIO 5 and ends on pad 19', () => {
    const L = pictureLayout('tenergy', 'e22_400m30s', new Set());
    const r = L.routes.find(r => r.w.sig === 'NSS');
    eq([r.start.key, r.end.num], [5, 19]);
  });
  t('E22: power goes to pad 10, bridged to pad 9, ground to pad 11', () => {
    const L = pictureLayout('promicro', 'e22_900m30s', new Set());
    eq([L.routes.find(r => r.w.kind === 'power').end.num, L.routes.find(r => r.w.kind === 'gnd').end.num, L.bridges], [10, 11, [[9, 10]]]);
  });
  t('E22 with DIO2 switching: the picture links pads 7 and 8', () => eq(pictureLayout('promicro', 'e22_900m30s', new Set()).jumpers, [[7, 8]]));
  t('E22P: the EN wire ends on pad 6', () => eq(pictureLayout('w5500_pico2', 'e22p_868m30s', new Set()).routes.find(r => r.w.sig === 'EN').end.num, 6));
  t('E80: IRQ goes to DIO9 on pad 22', () => eq(pictureLayout('promicro', 'e80', new Set()).routes.find(r => r.w.sig === 'DIO9').end.num, 22));
  t('Raspberry Pi: NSS starts at header pin 40 (GPIO 21)', () => eq(pictureLayout('pi_meshadv', 'e22_900m30s', new Set()).routes.find(r => r.w.sig === 'NSS').start.key, 40));
  t('Pico: GP3 is physical pin 5 on the picture', () => {
    const art = ART_BOARDS.pico, p = boardPins(art).find(p => p.key === 3);
    eq(art.num(p), 5);
  });
  t('the HAT has no picture', () => eq(pictureLayout('pico', 'ws_pico_hat', new Set()), null));
  t('picture SVG renders for every combination', () => {
    for (const [id, m, x] of combos) { const s = pictureSVG(id, m, x); ok(s === null || /^<svg /.test(s), id + ' ' + m); }
  });
}

// ---- review fixes ----
t('Core1262-HF switches the other way round: RXEN links to DIO2, the board RXEN signal goes to its TXEN pad', () => {
  for (const id of ['promicro', 'ebyte_s3', 'lilka']) {
    const ws = wires(id, 'core1262', new Set());
    eq([id, ws.filter(w => w.kind === 'jumper').map(w => [w.from, w.to])], [id, [['RXEN', 'DIO2']]]);
    eq([id, find(ws, 'RXEN').to], [id, 'TXEN']);
    ok(!ws.some(w => w.kind !== 'jumper' && w.to === 'RXEN'), id + ': nothing wired to the RXEN pad');
    const L = pictureLayout(id, 'core1262', new Set());
    eq([id, L.jumpers, L.routes.find(r => r.w.sig === 'RXEN').end.num], [id, [[3, 5]], 4]);
  }
  ok(/TXEN/.test(T(find(wires('promicro', 'core1262', new Set()), 'RXEN').why)), 'the why says it goes to TXEN');
  eq(wires('promicro', 'e22_900m30s', new Set()).filter(w => w.kind === 'jumper').map(w => [w.from, w.to]), [['TXEN', 'DIO2']]);
});
const allText = cs => cs.map(c => c.text.en + ' ' + c.text.ru + ' ' + c.text.uk).join(' ');
t('T-Energy build: needs 16 MB flash and octal PSRAM, other DevKits go to the EBYTE build', () => {
  const cs = checks('tenergy', 'e22_900m30s'), txt = allText(cs);
  ok(!/\bany ESP32-S3 DevKit|любая ESP32-S3|будь-яка ESP32-S3/.test(txt), txt);
  const n = cs.find(c => /16 MB/.test(c.text.en));
  ok(n && n.level !== 'info' && /PSRAM/.test(n.text.en) && /N16R8/.test(n.text.en) && /EBYTE/.test(n.text.en), 'note: ' + txt);
  ok(/16 МБ/.test(n.text.ru) && /16 МБ/.test(n.text.uk), 'ru/uk units');
});
t('E220 (LLCC68): warns that LongFast and the other SF limits fail, and drops the gone VeryLongSlow', () => {
  for (const id of ['promicro', 'diy_v1', 'diy_v1_1']) {
    const cs = checks(id, 'e220_900m22s'), c = cs.find(c => /LLCC68/.test(c.text.en));
    ok(c && c.level === 'warn', id + ': ' + JSON.stringify(c));
    for (const p of ['LongFast', 'LongModerate', 'LongSlow', 'LiteSlow', 'SF9', 'SF10', 'SF11', 'Critical Error #3', 'MediumSlow', 'LongTurbo'])
      ok(c.text.en.includes(p) && c.text.ru.includes(p) && c.text.uk.includes(p), id + ' ' + p);
    ok(!/VeryLongSlow/.test(allText(cs)), 'VeryLongSlow');
  }
});
t('OLED is not offered on builds whose firmware has HAS_SCREEN 0', () => {
  ok(!availableExtras('ebyte_s3').includes('oled'), 'ebyte_s3');
  ok(!availableExtras('tenergy').includes('oled'), 'tenergy');
  ok(availableExtras('promicro').includes('oled') && availableExtras('diy_v1').includes('oled'), 'others keep it');
  eq([...parseHash('#b=ebyte_s3&m=e22_900m30s&x=oled,gps').x], ['gps']);
});
t('ESP32-S3: GPIO 38 (the RGB LED of DevKitC-1 v1.1) gets a warning on the EBYTE build', () => {
  const cs = checks('ebyte_s3', 'e22_900m30s'), c = cs.find(c => /GPIO 38/.test(c.text.en));
  ok(c && c.level === 'warn' && /v1\.1/.test(c.text.en) && /RGB/.test(c.text.en), allText(cs));
  ok(checks('tenergy', 'e22_900m30s').some(c => /GPIO 48/.test(c.text.en)), 'GPIO 48 warning stays');
});

t('builds the web flasher does not list get the PlatformIO line, not a web-flasher line', () => {
  for (const [id, m] of [['pico2', 'ws_pico_hat'], ['pico2w', 'ws_pico_hat'], ['xiao_rp2040', 'wio_sx1262'], ['xiao_rp2350', 'wio_sx1262']])
    ok(/^Build with PlatformIO: pio run -e /.test(T(firmwareLine(id, m))), id + ': ' + T(firmwareLine(id, m)));
  for (const id of ['promicro', 'pico', 'picow', 'diy_v1']) ok(/^Web flasher: /.test(T(firmwareLine(id, BUILDS[id].modules[0]))), id);
  for (const e of Object.values(ENVS)) ok(!e.flasher || e.display, JSON.stringify(e));
});

t('the TXEN–DIO2 link in the picture is a stroked curve, not a filled shape', () => {
  for (const [id, m] of [['promicro', 'e22_900m30s'], ['lilka', 'e22_400m30s'], ['promicro', 'core1262']]) {
    const curves = [...pictureSVG(id, m, new Set()).matchAll(/<path d="M[^"]*C[^"]*"[^>]*>/g)].map(x => x[0]);
    eq([id, m, curves.length], [id, m, 2]);
    for (const c of curves) ok(/ fill="none"/.test(c), c);
  }
});

// Every {en, ru, uk} text reachable from v.
function texts(v, out = [], seen = new Set()) {
  if (!v || typeof v !== 'object' || seen.has(v)) return out;
  seen.add(v);
  if (typeof v.en === 'string' && typeof v.ru === 'string') out.push(v);
  for (const k of Object.keys(v)) texts(v[k], out, seen);
  return out;
}
const fakeCtx = (m, P = {}) => ({ mod: MODULES[m], P, lab: n => `GPIO ${n}` });
t('pin labels on headers say pin and or in Russian and Ukrainian', () => {
  eq([MCUS.rpi.label(21).en, MCUS.rpi.label(21).ru, MCUS.rpi.label(21).uk], ['GPIO 21 · pin 40', 'GPIO 21 · вывод 40', 'GPIO 21 · вивід 40']);
  eq([MCUS.pico.label(3).ru, MCUS.pico.label(3).uk], ['GP3 · вывод 5', 'GP3 · вивід 5']);
  eq([MCUS.lilka.pwr.v3.ru, MCUS.lilka.pwr.gnd.uk], ['3V3 · вывод 2 или 11', 'GND · вивід 1 або 12']);
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) for (const w of wires(id, m, new Set(availableExtras(id)))) {
    const f = w.from;
    if (typeof f === 'string') ok(!/\bpin\b|\bor\b/.test(f), `${id} ${m} ${w.sig}: ${f}`);
    else if (f) ok(!/\bpin\b|\bor\b/.test(f.ru + f.uk) && f.uk, `${id} ${m} ${w.sig}: ${JSON.stringify(f)}`);
  }
});
t('board names and pad sources are translated', () => {
  eq([T(MCUS.rpi.name), MCUS.rpi.name.ru, MCUS.rpi.name.uk], ['Raspberry Pi (40-pin header)', 'Raspberry Pi (разъём на 40 выводов)', 'Raspberry Pi (роз’єм на 40 виводів)']);
  ok(/клон nice!nano/.test(MCUS.promicro.name.ru) && /клон nice!nano/.test(MCUS.promicro.name.uk), JSON.stringify(MCUS.promicro.name));
  eq([MCUS.lilka.name.ru, MCUS.lilka.name.uk], ['Лилка (ESP32-S3)', 'Лілка (ESP32-S3)']);
  for (const k of ['wio', 'lora1262', 'core1262']) {
    const src = ART_MODULES[k].src;
    ok(src.en && !/turned|seen from|pad numbers/.test(src.ru + src.uk), k + ': ' + JSON.stringify(src));
  }
});
t('Russian text has no Ukrainian letters and one word for the RF switch', () => {
  const all = texts([MODULES, BUILDS, MCUS, ART_BOARDS, ART_MODULES, ART_EXTRAS, EXTRAS, SIG_WHY, GROUPS]);
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) texts([checks(id, m, new Set(availableExtras(id))), wires(id, m, new Set(availableExtras(id)))], all);
  for (const m of Object.keys(MODULES)) texts(switchPlan(fakeCtx(m)).issues, all);
  ok(all.length > 100, 'found ' + all.length);
  for (const x of all) ok(!/[іїєґІЇЄҐ]/.test(x.ru) && !/радиопереключ/.test(x.ru), x.ru);
});
t('the copied list names the board once, keeps the board notes, and the E22P text reads well in Russian', () => {
  eq(wireText('promicro', 'core1262', new Set()).split('\n')[0], 'Meshtastic · Pro Micro nRF52840 + Waveshare Core1262-HF');
  eq(wireText('pi_meshadv', 'e22_900m30s', new Set()).split('\n')[0], 'Meshtastic · Raspberry Pi + Ebyte E22-900M30S');
  ok(/\[i\] Enable SPI first/.test(wireText('pi_meshadv', 'e22_900m30s', new Set())), 'Pi: board note');
  ok(/\[i\] The VCC pin is switched by P0\.13/.test(wireText('promicro', 'e22_900m30s', new Set())), 'Pro Micro: board note');
  const en = switchPlan(fakeCtx('e22p_868m30s')).issues.find(i => /E22P/.test(i.text.en));
  ok(en && /^Модулю E22P нужен постоянный высокий уровень на EN/.test(en.text.ru), JSON.stringify(en));
});
t('the picture is named after the board it draws', () => {
  ok(/aria-label="WIZnet W5500-EVB-Pico2 \+ Ebyte E22P-868M30S"/.test(pictureSVG('w5500_pico2', 'e22p_868m30s', new Set())), 'WIZnet');
  ok(/aria-label="Raspberry Pi Pico \/ Pico 2 \+ /.test(pictureSVG('pico', 'e22_900m30s', new Set())), 'Pico');
});

t('Raspberry Pi: the picture takes 5V from pin 2 and GND from pin 6, as the table and the header do', () => {
  for (const m of BUILDS.pi_meshadv.modules) {
    const L = pictureLayout('pi_meshadv', m, new Set());
    eq([m, L.routes.find(r => r.w.kind === 'power').start.key, L.routes.find(r => r.w.kind === 'gnd').start.key], [m, 2, 6]);
  }
});
t('on a numbered header every power and ground wire of the picture starts at a pin its label names', () => {
  let n = 0;
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) for (const x of [new Set(), new Set(availableExtras(id))]) {
    const art = ART_BOARDS[b.mcu], L = art && art.num && pictureLayout(id, m, x);
    if (!L) continue;
    for (const r of L.routes) if (r.w.kind === 'power' || r.w.kind === 'gnd') {
      const named = (/pin ([\d or]+)$/.exec(T(r.w.from)) || [, ''])[1].split(' or ').map(Number);
      ok(named.includes(art.num(r.start.p)), `${id} ${m} ${[...x]} ${r.w.sig}: the label says ${T(r.w.from)}, the picture uses pin ${art.num(r.start.p)}`);
      n++;
    }
  }
  ok(n > 40, 'checked ' + n);
});


t('on the Core1262 the switch issues name its own pads: no RXEN pin means its TXEN, a TXEN pin plus DIO2 means its RXEN', () => {
  const noRx = switchPlan(fakeCtx('core1262', { SX126X_TXEN: 5, SX126X_DIO2_AS_RF_SWITCH: false })).issues.find(i => /drives no/.test(i.text.en));
  ok(noRx && /only with TXEN high/.test(noRx.text.en) && /TXEN/.test(noRx.text.ru) && !/RXEN high/.test(noRx.text.en), noRx && noRx.text.en);
  const both = switchPlan(fakeCtx('core1262', { SX126X_TXEN: 5, SX126X_RXEN: 6, SX126X_DIO2_AS_RF_SWITCH: true })).issues.find(i => /DIO2 as the RF switch/.test(i.text.en));
  ok(both && /Wire its RXEN pad to the pin only/.test(both.text.en), both && both.text.en);
  const e22 = switchPlan(fakeCtx('e22_900m30s', { SX126X_TXEN: 5, SX126X_RXEN: 6, SX126X_DIO2_AS_RF_SWITCH: true })).issues.find(i => /DIO2 as the RF switch/.test(i.text.en));
  ok(e22 && /Wire its TXEN pad to the pin only/.test(e22.text.en), e22 && e22.text.en);
});
t('the Core1262 polarity hedge is a warning that says what to swap if range is only a few metres', () => {
  const w = (MODULES.core1262.warns || []).map(x => x.en).join(' ');
  ok(/few metres/.test(w) && /DIO2/.test(w) && /swap/.test(w), w);
  ok(!(MODULES.core1262.notes || []).some(x => /schematic/.test(x.en)), 'the hedge moved out of the grey notes');
});

// ---- DX-LR30 on an RP2040-Zero and an ESP32-C3 Super Mini ----
const sigs = ws => Object.fromEntries(ws.filter(w => w.kind !== 'jumper').map(w => [w.sig, w.from && T(w.from)]));
const both = x => x.en + ' ' + x.ru + ' ' + x.uk;
t('RP2040-Zero + DX-LR30: every wire of the RP2040 LoRa firmware, TXEN linked to DIO2 on the module', () => {
  const ws = wires('rp2040_zero', 'dx_lr30_433', new Set());
  eq(sigs(ws), { VCC: '3V3', GND: 'GND', NSS: 'GP13', SCK: 'GP14', MOSI: 'GP15', MISO: 'GP24 · pad underneath', NRST: 'GP23 · pad underneath',
    BUSY: 'GP18 · pad underneath', DIO1: 'GP16 · RGB LED', RXEN: 'GP17 · pad underneath' });
  eq(ws.filter(w => w.kind === 'jumper').map(w => [w.from, w.to]), [['TXEN', 'DIO2']]);
  eq([find(ws, 'NSS').pad, find(ws, 'RXEN').pad, find(ws, 'VCC').src], [19, 6, 'v3']);
  eq(T(firmwareLine('rp2040_zero', 'dx_lr30_433')), 'Web flasher: RP2040 LoRa');
  ok(!checks('rp2040_zero', 'dx_lr30_433').some(c => c.level === 'bad'), JSON.stringify(checks('rp2040_zero', 'dx_lr30_433').filter(c => c.level === 'bad')));
});
t('RP2040-Zero: DIO1 goes to the RGB LED pad, and the underside row starts with GND at the USB end', () => {
  const cs = checks('rp2040_zero', 'dx_lr30_433').filter(c => c.level === 'warn');
  ok(cs.some(c => /GP16/.test(both(c.text)) && /RGB/.test(c.text.en) && /RGB/.test(c.text.ru) && /RGB/.test(c.text.uk)), 'GP16');
  const row = cs.find(c => /GP25/.test(c.text.en) && /GP17/.test(c.text.en));
  ok(row && /multimeter/.test(row.text.en) && /мультиметр/.test(row.text.ru) && /мультиметр/.test(row.text.uk), 'underside order');
});
t('RP2040-Zero: this firmware does not power a TCXO, so only crystal modules are listed', () => {
  eq(BUILDS.rp2040_zero.modules.filter(m => MODULES[m].tcxo), []);
});
t('ESP32-C3 Super Mini + DX-LR30: wires of the esp32c3_super_mini target', () => {
  const ws = wires('c3_supermini', 'dx_lr30_433', new Set());
  eq(sigs(ws), { VCC: '3V3', GND: 'GND', NSS: 'GPIO 8', SCK: 'GPIO 10', MOSI: 'GPIO 7', MISO: 'GPIO 6', NRST: 'GPIO 5', BUSY: 'GPIO 4', DIO1: 'GPIO 3', RXEN: 'GPIO 2' });
  eq(ws.filter(w => w.kind === 'jumper').map(w => [w.from, w.to]), [['TXEN', 'DIO2']]);
});
t('ESP32-C3 Super Mini: the target does not drive DIO2, so the build command adds the flag and a warning says why', () => {
  ok(!('SX126X_DIO2_AS_RF_SWITCH' in PINS.esp32c3_super_mini), 'the firmware drives DIO2 by itself now: drop dio2Flag');
  for (const m of BUILDS.c3_supermini.modules) {
    ok(/PLATFORMIO_BUILD_FLAGS="-D SX126X_DIO2_AS_RF_SWITCH" pio run -e esp32c3_super_mini -t upload/.test(T(firmwareLine('c3_supermini', m))), m + ': ' + T(firmwareLine('c3_supermini', m)));
    const cs = checks('c3_supermini', m);
    ok(cs.some(c => c.level === 'warn' && /-D SX126X_DIO2_AS_RF_SWITCH/.test(c.text.en) && /-D SX126X_DIO2_AS_RF_SWITCH/.test(c.text.uk)), m);
    ok(!cs.some(c => c.level === 'bad'), m + ': ' + JSON.stringify(cs.filter(c => c.level === 'bad')));
  }
  ok(!/DIO2_AS_RF/.test(T(firmwareLine('promicro', 'dx_lr30_433'))), 'not on builds that drive DIO2');
});
t('ESP32-C3 Super Mini: the ready Heltec HT62 firmware is named with its missing receive switch, and GPIO 2 and 8 get a warning', () => {
  const cs = checks('c3_supermini', 'dx_lr30_433');
  const ht = cs.find(c => /HT62/.test(c.text.en));
  ok(ht && /RXEN/.test(ht.text.en) && /RXEN/.test(ht.text.ru) && /RXEN/.test(ht.text.uk), 'HT62');
  ok(cs.some(c => c.level === 'warn' && /GPIO 2/.test(c.text.en)) && cs.some(c => c.level === 'warn' && /GPIO 8/.test(c.text.en)), 'GPIO 2, 8');
});
t('DX-LR30: a 433 MHz region hint on the 433 version only, 3.3 V only, and what its RX and TX pads are', () => {
  const hint = m => checks('promicro', m).some(c => /EU_433/.test(c.text.en));
  eq([hint('dx_lr30_433'), hint('dx_lr30_900'), hint('e22_400m30s')], [true, false, true]);
  for (const m of ['dx_lr30_433', 'dx_lr30_900']) {
    const cs = checks('promicro', m);
    ok(cs.some(c => c.level === 'warn' && /3\.7 V/.test(c.text.en) && /3,7 В/.test(c.text.ru) && /3,7 В/.test(c.text.uk)), m + ' supply');
    ok(cs.some(c => /RX and TX/.test(c.text.en) && /serial/.test(c.text.en)), m + ' pads');
  }
});
t('DX-LR30 picture: supply on pad 9, ground on pad 10, pads 7 and 8 linked, antenna pad left alone', () => {
  for (const id of ['promicro', 'rp2040_zero', 'c3_supermini']) {
    const L = pictureLayout(id, 'dx_lr30_433', new Set());
    eq([id, L.routes.find(r => r.w.kind === 'power').end.num, L.routes.find(r => r.w.kind === 'gnd').end.num, L.jumpers, L.a.dont], [id, 9, 10, [[7, 8]], [21]]);
  }
});
t('RP2040-Zero picture: underside pads are marked, labelled at the side, and GP17 is the last of the row', () => {
  const art = ART_BOARDS.rp2040_zero, under = boardPins(art).filter(p => p.under);
  eq(under.map(p => p.key === 'GNDu' ? 'GND' : p.key), ['GND', 25, 24, 23, 22, 21, 20, 19, 18, 17]);
  const svg = pictureSVG('rp2040_zero', 'dx_lr30_433', new Set());
  const at = lab => { const m = new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]*>${lab} ▫<`).exec(svg); ok(m, lab); return [+m[1], +m[2]]; };
  const ys = ['GP25', 'GP24', 'GP23', 'GP22'].map(l => at(l)[1]);
  for (let i = 1; i < ys.length; i++) eq(+(ys[i] - ys[i - 1]).toFixed(1), PP);
});

// ---- the list to go through after soldering ----
const after = (b, m) => afterSteps(b, m), step = (b, m, id) => after(b, m).find(s => s.id === id);
t('after soldering: the order is power off, power on, then the log', () => {
  eq(after('tenergy', 'e22_400m30s').map(s => s.id), ['short', 'inout', 'antenna', 'vcc', 'init', 'tx', 'rx', 'range']);
  eq(after('rp2040_zero', 'dx_lr30_433').map(s => s.id), ['short', 'link', 'antenna', 'vcc', 'init', 'tx', 'rx', 'range']);
  eq(after('promicro', 'ra01sh').map(s => s.id), ['short', 'antenna', 'vcc', 'init', 'tx', 'rx']);
});
t('after soldering: the link step names the pads that are linked on this module', () => {
  ok(/TXEN/.test(step('rp2040_zero', 'dx_lr30_433', 'link').text.en) && /DIO2/.test(step('rp2040_zero', 'dx_lr30_433', 'link').text.en));
  ok(/RXEN.DIO2/.test(step('promicro', 'core1262', 'link').text.en), step('promicro', 'core1262', 'link').text.en);
  eq(step('tenergy', 'e22_400m30s', 'link'), undefined);
});
t('after soldering: the IN-OUT bridge is asked about only when the module takes 5 V from an ESP32-S3 DevKit', () => {
  const x = step('tenergy', 'e22_900m30s', 'inout');
  ok(x && /IN-OUT/.test(x.text.en) && /YD-ESP32-S3/.test(x.text.en) && /IN-OUT/.test(x.text.ru) && /IN-OUT/.test(x.text.uk));
  for (const [b, m] of [['tenergy', 'e22_900m22s'], ['diy_v1_1', 'e22_900m30s'], ['promicro', 'e22_900m30s'], ['lilka', 'e22_400m30s']]) eq([b, m, step(b, m, 'inout')], [b, m, undefined]);
});
t('after soldering: the voltage to expect at the module follows its supply', () => {
  const v = (b, m) => step(b, m, 'vcc').text;
  ok(/3\.3 V/.test(v('rp2040_zero', 'dx_lr30_433').en) && /3,3 В/.test(v('rp2040_zero', 'dx_lr30_433').uk), v('rp2040_zero', 'dx_lr30_433').en);
  ok(/about 5 V/.test(v('tenergy', 'e22_900m30s').en) && /около 5 В/.test(v('tenergy', 'e22_900m30s').ru), v('tenergy', 'e22_900m30s').en);
  ok(/battery/.test(v('promicro', 'e22_900m30s').en), v('promicro', 'e22_900m30s').en);
  ok(/at the module/.test(v('tenergy', 'e22_900m30s').en), 'where to measure');
  // The region is still unset at this step, so nothing is transmitted yet: the load test belongs to the tx step.
  ok(!/transmits/.test(v('tenergy', 'e22_900m30s').en) && /voltage/.test(step('tenergy', 'e22_900m30s', 'tx').text.en), 'load test');
  ok(!/voltage/.test(step('pico', 'ws_pico_hat', 'tx').text.en), 'a HAT has no pads to measure at');
});
t('after soldering: on a Raspberry Pi debug logging comes first, or the packet lines never appear', () => {
  // meshtasticd ships with "Logging: LogLevel: info" (bin/config-dist.yaml); Started Tx, Completed sending and Lora RX are debug lines.
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) {
    const l = after(id, m).map(s => s.id);
    eq([id, m, l.includes('loglevel')], [id, m, !!b.pi]);
    if (b.pi) ok(l.indexOf('loglevel') < l.indexOf('init'), id);
  }
  for (const l of ['en', 'ru', 'uk']) { const x = step('pi_meshadv', 'e22_900m30s', 'loglevel').text[l]; ok(/`LogLevel: debug`/.test(x) && /config\.yaml/.test(x), x); }
});
t('after soldering: the range step names a wire that is really there, and leaves EN alone', () => {
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) {
    const r = step(id, m, 'range'), w = wires(id, m, new Set()).find(x => x.sig === 'RXEN' || x.sig === 'EN');
    const real = !!w && w.to !== '—' && MODULES[m].sw !== 'int' && MODULES[m].sw !== 'hat';
    eq([id, m, !!r], [id, m, real]);
    if (r) ok(r.text.en.includes(w.to), id + ' ' + m + ': ' + r.text.en);
  }
  eq(step('pico', 'e22_900m30s', 'range'), undefined);
  const e22p = Object.entries(BUILDS).find(([, b]) => b.modules.includes('e22p_868m30s') && true)[0], x = step(e22p, 'e22p_868m30s', 'range');
  if (x) ok(/EN/.test(x.text.en) && !/to receive/.test(x.text.en) && /high/.test(x.text.en), x.text.en);
});
t('after soldering: "No … radio" counts only when no success line follows', () => {
  // A TCXO_OPTIONAL build tries the TCXO first: a module with a crystal logs one failure and then success (v2.7.26 RadioInterface.cpp:357, 373).
  ok(/only if/i.test(step('promicro', 'ra01sh', 'init').text.en), step('promicro', 'ra01sh', 'init').text.en);
});
t('the DX-LR30 notes say which table to follow where the ESP32-C3 write-up swaps BUSY and RST', () => {
  for (const l of ['en', 'ru', 'uk']) ok(MODULES.dx_lr30_433.notes.some(n => /62214/.test(n[l]) && /BUSY/.test(n[l]) && /RST/.test(n[l])), l);
  eq([MODULES.dx_lr30_433.pads.BUSY, MODULES.dx_lr30_433.pads.NRST], [14, 15]);
});
t('after soldering: the log line names the chip the firmware prints for this module', () => {
  const line = (b, m) => (/`([^`]*init success)`/.exec(step(b, m, 'init').text.en) || [])[1];
  eq([line('rp2040_zero', 'dx_lr30_433'), line('tenergy', 'e22_400m30s'), line('promicro', 'ra02'), line('promicro', 'rfm95'), line('promicro', 'e80'), line('promicro', 'e220_900m22s'), line('pi_meshadv', 'e22_900m30s'), line('pi_meshadv', 'e22_400m30s')],
    ['SX1262 init success', 'SX1268 init success', 'RF95 init success', 'RF95 init success', 'LR1121 init success', 'LLCC68 init success', 'sx1262 init success', 'sx1268 init success']);
  const tx = step('tenergy', 'e22_400m30s', 'tx').text;
  for (const l of ['en', 'ru', 'uk']) ok(/`Started Tx`/.test(tx[l]) && /`Completed sending`/.test(tx[l]), l);
  ok(/`Lora RX`/.test(step('tenergy', 'e22_400m30s', 'rx').text.en));
});
t('after soldering: the log lines are the ones the firmware prints and the boot log tool reads', () => {
  const doc = readFile('pages/meshtastic-boot-log-doctor/app.js');
  for (const l of ['Started Tx', 'Completed sending', 'Lora RX', 'init success']) ok(doc.includes(l), l);
});
t('after soldering: every build and module has the list in three languages; the HAT skips the soldering steps', () => {
  for (const [id, b] of Object.entries(BUILDS)) for (const m of b.modules) for (const s of after(id, m)) for (const l of ['en', 'ru', 'uk']) ok(s.text[l] && !/undefined|null/.test(s.text[l]), `${id} ${m} ${s.id} ${l}`);
  eq(after('pico', 'ws_pico_hat').map(s => s.id), ['antenna', 'init', 'tx', 'rx']);
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
