// Headless tests for the antenna calculator. Run: sh scripts/test_antenna.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const near = (a, b, tol, what = '') => ok(Math.abs(a - b) <= tol, `${what}: ${a} is not ${b} ± ${tol}`);
const go = h => { location.hash = h; fire('hashchange'); };
const html = sel => String(RH.$(sel).innerHTML);
const el = id => { const e = RH.$('#' + id); e.id = id; return e; };
// A field inside the main form, and one with its own listener
const type = (id, v) => { const e = el(id); e.value = String(v); fire('input', '#form', { target: e }); };
const typeOwn = (id, v) => { const e = el(id); e.value = String(v); fire('input', '#' + id, { target: e }); };
const bodyRows = sel => html(sel).split('<tr').slice(2);
const whip = mm => { typeOwn('wl', mm); return bodyRows('#whipOut'); };

// Band detection: the band windows overlap, so the nearest band must win, not the first one in the list.
t('a 78 mm quarter-wave whip is for 915 MHz, not 868', () => {
  go(''); const r = whip(78)[0];
  ok(/915 MHz/.test(r) && !/868 MHz/.test(r), r);
});
t('a 303 mm half-wave whip is for 470–510 MHz, not 433, and shows no "-0%"', () => {
  go(''); const r = whip(303)[1];
  ok(/470–510 MHz/.test(r) && !/433 MHz/.test(r), r);
  ok(!/\(-?\+?0%\)/.test(r), r);
});
t('between 433 and 470–510 the nearer band wins', () => {
  go(''); const r = whip(313)[1]; // resonates near 455 MHz: 433 is +3%, 470–510 is -3%
  ok(/470–510 MHz/.test(r) && /\(-3%\)/.test(r), r);
});
t('a length that fits no band shows a dash and no highlight', () => {
  go(''); const rs = whip(110); // about 640, 1290 and 1610 MHz
  for (const r of rs) ok(/>—<\/td>/.test(r) && !/pick/.test(r), r);
});
t('a whip inside a band is highlighted without an offset', () => {
  go(''); const r = whip(78)[0];
  ok(/class="pick"/.test(r) && !/%\)/.test(r), r);
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
