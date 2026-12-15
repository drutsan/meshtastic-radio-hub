// Headless tests for the path profile page logic. Run: sh scripts/test_profile.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const approx = (a, b, e = 1e-6) => ok(typeof a === 'number' && Math.abs(a - b) < e, a + ' != ' + b);
const FIX = n => readFile('scripts/fixtures/' + n, 'binary');
const throws = fn => { try { fn(); } catch (e) { return e; } return null; };
// The error must be the code's own, not a ReferenceError from a missing function.
const throwsLike = (fn, re) => { const e = throws(fn); ok(e && !(e instanceof ReferenceError) && re.test(e.message), e ? e.message : 'no error'); };

// Same payload as scripts/make_terrain_fixtures.py: LCG bytes, a repeated sentence, zeros.
function payload() {
  const text = 'Meshtastic path profile ';
  const out = new Uint8Array(65536 + text.length * 4000 + 40000);
  let x = 1;
  for (let i = 0; i < 65536; i++) { x = (Math.imul(1103515245, x) + 12345) & 0x7fffffff; out[i] = (x >> 16) & 255; }
  for (let i = 0, p = 65536; i < 4000; i++) for (let j = 0; j < text.length; j++) out[p++] = text.charCodeAt(j);
  return out;
}
function sum(bytes) { let h = 0x811c9dc5; for (const b of bytes) h = Math.imul(h ^ b, 16777619) >>> 0; return [bytes.length, h]; }

// ---- Task 2: inflate and terrain readers ----
t('inflate matches the payload at levels 0, 1, 6, 9 and fixed Huffman', () => {
  const want = sum(payload());
  for (const n of ['l0', 'l1', 'l6', 'l9', 'fixed']) eq([n, sum(inflate(FIX('zlib_' + n + '.z')))], [n, want]);
});
t('inflate throws on garbage', () => throwsLike(() => inflate(Uint8Array.of(0x78, 0x9c, 0xff, 0xff)), /inflate/));
t('inflate throws on a stream cut short', () => { const z = FIX('zlib_l9.z'); throwsLike(() => inflate(z.slice(0, z.length >> 1)), /inflate/); });
t('bin grid heights and corners', () => {
  const g = readTerrainBin(FIX('N10E020.bin'));
  eq([g.cell, g.cols, g.rows], ['N10E020', 12, 12]);
  approx(g.height(11, 20), 100);
  approx(g.height(11 - 5 / 12, 20 + 6 / 12), 500);
});
t('bilinear between samples', () => approx(readTerrainBin(FIX('N10E020.bin')).height(11 - 0.5 / 12, 20), 105));
t('a cell alone holds its last row past it', () => approx(readTerrainBin(FIX('N10E020.bin')).height(10.01, 20), 210));
t('outside the cell is null', () => eq(readTerrainBin(FIX('N10E020.bin')).height(12.5, 20.5), null));
t('GeoTIFF deflate + predictor 3 keeps float heights', () => approx(readGeoTiff(FIX('N10E020_deflate_p3.tif')).height(11, 20), 100.4, 1e-4));
t('GeoTIFF int16 in four tiles', () => {
  const g = readGeoTiff(FIX('N10E020_int16_tiles.tif'));
  eq(g.cell, 'N10E020');
  approx(g.height(11 - 5 / 12, 20 + 6 / 12), 500);
  approx(g.height(11 - 11 / 12, 20 + 11 / 12), 221);
});
t('hgt 3 arc-second, void is null', () => {
  const n = 1201, b = new Uint8Array(n * n * 2);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const v = r * 5 + c % 7; b[2 * (r * n + c)] = v >> 8; b[2 * (r * n + c) + 1] = v & 255; }
  b[2] = 0x80; b[3] = 0x00; // (0, 1) = -32768
  const g = readHgt(b, 'N49E024.hgt');
  eq(g.cell, 'N49E024');
  approx(g.height(50, 24), 0);
  eq(g.height(50, 24 + 1 / 1200), null);
  approx(g.height(49, 25), 6003);
});
t('unsupported file names the problem', () => {
  throwsLike(() => readTerrainFile('photo.tif', Uint8Array.of(0xff, 0xd8, 0xff, 0xe0, 1, 2)), /tif|hgt/i);
});
t('truncated TIFF is rejected', () => { const b = FIX('N10E020_deflate_p3.tif'); throwsLike(() => readGeoTiff(b.slice(0, b.length >> 1)), /tif|inflate/i); });
t('readTerrainFile dispatches on content', () => {
  eq(readTerrainFile('x.bin', FIX('N10E020.bin')).cell, 'N10E020');
  eq(readTerrainFile('Copernicus.tif', FIX('N10E020_int16_tiles.tif')).cell, 'N10E020');
});
t('cell names', () => eq([cellName(49.5, 24.5), cellName(-0.5, -0.5), cellName(0, 0)], ['N49E024', 'S01W001', 'N00E000']));
t('terrain set: sea cells are 0 m, unknown cells null', () => {
  const s = makeTerrainSet(new Set(['N10E021']));
  s.add(readTerrainBin(FIX('N10E020.bin')));
  eq([s.has('N10E020'), s.has('N10E021'), s.has('N30E030')], [true, true, false]);
  eq([s.height(10.5, 21.5), s.height(30, 30)], [0, null]);
  approx(s.height(10.5, 20.5), 166);  // inside the cell; lat 11.0 exactly belongs to N11E020 by floor
});

t('reading errors carry an EN/RU pair for language switches', () => {
  let e = null;
  try { readTerrainFile('photo.tif', new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])); } catch (x) { e = x; }
  ok(e && e.text && /tif/.test(e.text.en) && /tif/.test(e.text.ru), e && e.message);
  ok(!/photo/.test(e.text.en), 'the file name is added by the page, once');
});

// ---- Task 3: coordinates and geodesy ----
const near = (p, lat, lon, e = 1e-4) => ok(p && Math.abs(p.lat - lat) < e && Math.abs(p.lon - lon) < e, JSON.stringify(p));
t('decimal with dot', () => near(parseCoord('49.8397, 24.0297'), 49.8397, 24.0297));
t('decimal commas, space between', () => near(parseCoord('49,8397 24,0297'), 49.8397, 24.0297));
t('decimal commas, comma and space between', () => near(parseCoord('49,8397, 24,0297'), 49.8397, 24.0297));
t('single comma is the separator', () => near(parseCoord('49,24'), 49, 24));
t('semicolon', () => near(parseCoord('49.8397;24.0297'), 49.8397, 24.0297));
t('negative decimals', () => near(parseCoord('-33.8688, -70.6693'), -33.8688, -70.6693));
t('DMS with N/E', () => near(parseCoord(`49°50'23"N 24°01'47"E`), 49.83972, 24.02972));
t('DMS Russian', () => near(parseCoord('49°50′23″ с.ш. 24°01′47″ в.д.'), 49.83972, 24.02972));
t('degrees and decimal minutes', () => near(parseCoord('N 49° 50.383 E 24° 1.783'), 49.83972, 24.02972));
t('south and west letters', () => near(parseCoord('33.8688 S 151.2093 E'), -33.8688, 151.2093));
t('Google @ link', () => near(parseCoord('https://www.google.com/maps/@49.8397,24.0297,15z'), 49.8397, 24.0297));
t('Google place link prefers !3d!4d', () => near(parseCoord('https://www.google.com/maps/place/X/@49.80,24.00,12z/data=!3d49.8397!4d24.0297'), 49.8397, 24.0297));
t('Google q= link', () => near(parseCoord('https://maps.google.com/?q=49.8397,24.0297'), 49.8397, 24.0297));
t('Yandex ll is lon,lat', () => near(parseCoord('https://yandex.ru/maps/?ll=24.0297%2C49.8397&z=12'), 49.8397, 24.0297));
t('Yandex pt is lon,lat', () => near(parseCoord('https://yandex.ua/maps/?pt=24.0297,49.8397&z=14'), 49.8397, 24.0297));
t('Yandex whatshere point', () => near(parseCoord('https://yandex.ru/maps/?whatshere%5Bpoint%5D=24.0297%2C49.8397&whatshere%5Bzoom%5D=16'), 49.8397, 24.0297));
t('locator KN29 centre', () => near(parseCoord('KN29'), 49.5, 25.0));
t('locator 6 and 8 characters', () => { near(parseCoord('kn29au'), fromLocator('KN29AU').lat, fromLocator('KN29AU').lon); ok(Math.abs(fromLocator('KN29au31').lat - 49.8397) < 0.01); ok(Math.abs(fromLocator('KN29au31').lon - 24.0297) < 0.01); });
t('locator round trip', () => eq(toLocator(49.8397, 24.0297), 'KN29au'));
t('locator of the south-west corner', () => eq(toLocator(-90, -180), 'AA00aa'));
t('rejects nonsense and out of range', () => eq([parseCoord('hello'), parseCoord('95, 10'), parseCoord('10, 190'), parseCoord(''), parseCoord('49.8')], [null, null, null, null, null]));
t('distance Kyiv–Lviv ≈ 468 km', () => ok(Math.abs(gcDistance({ lat: 50.4501, lon: 30.5234 }, { lat: 49.8397, lon: 24.0297 }) - 468) < 3));
t('bearing due east on the equator', () => ok(Math.abs(bearing({ lat: 0, lon: 0 }, { lat: 0, lon: 1 }) - 90) < 1e-6));
t('bearing due north and back', () => { ok(Math.abs(bearing({ lat: 49, lon: 24 }, { lat: 50, lon: 24 })) < 1e-6); ok(Math.abs(bearing({ lat: 50, lon: 24 }, { lat: 49, lon: 24 }) - 180) < 1e-6); });
t('midpoint', () => near(gcPoint({ lat: 0, lon: 0 }, { lat: 0, lon: 2 }, 0.5), 0, 1));
t('path ends', () => { const a = { lat: 49, lon: 24 }, b = { lat: 50.2, lon: 25.1 }; near(gcPoint(a, b, 0), 49, 24); near(gcPoint(a, b, 1), 50.2, 25.1); });

// ---- Task 4: profile maths ----
const PA = { lat: 50, lon: 30 }, PB = { lat: 50, lon: 30.7 };   // ≈ 50 km
const flat = h => () => h;
// 50 km at k = 4/3: bulge at the middle ≈ 36.8 m, r1 at 868 MHz ≈ 65.7 m, so 90 m masts clear 60 % and 30 m masts do not see each other.
t('knife edge J(0) = 6.0 dB', () => ok(Math.abs(knifeEdge(0) - 6.03) < 0.05));
t('knife edge below -0.78 is 0', () => eq(knifeEdge(-1), 0));
t('knife edge grows with v', () => ok(knifeEdge(2) > knifeEdge(1) && knifeEdge(1) > knifeEdge(0)));
t('flat ground, 90 m masts at 868 MHz: clear', () => eq(profile({ a: PA, b: PB, ha: 90, hb: 90, f: 868, k: 4 / 3 }, flat(100)).verdict, 'clear'));
t('flat ground, 60 m masts: partial', () => eq(profile({ a: PA, b: PB, ha: 60, hb: 60, f: 868, k: 4 / 3 }, flat(100)).verdict, 'partial'));
t('flat ground, 2 m masts over 50 km: blocked by the bulge', () => eq(profile({ a: PA, b: PB, ha: 2, hb: 2, f: 868, k: 4 / 3 }, flat(100)).verdict, 'blocked'));
t('a 60 m ridge 14 km from A: not clear, worst point at the ridge', () => {
  const R0 = { lat: 50, lon: 30.2 };
  const r = profile({ a: PA, b: PB, ha: 90, hb: 90, f: 868, k: 4 / 3 }, (lat, lon) => Math.abs(lon - 30.2) < 0.002 ? 160 : 100);
  ok(r.verdict !== 'clear', r.verdict);
  ok(Math.abs(r.worst.d - gcDistance(PA, R0)) < 0.3, r.worst.d);
  ok(r.loss > 0);
});
t('clear path has no diffraction loss', () => eq(profile({ a: PA, b: PB, ha: 90, hb: 90, f: 868, k: 4 / 3 }, flat(100)).loss, 0));
t('raise at A clears 60 % of the zone', () => {
  const p = { a: PA, b: PB, ha: 10, hb: 30, f: 868, k: 4 / 3 };
  const r = profile(p, flat(100));
  ok(r.raiseA > 0, r.raiseA);
  eq(profile({ ...p, ha: p.ha + r.raiseA + 0.2 }, flat(100)).verdict, 'clear');
  ok(profile({ ...p, ha: p.ha + r.raiseA - 1 }, flat(100)).verdict !== 'clear');
});
t('raise is 0 when already clear', () => { const r = profile({ a: PA, b: PB, ha: 90, hb: 90, f: 868, k: 4 / 3 }, flat(100)); eq([r.raiseA, r.raiseB], [0, 0]); });
t('raise over 200 m is null', () => eq(profile({ a: PA, b: { lat: 50, lon: 33 }, ha: 2, hb: 2, f: 433, k: 2 / 3 }, flat(0)).raiseA, null));
t('smaller k makes it worse', () => ok(profile({ a: PA, b: PB, ha: 20, hb: 20, f: 433, k: 2 / 3 }, flat(0)).worst.clr < profile({ a: PA, b: PB, ha: 20, hb: 20, f: 433, k: 4 / 3 }, flat(0)).worst.clr));
t('points closer than 100 m', () => eq(profile({ a: PA, b: { lat: 50.0005, lon: 30 }, ha: 2, hb: 2, f: 868, k: 4 / 3 }, flat(0)), { error: 'close' }));
t('same point twice', () => eq(profile({ a: PA, b: PA, ha: 2, hb: 2, f: 868, k: 4 / 3 }, flat(0)), { error: 'close' }));
t('missing terrain names the cells', () => eq(profile({ a: PA, b: { lat: 50, lon: 31.5 }, ha: 2, hb: 2, f: 868, k: 4 / 3 }, (lat, lon) => lon < 31 ? 100 : null).missing, ['N50E031']));
t('cells along a diagonal path (the great circle bends north of the corner)', () => eq(cellsForPath({ lat: 49.5, lon: 23.5 }, { lat: 50.5, lon: 24.5 }), ['N49E023', 'N50E023', 'N50E024']));
t('below-sea-level ground does not break anything', () => ok(isFinite(profile({ a: PA, b: PB, ha: 5, hb: 5, f: 433, k: 4 / 3 }, flat(-369)).worst.clr)));
t('no NaN anywhere', () => { const r = profile({ a: PA, b: PB, ha: 0.5, hb: 500, f: 433, k: 1 }, flat(0)); ok(r.samples.every(s => Object.values(s).every(isFinite))); });
t('distance, azimuths, locators and ground heights', () => {
  const r = profile({ a: PA, b: PB, ha: 10, hb: 10, f: 868, k: 4 / 3 }, flat(123));
  ok(Math.abs(r.D - gcDistance(PA, PB)) < 1e-9);
  ok(Math.abs(r.az[0] - bearing(PA, PB)) < 1e-9 && Math.abs(r.az[1] - bearing(PB, PA)) < 1e-9);
  eq(r.loc, [toLocator(50, 30), toLocator(50, 30.7)]);
  eq(r.ground, [123, 123]);
});
// Review fix: entering trees at an end must not switch the near-antenna ground on all at once.
{
  const A = { lat: 50, lon: 30 }, B = { lat: 50, lon: 30 + 20 / (111.32 * Math.cos(50 * Math.PI / 180)) };
  const bank = (lat, lon) => { const km = (lon - 30) * 111.32 * Math.cos(50 * Math.PI / 180); return km >= 0.03 && km <= 0.12 ? 109 : 100; };
  const run = ca => profile({ a: A, b: B, ha: 5, hb: 5, ca, f: 433, k: 4 / 3 }, bank);
  t('half a metre of trees beside the mast does not turn a bank there into a block', () => {
    const r0 = run(0), r1 = run(0.5);
    eq(r1.verdict, r0.verdict); ok(Math.abs(r1.loss - r0.loss) < 3, `${r0.loss} → ${r1.loss}`);
  });
  t('an antenna below a 20 m canopy is still blocked by it', () => {
    const r = profile({ a: A, b: B, ha: 10, hb: 30, ca: 20, f: 433, k: 4 / 3 }, () => 120);
    eq(r.verdict, 'blocked'); eq(r.worst.near, 'A');
    eq(run(0).worst.near, '');
  });
}
t('elevation angles: equal masts look slightly down at both ends', () => { const r = profile({ a: PA, b: PB, ha: 10, hb: 10, f: 868, k: 4 / 3 }, flat(0)); ok(r.elev[0] < 0 && r.elev[1] < 0 && Math.abs(r.elev[0] - r.elev[1]) < 1e-9); });
t('elevation angle up to a hill top', () => { const r = profile({ a: PA, b: PB, ha: 10, hb: 10, f: 868, k: 4 / 3 }, (lat, lon) => lon > 30.69 ? 600 : 100); ok(r.elev[0] > 0.3 && r.elev[0] < 0.5 && r.elev[1] < -0.6 && r.elev[1] > -0.9, r.elev); });  // hand calculation: +0.40° and −0.74°
// The height over the distance is a slope (a tangent), not an angle: a 500 m mast 111 m from a 0.5 m one looks down at 77°, not 257°.
t('elevation angle on a steep short path is the arctangent of the slope', () => { const r = profile({ a: { lat: 48, lon: 24 }, b: { lat: 48.001, lon: 24 }, ha: 500, hb: 0.5, f: 868, k: 4 / 3 }, flat(0)); ok(Math.abs(r.elev[0] + 77.45) < 0.1 && Math.abs(r.elev[1] - 77.45) < 0.1, r.elev); });
t('samples stay within 2001 and start at A', () => { const r = profile({ a: PA, b: { lat: 50, lon: 33 }, ha: 10, hb: 10, f: 868, k: 4 / 3 }, flat(0)); ok(r.samples.length <= 2001); eq(r.samples[0].d, 0); ok(Math.abs(r.samples[r.samples.length - 1].d - r.D) < 1e-9); });

// ---- Task 5: page state and hash ----
t('state round trip', () => {
  const s = readState('#a=49.83970,24.02970&b=49.55000,25.59000&ha=12&hb=25&r=UA_433&k=2/3');
  eq(readState('#' + stateHash(s)), s);
  eq([s.ha, s.r, s.k], [12, 'UA_433', '2/3']);
});
t('bad values fall back', () => { const s = readState('#ha=-4&hb=9999&r=XX&k=7&f=5'); eq([s.ha, s.hb, s.r, s.k, s.f], [DEFAULTS.ha, DEFAULTS.hb, DEFAULTS.r, '4/3', 0]); });
t('empty hash gives the defaults, a public example path', () => { eq(readState(''), DEFAULTS); eq([DEFAULTS.a, DEFAULTS.b], ['48.1600, 24.5003', '48.9226, 24.7108']); });
t('typed frequency is kept', () => eq(readState('#f=434.5').f, 434.5));
t('point text that does not parse stays in the hash as typed, and an empty point stays empty', () => {
  eq(readState('#' + stateHash({ ...DEFAULTS, a: 'Kyiv' })).a, 'Kyiv');
  eq(readState('#' + stateHash({ ...DEFAULTS, b: '' })).b, '');
  eq(readState('#r=UA_433').a, DEFAULTS.a);   // a link with no points at all still opens the example
});
t('k values', () => eq(['4/3', '1', '2/3'].map(k => kOf({ k })), [4 / 3, 1, 2 / 3]));
t('UA_433 default frequency comes from the region', () => ok(Math.abs(freqOf(readState('#r=UA_433')) - 433) < 2));
t('hand-off hash for the link budget', () => {
  const S = readState('#r=UA_433&ha=12&hb=25'), q = new URLSearchParams(linkBudgetHash(S, { D: 48.123, loss: 7.04 }));
  eq(['r', 'f', 'ha', 'hb', 'd', 'tl'].map(k => q.get(k)), ['UA_433', freqOf(S).toFixed(3), '12', '25', '48.12', '7.0']);
});
t('the hand-off carries this path, so the link budget can link back to it', () => {
  const S = readState('#a=49.5,34.0&b=49.5,34.83&ha=12&hb=25&ca=15&cb=3&k=2/3&f=434.5');
  const pp = new URLSearchParams(linkBudgetHash(S, { D: 59.94, loss: 52.7 })).get('pp');
  eq(pp, stateHash(S));
  eq(stateHash(readState('#' + pp)), pp);
});
t('hand-off keeps a large diffraction loss', () => ok(/tl=75\.0$/.test(linkBudgetHash(readState(''), { D: 1, loss: 75 }))));
t('hand-off clamps the loss at what the link budget takes', () => ok(/tl=150\.0$/.test(linkBudgetHash(readState(''), { D: 1, loss: 175 }))));
t('cells split between built-in and upload', () => eq(cellsToLoad(['N49E024', 'N52E013']), { builtin: BUILTIN_CELLS.has('N49E024') ? ['N49E024'] : [], upload: BUILTIN_CELLS.has('N49E024') ? ['N52E013'] : ['N49E024', 'N52E013'] }));
t('sea cells need neither', () => { if (SEA_CELLS.size) { const c = [...SEA_CELLS][0]; eq(cellsToLoad([c]), { builtin: [], upload: [] }); } });

// Final review #2: on long paths every cell the profile samples must be in the list of cells to load.
t('cells for a long path cover every point the profile samples', () => {
  const a = parseCoord('51.72913, 32.37223'), b = parseCoord('48.26968, 31.65371'), cells = cellsForPath(a, b);
  const r = profile({ a, b, ha: 10, hb: 10, f: 868, k: 4 / 3 }, (lat, lon) => cells.includes(cellName(lat, lon)) ? 100 : null);
  ok(!r.missing, JSON.stringify(r.missing));
});

// Final review #3: on a long path the ends left out of the verdict must stay short, or a ridge near a mast hides.
t('a ridge 1.5 km from A on a 199 km path blocks the path', () => {
  const a = { lat: 48.5, lon: 30.0 }, b = { lat: 48.5, lon: 32.7 }, D = gcDistance(a, b);
  const h = (lat, lon) => { const d = gcDistance(a, { lat, lon }); return d < 0.05 ? 600 : d > D - 0.05 ? 1500 : d > 1.3 && d < 1.7 ? 650 : 0; };
  const r = profile({ a, b, ha: 10, hb: 10, f: 868, k: 4 / 3 }, h);
  eq(r.verdict, 'blocked');
  ok(r.loss > 0 && Math.abs(r.worst.d - 1.5) < 0.25, JSON.stringify(r.worst));
});
t('the antenna\'s own ground right beside it is still left out', () => {
  const a = { lat: 48.5, lon: 30.0 }, b = { lat: 48.5, lon: 30.3 }, D = gcDistance(a, b);
  const h = (lat, lon) => { const d = gcDistance(a, { lat, lon }); return d < 0.02 ? 300 : d < 0.1 ? 330 : 0; };
  eq(profile({ a, b, ha: 10, hb: 10, f: 868, k: 4 / 3 }, h).verdict, 'clear');
});

// The terrain is a surface model: trees or roofs entered at an end come off the surface before the mast goes on,
// and the ground beside that antenna is no longer left out of the verdict.
const GA = { lat: 48.5, lon: 30.0 }, GB = { lat: 48.5, lon: 30.068 };   // ≈ 5 km
const grove = (lat, lon) => gcDistance(GA, { lat, lon }) < 0.1 ? 120 : 100;   // 20 m trees within 100 m of A
t('trees or roofs at A are taken off the surface before the antenna height is added', () => {
  const p = { a: GA, b: GB, ha: 10, hb: 10, f: 868, k: 4 / 3 };
  const r0 = profile(p, grove), r = profile({ ...p, ca: 20 }, grove);
  eq([r0.HA, r0.ground[0]], [130, 120]);
  eq([r.HA, r.ground[0], r.surface[0]], [110, 100, 120]);
  eq([r.HB, r.ground[1], r.surface[1]], [110, 100, 100]);
});
t('an antenna below the treetops is blocked by the trees beside it', () => {
  const p = { a: GA, b: GB, ha: 10, hb: 10, f: 868, k: 4 / 3 };
  eq(profile(p, grove).verdict, 'clear');   // without the trees entered the antenna sits on the canopy
  const r = profile({ ...p, ca: 20 }, grove);
  eq(r.verdict, 'blocked');
  ok(r.worst.d < 0.1 && r.loss > 6, JSON.stringify(r.worst) + ' ' + r.loss);
});
t('trees at B only change the B end', () => {
  const p = { a: GB, b: GA, ha: 10, hb: 10, f: 868, k: 4 / 3 };
  const r = profile({ ...p, cb: 20 }, grove);
  eq([r.HA, r.HB, r.verdict], [110, 110, 'blocked']);
  ok(r.worst.d > r.D - 0.1, r.worst.d);
});
t('trees or roofs round trip through the hash and fall back to 0', () => {
  const s = readState('#a=49.83970,24.02970&b=49.55000,25.59000&ca=20&cb=12.5&ha=5');
  eq([s.ca, s.cb], [20, 12.5]);
  eq(readState('#' + stateHash(s)), s);
  eq([DEFAULTS.ca, DEFAULTS.cb], [0, 0]);
  ok(!/c[ab]=/.test(stateHash(DEFAULTS)), stateHash(DEFAULTS));
  const bad = readState('#ca=-1&cb=500');
  eq([bad.ca, bad.cb], [0, 0]);
});
t('the form asks for trees or roofs at each end and says the terrain includes them', () => {
  const body = read('pages/lora-path-profile/body.html');
  ok(/id="ca"/.test(body) && /id="cb"/.test(body), 'no trees-or-roofs fields');
  ok(/includes trees and buildings/.test(body), 'the help text does not say the terrain includes trees and buildings');
});

// Final review #4: degrees and decimal minutes, semicolons with decimal commas, decimal degrees with ° marks.
t('degrees and decimal minutes without letters', () => near(parseCoord("49° 50.383', 24° 1.783'"), 49 + 50.383 / 60, 24 + 1.783 / 60));
t('degrees and whole minutes without letters', () => near(parseCoord("49°50' 24°1'"), 49 + 50 / 60, 24 + 1 / 60));
t('semicolon with decimal commas and a space', () => near(parseCoord('49,8397; 24,0297'), 49.8397, 24.0297));
t('semicolon with decimal commas, no space', () => near(parseCoord('49,8397;24,0297'), 49.8397, 24.0297));
t('semicolon with short decimal commas', () => near(parseCoord('48,16; 24,5003'), 48.16, 24.5003));
t('decimal degrees with degree marks', () => near(parseCoord('49.8397°, 24.0297°'), 49.8397, 24.0297));
t('full DMS without letters still reads seconds', () => near(parseCoord('49°50\'23" 24°1\'47"'), 49 + 50 / 60 + 23 / 3600, 24 + 1 / 60 + 47 / 3600));

// Final review: the privacy line must not hide that built-in terrain is fetched from the site, cell by cell.
t('privacy line says which terrain cells reach the server', () => {
  const line = (read('pages/lora-path-profile/body.html').match(/data-i="privacy">([^<]*)</) || [])[1] || '';
  ok(/terrain/i.test(line) && /cell/i.test(line), line);
});

// Deferred minors from the final review.
t('inflate rejects a stream whose checksum does not match', () => {
  const z = FIX('zlib_l6.z').slice(); z[z.length - 1] ^= 1;
  throwsLike(() => inflate(z), /inflate.*checksum/);
});
t('inflate still reads every good stream', () => { for (const f of ['zlib_l0.z', 'zlib_l1.z', 'zlib_l6.z', 'zlib_l9.z', 'zlib_fixed.z']) ok(inflate(FIX(f)).length === 65536 + 24 * 4000 + 40000, f); });
t('GeoTIFF int16 with predictor 2 reads the heights', () => {
  const g = readGeoTiff(FIX('N10E020_int16_p2.tif'));
  approx(g.height(11, 20), 100); approx(g.height(11 - 5 / 12, 20 + 6 / 12), 500); approx(g.height(11 - 11 / 12, 20 + 11 / 12), 221);
});
t('big-endian GeoTIFF reads the heights', () => {
  const g = readGeoTiff(FIX('N10E020_be_float.tif'));
  approx(g.height(11, 20), 100.4, 1e-4); approx(g.height(11 - 5 / 12, 20 + 6 / 12), 500.4, 1e-4);
});
t('a GeoTIFF with an impossible height is rejected as damaged', () => throwsLike(() => readGeoTiff(FIX('N10E020_spike.tif')), /damaged/));
t('an .hgt with an impossible height is rejected as damaged', () => {
  const b = new Uint8Array(1201 * 1201 * 2), dv = new DataView(b.buffer);
  dv.setInt16(2 * 600, 20000, false);
  throwsLike(() => readHgt(b, 'N49E024.hgt'), /damaged/);
  dv.setInt16(2 * 600, -32768, false);
  ok(readHgt(b, 'N49E024.hgt').cell === 'N49E024', 'void samples are holes, not damage');
});
t('a reading error that is not ours still has a Russian text', () => {
  const x = fileErrorText(new RangeError('Invalid array length'));
  ok(/[а-я]/i.test(x.ru) && /could not be read/.test(x.en), JSON.stringify(x));
  eq(fileErrorText(fileError('a', 'б')), { en: 'a', ru: 'б' });
});
t('tick labels keep enough decimals for the step', () => { eq([0.02, 0.05, 0.1, 0.5, 1, 2, 50].map(tickDecimals), [2, 2, 1, 1, 0, 0, 0]); });
t('a cell the user marks as open sea reads 0 m', () => {
  const ts = makeTerrainSet(new Set());
  ok(!ts.has('N42E035'));
  ts.addSea('N42E035');
  ok(ts.has('N42E035')); eq(ts.height(42.5, 35.5), 0);
});
t('short map links are recognised', () => {
  for (const u of ['https://maps.app.goo.gl/AbC123', 'https://goo.gl/maps/xyz', 'https://yandex.ru/maps/-/CDqvVZ2l', 'https://yandex.ua/maps/-/CDqv', 'https://ya.cc/t/abc']) ok(shortMapLink(u), u);
  for (const u of ['https://yandex.ru/maps/?pt=24.0297,49.8397', 'https://www.google.com/maps/@49.8,24.0,12z', '49.8397, 24.0297']) ok(!shortMapLink(u), u);
});
t('geo: URIs', () => {
  near(parseCoord('geo:49.8397,24.0297'), 49.8397, 24.0297);
  near(parseCoord('geo:49.8397,24.0297;u=35'), 49.8397, 24.0297);
  near(parseCoord('geo:49.8397,24.0297?z=12'), 49.8397, 24.0297);
});
t('Unicode minus', () => near(parseCoord('−33.8688, −151.2093'), -33.8688, -151.2093));
t('labels around the numbers', () => {
  near(parseCoord('Широта: 49.8397, Долгота: 24.0297'), 49.8397, 24.0297);
  near(parseCoord('Широта: 49,8397; Довгота: 24,0297'), 49.8397, 24.0297);
  near(parseCoord('Latitude: 49.8397 Longitude: 24.0297'), 49.8397, 24.0297);
  near(parseCoord('lat 49.8397, lon 24.0297'), 49.8397, 24.0297);
  ok(parseCoord('Lviv 49.8397, 24.0297') === null, 'other words are still rejected');
});

// Review, December 2026.
t('k names that are not own keys of K_VALUES fall back to 4/3', () => {
  for (const k of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf']) {
    eq([k, readState('#k=' + k).k], [k, '4/3']);
    eq([k, kOf({ k })], [k, 4 / 3]);
  }
});

t('two low antennas: neither raise alone clears the zone, raising both does', () => {
  const a = { lat: 50, lon: 30 }, b = { lat: 50, lon: 30 + 10 / (111.32 * Math.cos(50 * Math.PI / 180)) };   // 10 km
  const p = { a, b, ha: 2, hb: 2, f: 433.875, k: 4 / 3 };
  const r = profile(p, flat(100));
  eq([r.raiseA, r.raiseB], [null, null]);
  ok(r.raiseBoth > 10 && r.raiseBoth < 40, r.raiseBoth);
  eq(profile({ ...p, ha: 2 + r.raiseBoth + 0.1, hb: 2 + r.raiseBoth + 0.1 }, flat(100)).verdict, 'clear');
  ok(profile({ ...p, ha: 2 + r.raiseBoth - 1, hb: 2 + r.raiseBoth - 1 }, flat(100)).verdict !== 'clear');
  eq(profile({ a: PA, b: PB, ha: 90, hb: 90, f: 868, k: 4 / 3 }, flat(100)).raiseBoth, 0);
});

// The ground left out beside an antenna is a fixed strip, not a share of the path: the same bank next to the same
// mast counts the same whatever the distance to the other end.
{
  const A = { lat: 50, lon: 30 }, kmLon = 111.32 * Math.cos(50 * Math.PI / 180);
  const at = D => ({ lat: 50, lon: 30 + D / kmLon });
  const bank = (from, to) => (lat, lon) => { const d = (lon - 30) * kmLon; return d >= from && d <= to ? 115 : 100; };
  const run = (D, h) => profile({ a: A, b: at(D), ha: 10, hb: 30, f: 433.875, k: 4 / 3 }, h);
  t('a bank 30–95 m from the mast is its own spot on every path length', () => {
    for (const D of [3, 5, 9, 9.5, 15, 22]) { const r = run(D, bank(0.03, 0.095)); ok(r.verdict !== 'blocked', D + ' km: ' + r.verdict + ' ' + JSON.stringify(r.worst)); }
  });
  t('a bank 110–140 m from the mast blocks on every path length', () => {
    for (const D of [3, 5, 9, 9.5, 15, 22]) { const r = run(D, bank(0.11, 0.14)); ok(r.verdict === 'blocked' && r.worst.d < 0.15, D + ' km: ' + r.verdict + ' ' + JSON.stringify(r.worst)); }
  });
  t('each sample says whether the verdict uses it, and ground left out above the line is reported', () => {
    const r = run(9.5, bank(0.03, 0.095)), n = r.samples.length - 1;
    eq([r.samples[0].used, r.samples[1].used, r.samples[2].used, r.samples[3].used, r.samples[n].used], [false, false, false, true, false]);
    eq(r.hidden, ['A']);
    eq(run(9.5, flat(100)).hidden, []);
  });
  t('trees entered at an end are named as the trees on short paths too', () => {
    for (const D of [1, 3, 4.4, 10]) {
      const r = profile({ a: A, b: at(D), ha: 5, hb: 5, ca: 15, cb: 15, f: 433.875, k: 4 / 3 }, flat(115));
      ok(r.verdict === 'blocked' && r.worst.near !== '', D + ' km: ' + JSON.stringify(r.worst));
    }
  });
}

// Copernicus tiles and the .bin cells have no south row or east column: the strip past the last row or column is
// interpolated with the neighbour cell's first row or column, as inside the cell.
{
  const cell = (south, west, v) => { const h = new Int16Array(144); h.fill(v); return makeGrid({ north: south + 1, west, dlat: 1 / 12, dlon: 1 / 12, cols: 12, rows: 12, h }); };
  t('the strip past the last row is interpolated with the cell to the south', () => {
    const s = makeTerrainSet(new Set());
    s.add(readTerrainBin(FIX('N10E020.bin')));
    approx(s.height(10.01, 20), 210);   // no neighbour: the edge sample is held, as before
    s.add(cell(9, 20, 0));
    approx(s.height(10 + 1 / 12, 20), 210);
    approx(s.height(10, 20), 0);
    approx(s.height(10 + 0.5 / 12, 20), 105);
  });
  t('the strip past the last column is interpolated with the cell to the east, the corner with the south-east one', () => {
    const s = makeTerrainSet(new Set(['N09E021']));   // south-east: open sea
    const g = readTerrainBin(FIX('N10E020.bin')), last = g.height(10.5, 21 - 1 / 12);
    s.add(g); s.add(cell(10, 21, 1000));
    approx(s.height(10.5, 21 - 0.5 / 12), (last + 1000) / 2);
    approx(s.height(10, 21.5), 0);   // the east cell's own south strip, toward the sea
    ok(s.height(10.01, 20.99) > 0 && s.height(10.01, 20.99) < 1000, String(s.height(10.01, 20.99)));
  });
  t('a path along the south edge of a cell asks for the cells to the south and east as neighbours', () => {
    eq(edgeCells({ lat: 48.00001, lon: 24.9194 }, { lat: 48.1, lon: 24.9194 }), ['N47E024']);
    eq(edgeCells({ lat: 48.5, lon: 24.9995 }, { lat: 48.6, lon: 24.9995 }), ['N48E025']);
    eq(edgeCells({ lat: 48.5, lon: 24.5 }, { lat: 48.6, lon: 24.6 }), []);
  });
}

t('a Google directions link is not read as its map centre', () => {
  for (const u of ['https://www.google.com/maps/dir/49.8397,24.0297/50.4501,30.5234/@50.1,27.2,7z', 'https://www.google.com/maps/dir/Lviv/Kyiv/@50.1,27.2,7z/data=!4m2']) {
    eq(parseCoord(u), null); ok(directionsLink(u), u);
  }
  near(parseCoord('https://www.google.com/maps/dir/?api=1&destination=49.8397,24.0297'), 49.8397, 24.0297);
  ok(!directionsLink('https://www.google.com/maps/@49.8397,24.0297,15z'));
});
t('a + in a map link query is a space', () => {
  near(parseCoord('https://maps.google.com/maps?q=49.8397,+24.0297'), 49.8397, 24.0297);
  near(parseCoord('https://www.google.com/maps/search/?api=1&query=49.8397,+24.0297'), 49.8397, 24.0297);
  near(parseCoord('https://maps.google.com/?q=-33.8688,+151.2093'), -33.8688, 151.2093);
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
