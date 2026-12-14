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
t('a built-in battery smaller than the sizing is flagged', () => {
  plan('EU_433', 'tracker', 'ready'); eq(text('#verdict'), 'LILYGO T-Echo');
  ok(/callout warn/.test(html('#powres')) && /850/.test(html('#powres')) && /1[,. ]?500/.test(html('#powres')), html('#powres'));
});
t('a built-in battery big enough is not flagged', () => {
  plan('EU_868', 'tracker', 'ready'); S.pick = 'pocketv3'; render(); eq(text('#verdict'), 'RAK WisMesh Pocket V3');
  ok(!/callout warn/.test(html('#powres')), html('#powres'));
  plan('EU_868', 'solar', 'kit'); ok(!/callout warn/.test(html('#powres')), 'no built-in battery');
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
