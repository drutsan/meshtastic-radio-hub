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
t('last-row gap clamps to the edge samples', () => approx(readTerrainBin(FIX('N10E020.bin')).height(10.01, 20), 210));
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
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const v = r * 10 + c % 7; b[2 * (r * n + c)] = v >> 8; b[2 * (r * n + c) + 1] = v & 255; }
  b[2] = 0x80; b[3] = 0x00; // (0, 1) = -32768
  const g = readHgt(b, 'N49E024.hgt');
  eq(g.cell, 'N49E024');
  approx(g.height(50, 24), 0);
  eq(g.height(50, 24 + 1 / 1200), null);
  approx(g.height(49, 25), 12003);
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

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
