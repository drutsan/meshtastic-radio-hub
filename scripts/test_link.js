// Headless tests for the link budget's terrain loss hand-off (tl). Run: sh scripts/test_link.sh (JavaScriptCore).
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
t('tl out of range is ignored', () => { go('#r=UA_433&tl=99'); eq(S.tl, null); go('#r=UA_433&tl=-1'); eq(S.tl, null); go('#r=UA_433&tl='); eq(S.tl, null); });
t('editing the distance drops tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#d'); el.id = 'd'; el.value = '41'; formInput(el); eq(S.tl, null); ok(!/tl=/.test(location.hash)); });
t('editing a height drops tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#hb'); el.id = 'hb'; el.value = '12'; formInput(el); eq(S.tl, null); });
t('editing the frequency or the region drops tl', () => {
  go('#r=UA_433&d=40&tl=7'); const f = RH.$('#f'); f.id = 'f'; f.value = '434'; formInput(f); eq(S.tl, null);
  go('#r=UA_433&d=40&tl=7'); const r = RH.$('#region'); r.id = 'region'; r.value = 'EU_868'; formChange(r); eq(S.tl, null);
});
t('editing the transmit power keeps tl', () => { go('#r=UA_433&d=40&tl=7'); const el = RH.$('#tx'); el.id = 'tx'; el.value = '20'; formInput(el); eq(S.tl, 7); });
t('the hash keeps tl', () => { go('#r=UA_433&d=40&tl=7'); render(); save(); ok(/tl=7/.test(location.hash)); });
t('the margin heading says terrain is included', () => { go('#r=UA_433&d=40&tl=7'); ok(/terrain/i.test(String(RH.$('#marginH').textContent))); go('#r=UA_433&d=40'); ok(/free space/i.test(String(RH.$('#marginH').textContent))); });

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
