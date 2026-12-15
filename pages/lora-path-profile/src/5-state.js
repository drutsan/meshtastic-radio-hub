// Page state and the address hash: the two points as typed, antenna heights, trees or roofs at each end, region,
// frequency and k.
const REGS = regionsAll().filter(r => r.b < 1000);
const DEFAULTS = {
  a: '48.1600, 24.5003',   // Hoverla summit
  b: '48.9226, 24.7108',   // Ivano-Frankivsk city hall
  ha: 10, hb: 10,
  ca: 0, cb: 0,   // trees or roofs at each end, m: the surface model is that much above the ground there
  r: DEFAULT_REGION,
  f: 0,
  k: '4/3',
};
const K_VALUES = { '4/3': 4 / 3, '1': 1, '2/3': 2 / 3 };
// Own keys only: a hash such as #k=constructor must not reach Object.prototype.
const isK = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(K_VALUES, k);
const kOf = S => isK(S.k) ? K_VALUES[S.k] : 4 / 3;
const inLim = (v, lo, hi) => v !== '' && v !== null && isFinite(+v) && +v >= lo && +v <= hi;

function readState(hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const S = { ...DEFAULTS };
  // A point in the hash is kept even when empty or unreadable, so a reload shows what was typed, not the example.
  for (const k of ['a', 'b']) if (q.has(k)) S[k] = q.get(k).slice(0, 200);
  for (const k of ['ha', 'hb']) if (inLim(q.get(k), 0.5, 500)) S[k] = +q.get(k);
  for (const k of ['ca', 'cb']) if (inLim(q.get(k), 0, 100)) S[k] = +q.get(k);
  if (REGS.some(r => r.code === q.get('r'))) S.r = q.get('r');
  if (inLim(q.get('f'), 137, 1000)) S.f = +q.get('f');
  if (isK(q.get('k'))) S.k = q.get('k');
  return S;
}

function stateHash(S) {
  const p = new URLSearchParams();
  for (const k of ['a', 'b']) {
    const c = parseCoord(S[k]);
    p.set(k, c ? c.lat.toFixed(5) + ',' + c.lon.toFixed(5) : String(S[k] || '').slice(0, 200));
  }
  p.set('ha', S.ha);
  p.set('hb', S.hb);
  for (const k of ['ca', 'cb']) if (S[k]) p.set(k, S[k]);
  p.set('r', S.r);
  if (S.f) p.set('f', S.f);
  if (S.k !== '4/3') p.set('k', S.k);
  return p.toString();
}

// The default frequency follows the stable 2.7 line, as the channel calculator does; a 2.8-only region uses 2.8.
const regionFreq = code => radioPlan({ fw: REGION[code].since ? '28' : '27', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
const freqOf = S => S.f || regionFreq(S.r);

// The link budget's hash for this path, with the diffraction loss as terrain loss (tl, dB), and this page's own hash
// as pp, so the link budget can link back to the same path (its ca and cb are cable types, not trees).
function linkBudgetHash(S, result) {
  const p = new URLSearchParams();
  p.set('r', S.r);
  p.set('f', freqOf(S).toFixed(3));
  p.set('ha', S.ha);
  p.set('hb', S.hb);
  p.set('d', result.D.toFixed(2));
  p.set('pp', stateHash(S));
  p.set('tl', Math.min(150, Math.max(0, result.loss)).toFixed(1)); // the link budget takes 0–150 dB
  return p.toString();
}

const cellsToLoad = cells => ({
  builtin: cells.filter(c => BUILTIN_CELLS.has(c)),
  upload: cells.filter(c => !BUILTIN_CELLS.has(c) && !SEA_CELLS.has(c)),
});

// Decimals for distance tick labels, so a 20 m step does not print 0.0, 0.0, 0.1.
const tickDecimals = step => step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
