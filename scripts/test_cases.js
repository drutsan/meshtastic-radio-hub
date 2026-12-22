// Headless tests for the printable cases page. Run: sh scripts/test_cases.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const near = (a, b, tol, what = '') => ok(Math.abs(a - b) <= tol, `${what}: ${a} is not ${b} ± ${tol}`);
const go = h => { location.hash = h; fire('hashchange'); };
const html = sel => String(RH.$(sel).innerHTML);
const el = id => { const e = RH.$('#' + id); e.id = id; return e; };
const typeIn = (form, id, v) => { const e = el(id); e.value = String(v); fire('input', '#' + form, { target: e }); };
const check = (form, id, on) => { const e = el(id); e.checked = on; fire('change', '#' + form, { target: e }); };

// --- Mesh checks, written apart from the page's code ------------------------------------------------------
const key = p => p.map(v => v.toFixed(5)).join(',');
// A closed, consistently oriented shell has every directed edge once and its reverse once.
function openEdges(tris) {
  const n = new Map();
  for (const [a, b, c] of tris) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = key(p) + '>' + key(q); n.set(k, (n.get(k) || 0) + 1); }
  let bad = 0;
  for (const [k, c] of n) { const [p, q] = k.split('>'); if (c !== 1 || n.get(q + '>' + p) !== 1) bad++; }
  return bad;
}
const vol = tris => tris.reduce((s, [a, b, c]) => s + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0);
const area2 = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
// Is a point inside a closed shell? Count crossings of a skew ray.
function inside(pt, tris) {
  const d = [0.5773, 0.5774, 0.5773];
  let n = 0;
  for (const [a, b, c] of tris) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
    const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
    if (Math.abs(det) < 1e-12) continue;
    const s = [pt[0] - a[0], pt[1] - a[1], pt[2] - a[2]];
    const u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
    const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue;
    if ((e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det > 0) n++;
  }
  return n % 2 === 1;
}
const solid = (pt, shells) => shells.some(s => inside(pt, s));
const bbox = shells => {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const s of shells) for (const tr of s) for (const p of tr) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
  return { lo, hi };
};

t('a plain slab is a closed box of 12 triangles', () => {
  const s = slab(40, 20, 2, []);
  ok(s.length === 12, s.length); ok(openEdges(s) === 0, 'open edges ' + openEdges(s));
  near(vol(s), 40 * 20 * 2, 1e-6, 'volume');
});
t('a slab with a round hole is closed and loses the hole’s area', () => {
  const h = holeCircle(20, 10, 3.25, 1);
  const s = slab(40, 20, 2, [h]);
  ok(openEdges(s) === 0, 'open edges ' + openEdges(s));
  near(vol(s), (40 * 20 - area2(h.pts)) * 2, 1e-6, 'volume');
  ok(!inside([20, 10, 1], s) && inside([30, 10, 1], s), 'the hole is open, the rest is solid');
});
t('two holes whose cells share x and y lines still give a closed slab', () => {
  const a = holeRound(15, 6, 6, 3.5, 2, 1), b = holeCircle(18, 15, 2, 1);
  const s = slab(40, 22, 2, [a, b]);
  ok(openEdges(s) === 0, 'open edges ' + openEdges(s));
  near(vol(s), (40 * 22 - area2(a.pts) - area2(b.pts)) * 2, 1e-6, 'volume');
});
t('a ring (a hole whose margin reaches the edge) is closed', () => {
  const s = slab(30, 20, 3, [holeRound(15, 10, 13.4, 8.4, 0, 1.6)]);
  ok(openEdges(s) === 0, 'open edges ' + openEdges(s));
  near(vol(s), (30 * 20 - 26.8 * 16.8) * 3, 1e-6, 'volume');
});
t('a box shell faces outward', () => {
  const s = box(1, 2, 3, 4, 6, 9); ok(openEdges(s) === 0); near(vol(s), 3 * 4 * 6, 1e-9, 'volume');
});

// --- The case ------------------------------------------------------------------------------------------------
const P = (o = {}) => Object.assign({ l: 50.2, w: 25.5, h: 10.2, bat: null, cl: 0.5, wall: 2, floor: 2, top: 1, usb: { on: true, off: 0, z: 5.1 }, sma: false, win: null, fit: 0.2 }, o);
t('the default case is closed shells, sized from the board plus clearance and walls', () => {
  const m = caseModel(P());
  ok(!m.errors.length, m.errors.map(e => e.en).join('; '));
  for (const s of m.base.concat(m.lid)) ok(openEdges(s) === 0, 'open edges ' + openEdges(s));
  near(m.inner.l, 51.2, 1e-9, 'inner length'); near(m.inner.w, 26.5, 1e-9, 'inner width');
  near(m.outer.l, 55.2, 1e-9, 'outer length'); near(m.outer.w, 30.5, 1e-9, 'outer width');
  const b = bbox(m.base);
  near(b.hi[0] - b.lo[0], m.outer.l, 1e-9, 'base length'); near(b.hi[2], m.outer.h, 1e-9, 'base height');
  ok(m.inner.h >= 10.2 + 1, 'inner height ' + m.inner.h);
});
t('the USB slot goes through the end wall where the page says', () => {
  const m = caseModel(P()), u = m.at.usb;
  near(u.y, 2 + 0.5 + 25.5 / 2, 1e-9, 'slot centre across'); near(u.z, 2 + 5.1, 1e-9, 'slot centre height');
  ok(!solid([1, u.y, u.z], m.base), 'the slot is open');
  ok(solid([1, u.y + 8, u.z], m.base), 'the wall beside it is solid');
  ok(solid([1, u.y, 1], m.base), 'the floor under it is solid');
});
t('without USB the end wall is solid', () => {
  const m = caseModel(P({ usb: { on: false } }));
  ok(solid([1, 2 + 0.5 + 12.75, 7.1], m.base));
});
t('an SMA jack gets room inside, and a low box grows so its nut clears the floor and the lid\u2019s lip', () => {
  const plain = caseModel(P({ h: 6 })), m = caseModel(P({ h: 6, sma: true }));
  ok(!m.errors.length, m.errors.map(e => e.en).join('; '));
  ok(m.inner.l >= plain.inner.l + 10, 'room for the jack: ' + m.inner.l + ' vs ' + plain.inner.l);
  const s = m.at.sma, nut = 8 / Math.sqrt(3);
  ok(s.z - nut >= 2, 'the nut hits the floor: centre ' + s.z);
  ok(s.z + nut <= m.at.lip.z0, 'the nut hits the lip: centre ' + s.z + ', lip from ' + m.at.lip.z0);
  ok(!solid([m.outer.l - 1, s.y, s.z], m.base), 'the hole is open');
  ok(solid([m.outer.l - 1, s.y + 5, s.z], m.base), 'the wall around it is solid');
});
t('a battery goes beside the board behind a lower divider', () => {
  const m = caseModel(P({ bat: { l: 78, w: 21, h: 20 } }));
  ok(!m.errors.length, m.errors.map(e => e.en).join('; '));
  near(m.inner.l, 79, 1e-9, 'inner length follows the longer battery');
  near(m.inner.w, 26.5 + 1.6 + 22, 1e-9, 'inner width');
  ok(m.inner.h >= 21, 'inner height ' + m.inner.h);
  const d = m.at.divider;
  ok(solid([30, (d.y0 + d.y1) / 2, 2 + 3], m.base), 'the divider is there');
  ok(!solid([30, (d.y0 + d.y1) / 2, m.outer.h - 1], m.base), 'wires pass over the divider, under the lid’s lip');
});
t('a USB slot set above the walls is an error, not a broken file', () => {
  const m = caseModel(P({ usb: { on: true, off: 0, z: 30 } }));
  ok(m.errors.some(e => /USB/.test(e.en)), JSON.stringify(m.errors));
});
t('the lid’s lip fits inside the walls with the set play', () => {
  const m = caseModel(P());
  const lip = m.at.lip;
  near(lip.l, m.inner.l - 0.4, 1e-9, 'lip length'); near(lip.w, m.inner.w - 0.4, 1e-9, 'lip width');
  const b = bbox(m.lid); near(b.hi[0] - b.lo[0], m.outer.l, 1e-9, 'lid length');
});
t('a screen window is cut where it lands on the board once the lid is on', () => {
  const m = caseModel(P({ win: { x: 10, y: 4, w: 26, h: 15 } }));
  ok(!m.errors.length, m.errors.map(e => e.en).join('; '));
  const w = m.at.win; // print coordinates: the lid lies upside down, so across is mirrored
  ok(!solid([w.x, w.y, 1], m.lid), 'the window is open');
  near(w.x, 2 + 0.5 + 10 + 13, 1e-9, 'window centre along'); near(w.y, m.outer.w - (2 + 0.5 + 4 + 7.5), 1e-9, 'window centre across, mirrored');
  ok(solid([w.x + 20, w.y, 1], m.lid) || w.x + 20 > m.outer.l, 'the plate around it is solid');
});
t('a window wider than the opening inside the lip is an error', () => {
  const m = caseModel(P({ win: { x: 0, y: 0, w: 60, h: 15 } }));
  ok(m.errors.some(e => /window/i.test(e.en)), JSON.stringify(m.errors));
});
t('the STL file has a header, a count and 50 bytes a triangle', () => {
  const m = caseModel(P()), n = m.base.reduce((s, x) => s + x.length, 0);
  const b = stl(m.base);
  ok(b.length === 84 + 50 * n, b.length + ' vs ' + (84 + 50 * n));
  const dv = new DataView(b.buffer);
  ok(dv.getUint32(80, true) === n, 'count');
  const nx = dv.getFloat32(84, true), ny = dv.getFloat32(88, true), nz = dv.getFloat32(92, true);
  near(Math.hypot(nx, ny, nz), 1, 1e-5, 'unit normal');
});

// --- The catalog ---------------------------------------------------------------------------------------------
t('every model has a known licence, real boards, a date and a count', () => {
  const ids = new Set(), boards = new Set(BOARDS.map(b => b.id));
  for (const m of MODELS) {
    ok(/^\d+$/.test(m.id) && !ids.has(m.id), 'id ' + m.id); ids.add(m.id);
    ok(LICENSES[m.lic], m.id + ' licence ' + m.lic);
    ok(m.fits.length && m.fits.every(b => boards.has(b)), m.id + ' boards');
    ok(/^\d{4}-\d\d-\d\d$/.test(m.upd) && m.upd <= CHECKED, m.id + ' date');
    ok(Number.isInteger(m.makes) && m.makes >= 0, m.id + ' makes');
    ok(m.hw && m.hw.en && m.hw.ru && m.hw.uk, m.id + ' hardware text');
    ok(Array.isArray(m.bat), m.id + ' batteries');
  }
});
t('every board but the ESP32-S3 DevKit build has models', () => {
  for (const b of BOARDS) ok(b.id === 'ebytes3' || MODELS.some(m => m.fits.includes(b.id)), b.id);
});
t('filters: two 18650 cells on a Heltec V4', () => {
  const r = pick({ b: 'heltecv4', bat: '2x18650' });
  ok(r.length === 1 && r[0].id === '1475361', r.map(m => m.id).join());
});
t('filters: models you may sell prints of have a licence that allows it and no extra terms', () => {
  const r = pick({ b: 'wiol1', sell: true });
  ok(r.length === 3 && r.every(m => LICENSES[m.lic].sell && !m.terms), r.map(m => m.id + ' ' + m.lic).join());
  ok(!r.some(m => m.id === '1439970'), 'a CC BY-SA model whose author asks to be contacted before selling is left out');
  ok(!pick({ b: 'heltecv3', sell: true }).length, 'no Heltec V3 case may be sold without asking');
});
t('filters: outdoors shows only outdoor models, indoors hides them', () => {
  ok(pick({ b: 'rak4631', out: true }).every(m => m.out) && pick({ b: 'rak4631', out: true }).length >= 3);
  ok(pick({ b: 'rak4631' }).every(m => !m.out));
});
t('filters: GPS and SMA mean room for them', () => {
  ok(pick({ b: 't114', gps: true, sma: true }).every(m => m.gps && m.sma));
});
t('results come most printed first', () => {
  const r = pick({ b: 'heltecv3' });
  ok(r.every((m, i) => !i || r[i - 1].makes >= m.makes), r.map(m => m.makes).join());
});

// --- The page ------------------------------------------------------------------------------------------------
t('a board from the planner’s link lists its cases with licences in plain words', () => {
  go('#b=t114');
  const h = html('#list');
  ok(h.includes('https://www.printables.com/model/982046'), 'link');
  ok(/You may not sell prints/.test(h) && /You may sell prints/.test(h), 'licence words');
  ok(/Posted prints: 47/.test(h), 'makes');
});
t('a board with no models in the catalog points to the generator', () => {
  go('#b=ebytes3');
  ok(/#gen/.test(html('#list')) && !/printables\.com\/model/.test(html('#list')), html('#list'));
});
t('a ready-made device says it comes in its own case', () => {
  go('#b=t1000e');
  ok(/own case/.test(html('#list')), html('#list'));
});
t('no match for the chosen kit says which condition to drop', () => {
  go('#b=t3s3&bat=2x18650');
  ok(/No model/.test(html('#list')), html('#list'));
});
t('the generator takes the board chosen above when it has its sizes', () => {
  go('#b=heltecv4');
  ok(el('gl').value == 51.7 && el('gw').value == 25.4, el('gl').value + ' ' + el('gw').value);
});
t('the download buttons save the base and the lid as STL', () => {
  go('#b=heltecv3'); SAVED.length = 0;
  fire('click', '#dlBase'); fire('click', '#dlLid');
  ok(SAVED.length === 2, SAVED.length);
  ok(SAVED[0].name === 'case-heltecv3-base.stl' && SAVED[1].name === 'case-heltecv3-lid.stl', SAVED.map(s => s.name).join());
  ok(SAVED[0].parts[0].length > 84, 'bytes');
});
t('a changed size goes into the link and back', () => {
  go('#b=heltecv3'); typeIn('genForm', 'gl', 55);
  ok(/gl=55/.test(location.hash), location.hash);
  go(location.hash); ok(el('gl').value == 55, el('gl').value);
});
t('an impossible setting shows the reason and no download', () => {
  go('#b=heltecv3&guz=40');
  ok(/USB/.test(html('#genErr')), html('#genErr'));
  ok(el('dlBase').disabled === true, 'download disabled');
});
t('the battery menu keeps its order: any first, then flat, one, two cells', () => {
  go('#b=heltecv3');
  const vals = [...html('#bat').matchAll(/value="([^"]*)"/g)].map(m => m[1]);
  ok(vals.join() === ',lipo,18650,2x18650,21700', vals.join());
});
t('a board size source is in the page\u2019s language', () => {
  RH.lang = 'ru';
  try { go('#b=t114'); ok(/даташит Heltec/.test(html('#gpSrc')) && !/datasheet/.test(html('#gpSrc')), html('#gpSrc')); }
  finally { RH.lang = 'en'; }
});
t('a size out of range is marked', () => {
  go('#b=heltecv3'); typeIn('genForm', 'gl', 900);
  ok(el('gl').getAttribute('aria-invalid') === 'true', 'aria-invalid');
});

// Review of the cases branch.
t('a field that follows another value shows what the model uses once that value changes', () => {
  go('#b=heltecv3'); typeIn('genForm', 'gh', 20);
  ok(el('guz').value === String(genVals().guz), el('guz').value + ' vs ' + genVals().guz);
  typeIn('genForm', 'gl', 30);
  ok(el('gwx').value === String(genVals().gwx) && el('gww').value === String(genVals().gww), el('gwx').value + ' ' + el('gww').value);
});
t('the field being typed in keeps what was typed', () => {
  go('#b=heltecv3'); typeIn('genForm', 'gh', '2.');
  ok(el('gh').value === '2.', el('gh').value);
});
t('parts on foam tape stay under the lid’s lip', () => {
  const m = caseModel(P({ tape: 1 }));
  ok(Math.abs(m.inner.h - (10.2 + 1 + 1)) < 1e-9, m.inner.h);
  ok(m.at.lip.z0 - 2 >= 10.2 + 1 + 1 - 1e-9, m.at.lip.z0);
  go('#b=heltecv3');
  ok(genVals().gtape === 1, genVals().gtape);
  ok(/× 12[.,]2 mm/.test(html("#genOut")), html("#genOut"));
});
t('the default USB slot height counts the foam tape', () => {
  go('#b=heltecv3');
  ok(genVals().guz === 1 + 10.2 / 2, genVals().guz);
});
t('too little room for the divider is an error, not a broken file', () => {
  go('#b=heltecv3&gh=2&gb=own&gbh=2&gtop=0&gtape=0&gu=0');
  ok(/divider/.test(html('#genErr')), html('#genErr'));
  ok(el('dlBase').disabled === true, 'download disabled');
});
t('a link with built-in object names falls back to the defaults', () => {
  go('#b=heltecv3&bat=toString'); ok(S.bat === '', S.bat);
  go('#b=constructor'); ok(S.b === 'heltecv3', S.b);
  go('#b=heltecv3&gp=constructor&gb=toString'); const v = genVals();
  ok(v.gp === 'heltecv3' && v.gb === 'none', v.gp + ' ' + v.gb);
  ok(!/NaN|—/.test(html('#genOut')), html('#genOut'));
});
const svgBox = () => { const h = html('#genFig'), m = h.match(/viewBox="0 0 (\d+) (\d+)"/); return { w: +m[1], h: +m[2], svg: h }; };
t('the drawing holds the end view when the box is wider than long', () => {
  go('#b=heltecv3&gb=own&gbl=50&gbw=50');
  const b = svgBox();
  for (const r of b.svg.matchAll(/<rect class="[^"]*" x="([-\d.]+)" y="[-\d.]+" width="([\d.]+)"/g)) ok(+r[1] + +r[2] <= b.w + 0.5, `rect to ${+r[1] + +r[2]} past ${b.w}`);
});
t('the end view of a tall narrow box stays a sane height', () => {
  go('#b=heltecv3&gl=10&gw=10&gh=60&gtop=20&gu=0');
  ok(svgBox().h <= 700, svgBox().h);
});
t('the Printables licence names no link and makes no claim it does not make', () => {
  go('#b=heltecv3');
  const card = modelCard(MODELS.find(m => m.lic === 'SDFL'), BOARDS[0]);
  ok(!/printables\.com\/model"/.test(card), 'no link to the browse page');
  ok(!/Name the author/.test(card), 'no credit claim');
});
t('an invalid field points to the error that explains it', () => {
  go('#b=heltecv3&gl=5');
  ok(el('gl').getAttribute('aria-describedby') === 'genErr', el('gl').getAttribute('aria-describedby'));
  go('#b=heltecv3');
  ok(el('gl').getAttribute('aria-describedby') === null, 'cleared');
});
t('a range in an error uses a real minus', () => {
  go('#b=heltecv3&gux=99');
  ok(/−50/.test(html('#genErr')), html('#genErr'));
});
t('a box that is only too wide is not called too long', () => {
  go('#b=heltecv3&gb=own&gbw=200');
  ok(/long or wide/.test(html('#genNotes')), html('#genNotes'));
});
t('the model card says notes, not needs', () => {
  go('#b=heltecv3');
  ok(!/Needs: /.test(html('#list')), 'no Needs:');
});
t('no watt word that reads as a slur', () => {
  ok(!/ватн/i.test(JSON.stringify([N, MODELS, D])), 'ватн');
});
t('every preset that names a source links it', () => {
  const bad = Object.entries(PRESETS).filter(([, p]) => p.src && !p.url).map(([k]) => k);
  ok(!bad.length, bad.join());
});
t('the Ukrainian page calls prints something people say', () => {
  ok(!/відбит/.test(JSON.stringify([LICENSES, D, BAT_FILTER])) && !/відбит/.test(licWords(MODELS[0]) + modelCard(MODELS[0], BOARDS[0])), 'відбитки');
});
t('the page calls the node planner by the name the hub gives it', () => {
  // tools.json: ru «Конструктор узла», uk «Конструктор вузла».
  ok(/конструктора узла/.test(D.ab1.ru) && /конструктора вузла/.test(D.ab1.uk), D.ab1.ru + ' / ' + D.ab1.uk);
  ok(!/планировщик|планувальник/i.test(JSON.stringify(D)), 'планировщик / планувальник');
});
t('the Russian generator row names the plastic it uses, not «пластика»', () => {
  RH.lang = 'ru';
  try {
    go('#b=heltecv3');
    ok(/<dt>Расход пластика при сплошной печати<\/dt>/.test(html('#genOut')), html('#genOut'));
  } finally { RH.lang = 'en'; go('#b=heltecv3'); }
});


t('the where-it-lives group is one Tab stop and is named by its legend', () => {
  go('#b=t114');
  const h = html('#use'), stops = (h.match(/tabindex="0"/g) || []).length, rest = (h.match(/tabindex="-1"/g) || []).length;
  ok(stops === 1 && rest === 1 && /aria-checked="true" tabindex="0"/.test(h), h.slice(0, 300));
  ok(/<legend[^>]*id="useLg"[^>]*>[\s\S]*id="use" role="radiogroup" aria-labelledby="useLg"/.test(readFile('pages/meshtastic-cases/body.html')), 'aria-labelledby');
});

t('every board we made a case for points to it, other boards do not', () => {
  for (const m of OWN.filter(x => x.board)) {
    go(`#b=${m.board}`);
    ok(html('#list').includes(`<a href="#own" data-go="own" data-own="${m.id}">`), m.id + ': ' + html('#list').slice(0, 300));
  }
  go('#b=tracker');
  ok(!/data-go="own"/.test(html('#list')), 'only for its own board');
});
t('each of our cases lists every file as a download with its size', () => {
  for (const m of OWN) {
    go(`#b=tracker&own=${m.id}`);
    const h = html('#ownFiles');
    ok(m.files.length >= 5, m.id);
    for (const f of m.files) ok(h.includes(`<a href="/hub/models/${f.file}" download="${f.file}">`), f.file);
    for (const f of m.files) ok(f.file.startsWith(m.slug + '-'), f.file);
  }
  go('#b=tracker&own=s3e22');
  const h = html('#ownFiles');
  ok(/>STL, 446 KB</.test(h) && />STL, 1\.2 MB</.test(h), h.slice(0, 600));
});
t('the file sizes and table words follow the page language', () => {
  RH.lang = 'uk';
  try {
    go('#b=tracker&own=s3e22');
    const h = html('#ownFiles');
    ok(/>STL, 446 КБ</.test(h) && /<th scope="row">Кришка<\/th>/.test(h), h.slice(0, 600));
    // The stub's fmt is String(n), so only the unit word shows the language here; the browser check covers the comma.
    ok(/^75 × 78 × 15\.5 мм$/.test(RH.$('#ownSize').textContent), RH.$('#ownSize').textContent);
    ok(RH.$('#ownGrams').textContent === 'близько 33 г PETG', RH.$('#ownGrams').textContent);
  } finally { RH.lang = 'en'; go('#b=heltecv3'); }
});
t('the pictures and words follow the picked case and the page language', () => {
  RH.lang = 'ru';
  try {
    for (const m of OWN) {
      go(`#b=tracker&own=${m.id}`);
      ['closed', 'open', 'exploded', 'print'].forEach((v, i) => {
        ok(RH.$('#oi' + (i + 1)).src === `/hub/models/${m.slug}-${v}.png`, m.id + ' src ' + v);
        ok(RH.$('#oi' + (i + 1)).alt === m.alts[i].ru, m.id + ' alt ' + v);
      });
      ok(m.caps.length === 3 && m.caps.every((c, i) => RH.$('#oc' + (i + 2)).textContent === c.ru), m.id + ' captions');
      ok(RH.$('#ownH').textContent === m.title.ru && RH.$('#ownLede').textContent === m.lede.ru, m.id + ' title');
      ok((html('#ownNeeds').match(/<li>/g) || []).length === m.needs.length, m.id + ' needs');
      ok((html('#ownSteps').match(/<li>/g) || []).length === m.steps.length, m.id + ' steps');
      ok(RH.$('#ownWarn').hidden === !m.warn, m.id + ' warning box');
      ok(RH.$('#ownState').textContent === m.state.ru, m.id + ' state');
    }
  } finally { RH.lang = 'en'; go('#b=heltecv3'); }
});
t('the case picker has one button per case, the shown one checked and the only tab stop', () => {
  go(`#b=tracker&own=${OWN[OWN.length - 1].id}`);
  const h = html('#ownPick');
  ok((h.match(/role="radio"/g) || []).length === OWN.length, h.slice(0, 300));
  ok((h.match(/aria-checked="true" tabindex="0"/g) || []).length === 1, h.slice(0, 300));
  ok(h.includes(`data-own="${OWN[OWN.length - 1].id}" aria-checked="true"`), 'the picked one is checked');
  ok(RH.$('#ownPick').hidden === (OWN.length < 2), 'hidden only with a single case');
  ok(/id="ownPick" role="radiogroup"/.test(readFile('pages/meshtastic-cases/body.html')), 'radiogroup');
});
t('with no case picked, the board shows its own case, else the first one', () => {
  for (const m of OWN.filter(x => x.board)) {
    go(`#b=${m.board}`);
    ok(RH.$('#ownH').textContent === m.title.en, m.id);
  }
  go('#b=tracker');
  ok(RH.$('#ownH').textContent === OWN[0].title.en, 'first');
  go('#b=tracker&own=nonsense');
  ok(RH.$('#ownH').textContent === OWN[0].title.en, 'an unknown case falls back to the first');
});
t('our cases carry their licence in plain words', () => {
  ok(/CC BY-NC 4\.0/.test(D.ownLic.en) && /продавать/.test(D.ownLic.ru) && /продавати/.test(D.ownLic.uk), D.ownLic.ru);
  ok(['en', 'ru', 'uk'].every(k => D.ownLic[k].includes('href="/hub/models/license.txt"')), 'licence file link');
});

print(fails ? `${fails} failed` : 'all passed');
if (fails) throw new Error(`${fails} failed`);
