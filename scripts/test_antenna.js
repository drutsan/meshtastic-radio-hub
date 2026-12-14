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

// Shortening factor from the conductor diameter (ARRL Antenna Book formula) instead of a fixed 0.95.
const arrl = (l, d) => 1 - 0.2250706 / (Math.log(l / (2 * d)) - 0.429451);
const lam = f => 299.792458 / f * 1000; // mm
const part = id => design().parts.find(p => p.id === id).len;
t('k matches the textbook range: 0.98 for d = 0.00001 λ, 0.94 for d = 0.008 λ', () => {
  near(kFor(1000, 0.01), 0.98, 0.005, 'thin');
  near(kFor(1000, 8), 0.94, 0.005, 'thick');
});
t('a ground plane radiator follows the diameter: 1 mm at 433 MHz, 10 mm tube at 868 MHz', () => {
  go('#f=433&t=gp&d=1'); near(part('A'), 0.25 * lam(433) * arrl(lam(433), 1), 0.05, '1 mm');
  near(arrl(lam(433), 1), 0.9585, 0.001, 'k for 1 mm at 433');
  go('#f=868&t=gp&d=10'); near(part('A'), 0.25 * lam(868) * arrl(lam(868), 10), 0.05, '10 mm');
  near(arrl(lam(868), 10), 0.907, 0.001, 'k for 10 mm at 868');
});
t('the default conductor is 2 mm wire, close to the old 0.95 at 433 MHz', () => {
  go(''); ok(S.d === 2, String(S.d));
  near(part('A') / (0.25 * lam(S.f)), 0.952, 0.001, 'k');
  ok(/k = 0\.952/.test(String(RH.$('#knote').textContent)), String(RH.$('#knote').textContent));
});
t('the diameter goes in the link; out-of-range values in the link are ignored', () => {
  go('#d=1.5'); ok(S.d === 1.5); render(); ok(/(^|[#&])d=1\.5(&|$)/.test(location.hash), location.hash);
  go('#d=99'); ok(S.d === 2); go('#d=0.05'); ok(S.d === 2);
});
t('a tube thicker than λ/20 does not break the formula', () => {
  go('#f=2400&d=20'); ok(S.d === 2, 'the link takes at most λ/20: ' + S.d);
  go('#f=433&t=dipole&d=20'); ok(S.d === 20); type('f', 2400);
  ok(S.f === 2400 && isFinite(part('A')) && part('A') > 0.25 * lam(2400) * 0.87, String(part('A')));
  ok(/λ\/20/.test(String(RH.$('#knote').textContent)), String(RH.$('#knote').textContent));
  ok(!/NaN|undefined/.test(html('#cut') + html('#notes')), html('#cut'));
});
t('the whip table uses the diameter too', () => {
  const at = d => { go('#d=' + d); return +/class="num">(\d+) MHz/.exec(whip(78)[0])[1]; };
  ok(at(1) > at(6), at(1) + ' vs ' + at(6));
});
t('the J-pole matching stub is a quarter-wave of air line, not shortened with the wire', () => {
  go('#f=868&t=jpole&d=10'); const l = lam(868);
  near(part('B'), 0.25 * l * 0.96, 0.05, 'B');
  near(part('A'), 0.5 * l * arrl(l, 10) + 0.25 * l * 0.96, 0.05, 'A');
  go('#f=868&t=jpole&d=1'); near(part('B'), 0.25 * l * 0.96, 0.05, 'B with 1 mm');
  ok(/transmission line|air line|air-spaced/i.test(html('#notes')), html('#notes'));
});
t('the coaxial collinear says to choke the feed and expect less than the ideal gain', () => {
  go('#t=coco'); const n = html('#notes');
  ok(/choke/i.test(n), n);
  ok(/less gain|lower gain|less than the/i.test(n), n);
  ok(!/more gain/i.test(T(TYPES.coco.note)), T(TYPES.coco.note));
  near(part('T'), 0.25 * lam(S.f) * arrl(lam(S.f), S.d), 0.05, 'top whip');
});
t('the help text names the formula and its source', () => {
  for (const l of ['en', 'ru', 'uk']) {
    ok(/ARRL/.test(D.ab1[l]) && /0[.,]2251/.test(D.ab1[l]), l + ': ' + D.ab1[l]);
    ok(/ARRL/.test(D.diaHint[l]), l + ': ' + D.diaHint[l]);
  }
});
t('every antenna type renders without NaN', () => {
  for (const ty of ['gp', 'dipole', 'jpole', 'coco']) {
    go('#t=' + ty);
    for (const s of ['#cut', '#notes', '#fig', '#lenBig']) ok(!/NaN|undefined/.test(html(s)), ty + ' ' + s + ': ' + html(s).slice(0, 200));
  }
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
