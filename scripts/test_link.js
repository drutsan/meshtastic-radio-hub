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

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
