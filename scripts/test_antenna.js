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

// SWR read through a cable: the reflection passes the cable twice, so the return loss at the antenna is the
// measured one less twice the cable loss.
const cable = (name, m) => { const c = el('swc'); c.value = name; fire('change', '#swc', { target: c }); typeOwn('swl', m); };
const atAntenna = (sw, name, m) => {
  const A = coaxLoss(COAX.find(x => x.name === name), S.f) * m / 100;
  const g = (sw - 1) / (sw + 1) * 10 ** (A / 10);
  return { A, g, s: (1 + g) / (1 - g) };
};
t('the SWR panel lists the cables from shared/cables.js', () => {
  go(''); for (const c of COAX) ok(html('#swc').includes(c.name), c.name);
});
t('without a cable the SWR panel reads as before', () => {
  go(''); cable('', 5); typeOwn('sw', 1.5);
  ok(!/at the antenna/i.test(html('#swrOut')), html('#swrOut'));
  ok(/Good match/.test(html('#swrNote')) && /Power reaching the antenna/.test(html('#swrOut')));
});
t('through 5 m of RG-58 the SWR at the antenna is worse than the meter shows', () => {
  go(''); cable('RG-58', 5); typeOwn('sw', 1.5);
  const a = atAntenna(1.5, 'RG-58', 5);
  ok(a.s > 1.7 && a.s < 1.85, String(a.s));
  ok(/SWR at the antenna/.test(html('#swrOut')) && html('#swrOut').includes(a.s.toFixed(2)), html('#swrOut'));
  ok(html('#swrOut').includes('1.50'), 'the measured SWR is shown next to it');
  ok(html('#swrOut').includes(a.A.toFixed(2)), 'cable loss');
  ok(/flatters/i.test(html('#swrNote')), html('#swrNote'));
});
t('power reaching the antenna counts the cable loss', () => {
  go(''); cable('RG-58', 5); typeOwn('sw', 1.5); const a = atAntenna(1.5, 'RG-58', 5);
  ok(html('#swrOut').includes((100 * (1 - a.g ** 2) * 10 ** (-a.A / 10)).toFixed(1) + '%'), html('#swrOut'));
});
t('the verdict is for the antenna, not for the meter', () => {
  go(''); cable('', 5); typeOwn('sw', 1.9); ok(/Fine for LoRa/.test(html('#swrNote')), html('#swrNote'));
  cable('RG-58', 5); ok(/Worth fixing/.test(html('#swrNote')), html('#swrNote'));
});
t('the cable loss follows the frequency above', () => {
  go('#f=868'); cable('RG-58', 5); typeOwn('sw', 1.5);
  ok(html('#swrOut').includes(atAntenna(1.5, 'RG-58', 5).s.toFixed(2)), html('#swrOut'));
});
t('a reading worse than an open antenna through this cable says the fault is nearer the meter', () => {
  go(''); cable('RG-174', 30); typeOwn('sw', 1.5);
  ok(/connector|adapter/i.test(html('#swrNote')), html('#swrNote'));
  ok(!/NaN|Infinity|undefined/.test(html('#swrOut') + html('#swrNote')), html('#swrOut'));
});
t('the help text says the cable loss counts twice', () => {
  for (const l of ['en', 'ru', 'uk']) ok(/twice|дважды|двічі/.test(D.ab1[l]), l);
});

// Out-of-range numbers: the field is marked with its limits, and the panel says which values its result is for.
const err = id => RH.$('#' + id + 'Err');
const isBad = id => el(id).getAttribute('aria-invalid') === 'true' && err(id).hidden === false;
const isGood = id => el(id).getAttribute('aria-invalid') === null && err(id).hidden === true;
const errText = id => String(err(id).textContent);
t('a frequency out of range is marked with its limits, and the cut list says what it is for', () => {
  go(''); type('f', 3000);
  ok(isBad('f'), 'not marked'); ok(/100/.test(errText('f')) && /2500/.test(errText('f')), errText('f'));
  ok(S.f === DEFAULTS.f, 'state kept');
  ok(/not for what you typed/i.test(html('#stale')) && /433\.875 MHz/.test(html('#stale')), html('#stale'));
  type('f', 868); ok(isGood('f'), 'still marked'); ok(html('#stale') === '', html('#stale')); ok(S.f === 868);
});
t('the λ and k notes under a marked field are hidden, not left showing the old value', () => {
  go(''); type('f', 3000); ok(RH.$('#fnote').hidden === true, 'λ note shown');
  type('f', 433); ok(RH.$('#fnote').hidden === false, 'λ note gone for good');
  type('d', 30); ok(RH.$('#knote').hidden === true, 'k note shown');
  type('d', 1); ok(RH.$('#knote').hidden === false, 'k note gone for good');
});
t('an emptied field is marked too', () => {
  go(''); type('f', ''); ok(isBad('f') && /type a number/i.test(errText('f')), errText('f'));
});
t('the diameter limit follows the frequency', () => {
  go(''); type('d', 30); ok(isBad('d') && /0\.2/.test(errText('d')) && /25/.test(errText('d')), errText('d'));
  go('#f=2400'); type('d', 10); ok(isBad('d') && /6\.2/.test(errText('d')), errText('d')); ok(S.d === 2);
  ok(/2\.0 mm/.test(html('#stale')), html('#stale'));
  go('#f=433&d=20'); type('f', 2400); ok(isBad('d'), 'a thick tube at the new frequency');
  ok(/6\.2 mm/.test(html('#stale')), html('#stale'));
  type('f', 433); ok(isGood('d') && S.d === 20, 'fine again at 433 MHz');
});
t('segments and velocity factor out of range are marked for the coaxial collinear', () => {
  go('#t=coco'); type('seg', 20);
  ok(isBad('seg') && /\b2\b/.test(errText('seg')) && /12/.test(errText('seg')), errText('seg'));
  ok(S.seg === 4 && /4 segments/.test(html('#stale')), html('#stale'));
  type('vf', 0.3); ok(isBad('vf') && /0\.5/.test(errText('vf')), errText('vf'));
  type('seg', 6); type('vf', 0.8); ok(isGood('seg') && isGood('vf') && html('#stale') === '', html('#stale'));
});
t('an SWR reading out of range is marked, and the figures say which reading they are for', () => {
  go(''); cable('', 5); typeOwn('sw', 1.5); typeOwn('sw', 0.5);
  ok(isBad('sw') && /\b1\b/.test(errText('sw')), errText('sw'));
  ok(/not for what you typed/i.test(html('#swrStale')) && /SWR 1\.50/.test(html('#swrStale')), html('#swrStale'));
  typeOwn('rl', 0); ok(isBad('rl'), 'return loss 0'); typeOwn('rp', 100); ok(isBad('rp'), 'reflected 100%');
  typeOwn('sw', 2); ok(isGood('sw') && isGood('rl') && isGood('rp'), 'marks left'); ok(html('#swrStale') === '', html('#swrStale'));
});
t('editing the cable keeps a marked SWR reading as typed', () => {
  go(''); cable('', 5); typeOwn('sw', 1.5); typeOwn('sw', 0.5); cable('RG-58', 5);
  ok(isBad('sw') && String(el('sw').value) === '0.5', String(el('sw').value));
  ok(/SWR 1\.50/.test(html('#swrStale')), html('#swrStale'));
  go(''); ok(isGood('sw') && +el('sw').value === 1.5, 'a new link takes the last good reading back');
});
t('a cable length out of range is marked', () => {
  go(''); cable('RG-58', 5); typeOwn('swl', 500);
  ok(isBad('swl') && /100/.test(errText('swl')), errText('swl')); ok(/5 m/.test(html('#swrStale')), html('#swrStale'));
  typeOwn('swl', 10); ok(isGood('swl') && html('#swrStale') === '');
});
t('a whip length out of range is marked, and the table says which length it is for', () => {
  go(''); typeOwn('wl', 82); typeOwn('wl', 5);
  ok(isBad('wl') && /10/.test(errText('wl')) && /3000/.test(errText('wl')), errText('wl'));
  ok(/82 mm/.test(html('#whipStale')), html('#whipStale'));
  typeOwn('wl', 78); ok(isGood('wl') && html('#whipStale') === '');
});
t('reset, a new link and a region pick clear the marks', () => {
  go(''); type('f', 3000); fire('click', '#reset'); ok(isGood('f') && html('#stale') === '', 'reset');
  type('f', 3000); go('#t=dipole'); ok(isGood('f'), 'link');
  type('f', 3000); const r = el('region'); r.value = 'EU_868'; fire('change', '#form', { target: r });
  ok(isGood('f') && S.f === +defaultFreq('EU_868').toFixed(3), 'region: ' + S.f);
});

// Review fixes. Links from before the diameter field carried a shortening factor k (k=, 0.85–1).
const knote = () => String(RH.$('#knote').textContent);
t('an old link with k= keeps its shortening factor as a diameter', () => {
  go('#f=868&t=dipole&k=0.95');
  near(kFor(lam(868), S.d), 0.95, 0.0005, 'k from the diameter');
  ok(/0\.95/.test(knote()), knote());
  render(); ok(!/(^|[#&])k=/.test(location.hash) && /(^|[#&])d=/.test(location.hash), location.hash);
});
t('an old k no diameter in range gives is taken as near as it goes, and the note says so', () => {
  go('#f=868&t=dipole&k=0.98'); ok(S.d === 0.2, String(S.d));
  ok(/0\.98/.test(knote()) && /0\.2 mm/.test(knote()), knote());
  ok(/thinner/.test(knote()), knote());
  go('#f=868&t=dipole&k=0.85'); ok(S.d === dMax(868), String(S.d)); ok(/0\.85/.test(knote()) && /thicker/.test(knote()), knote());
  go('#f=868&t=dipole&k=0.9'); near(kFor(lam(868), S.d), 0.9, 0.0005, 'k = 0.9 fits the diameter range');
});
t('a link with both k and d takes d, and the old-k note goes once the diameter is edited', () => {
  go('#f=868&k=0.9&d=3'); ok(S.d === 3, String(S.d)); ok(!/link/.test(knote()), knote());
  go('#f=868&k=0.95'); type('d', 2); ok(!/link/.test(knote()), knote());
});
// SWR read through a lossy cable: twice the cable loss hides the reflection, so a small meter error is a large one
// at the antenna.
t('through a long lossy cable the SWR at the antenna is given as a range for ±0.05 on the meter', () => {
  go(''); cable('RG-58', 30); typeOwn('sw', 1.1);
  ok(2 * atAntenna(1.1, 'RG-58', 30).A > 10, 'precondition: more than 10 dB round trip');
  const lo = atAntenna(1.05, 'RG-58', 30).s.toFixed(2), hi = atAntenna(1.15, 'RG-58', 30).s.toFixed(2);
  ok(html('#swrNote').includes(lo) && html('#swrNote').includes(hi), `${lo}–${hi}: ` + html('#swrNote'));
});
t('a meter reading near 1 through a long cable says it cannot tell the match, not "good match"', () => {
  go(''); cable('RG-58', 100); typeOwn('sw', 1);
  ok(!/Good match/.test(html('#swrNote')) && /cannot tell/i.test(html('#swrNote')), html('#swrNote'));
});
t('a reading whose range runs to an open or a short gets no verdict', () => {
  go('#f=868'); cable('RG-58', 30); typeOwn('sw', 1.1);
  ok(atAntenna(1.15, 'RG-58', 30).g >= 1, 'precondition: 1.15 could be an open or a short');
  ok(!/Poor match|Good match|Fine for LoRa|Worth fixing/.test(html('#swrNote')) && /cannot tell/i.test(html('#swrNote')), html('#swrNote'));
  ok(html('#swrNote').includes(atAntenna(1.05, 'RG-58', 30).s.toFixed(2)), html('#swrNote'));
});
t('the old-k note gives the diameter as the field has it', () => {
  go('#f=868&t=dipole&k=0.95'); ok(knote().includes(S.d + ' mm'), S.d + ': ' + knote());
});
t('a short cable gives no range', () => {
  go(''); cable('RG-58', 5); typeOwn('sw', 1.5); ok(!/±0\.05/.test(html('#swrNote')), html('#swrNote'));
});
t('what you lose counts the cable as well as the mismatch', () => {
  go(''); cable('RG-58', 5); typeOwn('sw', 1.5); const a = atAntenna(1.5, 'RG-58', 5);
  ok(/You lose [^<]*in the cable/.test(html('#swrNote')) && html('#swrNote').includes(a.A.toFixed(2) + ' dB in the cable'), html('#swrNote'));
});
t('a segment count that is not a whole number is marked', () => {
  go('#t=coco'); type('seg', 4.5);
  ok(isBad('seg') && /whole/i.test(errText('seg')), errText('seg')); ok(S.seg === 4, String(S.seg));
});

// Audit fixes
const inLang = (l, fn) => { RH.lang = l; try { fn(); } finally { RH.lang = 'en'; } };
t('a link naming an Object property as the type, cable or region falls back to the defaults', () => {
  for (const ty of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    go('#f=433.875&t=' + ty);
    ok(S.t === 'gp', ty + ': ' + S.t);
    ok(html('#notes') !== '' && html('#waves') !== '' && html('#whipOut') !== '', ty + ': a panel is empty');
    ok(/(^|[#&])t=gp(&|$)/.test(location.hash), ty + ': ' + location.hash);
  }
  go('#f=433.875&r=constructor&t=coco&c=constructor');
  ok(S.reg === '' && S.cab === DEFAULTS.cab, S.reg + ' / ' + S.cab);
  ok(!/constructor/.test(location.hash), location.hash);
  go('#f=433.875&r=__proto__&t=coco&c=__proto__'); ok(S.reg === '' && S.cab === DEFAULTS.cab, S.reg + ' / ' + S.cab);
});
t('Russian: a poor match says a large share of the power comes back, not most of it', () => {
  inLang('ru', () => {
    go(''); cable('', 5); typeOwn('sw', 4); const n = html('#swrNote');
    ok(/Плохое согласование/.test(n), n);
    ok(!/большая часть/.test(n) && /значительная часть мощности/.test(n), n);
  });
});
t('Russian: the collinear note counts the segments grammatically for every count', () => {
  inLang('ru', () => {
    for (let n = 2; n <= 12; n++) {
      go('#t=coco&n=' + n); const s = html('#notes');
      ok(!/Все \d+ секци/.test(s) && s.includes(`Все секции, ${n} шт.,`), n + ': ' + s.slice(0, 200));
    }
  });
});
// A link that is saved while the diameter field is marked too thick for the frequency must open to the same page.
const page = () => html('#cut') + html('#lenBig') + html('#fig') + html('#whipOut');
t('a link saved with a diameter too thick for the new frequency opens to the same cut list', () => {
  go('#f=868&t=gp&d=10'); type('f', 2400); ok(isBad('d'), 'precondition: the diameter is marked');
  const shown = page(), h = location.hash;
  go(h); ok(page() === shown, `${h}\n${shown}\n${page()}`);
  ok(isGood('d') && html('#stale') === '', 'the link opens without a mark');
});
t('the same holds at every frequency a 25 mm tube is too thick for', () => {
  for (const ty of ['gp', 'dipole', 'jpole', 'coco']) {
    for (let f = 600; f <= 2500; f += 17.3) {
      go(`#f=433&t=${ty}&d=25`); type('f', +f.toFixed(1));
      const shown = page(), h = location.hash;
      go(h); ok(page() === shown, `${ty} ${h}`);
    }
  }
  go('#f=433&t=gp&d=20'); type('f', 2400); type('f', 433); ok(S.d === 20 && /(^|[#&])d=20(&|$)/.test(location.hash), location.hash);
});
// J-pole spacing and tap: L. B. Cebik, "The J-pole, part 3", table 2: 3/8 in elements at 146 MHz, centre-to-centre
// spacing 1, 2, 3 and 4 in, standard feed tap 1.20, 1.50, 1.95 and 2.80 in above the shorting bar.
const INCH = 25.4;
t('the J-pole spacing is centre to centre and leaves a gap of at least two diameters', () => {
  for (const [h, dd] of [['#f=869.525&r=EU_868&t=jpole&d=6', 6], ['#f=433.875&r=EU_433&t=jpole&d=12', 12], ['#f=2420.719&r=LORA_24&t=jpole', 2], ['#f=868&t=jpole&d=4', 4]]) {
    go(h); ok(part('D') >= 3 * dd - 1e-9, `${h}: D ${part('D')} for ${dd} mm`);
  }
  go('#f=433.875&t=jpole&d=2'); near(part('D'), lam(433.875) / 80, 0.01, 'thin wire keeps λ/80');
  ok(/centre to centre/.test(html('#cut')), html('#cut'));
  inLang('ru', () => { go('#t=jpole'); ok(/между осями/.test(html('#cut')), html('#cut')); });
  inLang('uk', () => { go('#t=jpole'); ok(/між осями/.test(html('#cut')), html('#cut')); });
});
t('the J-pole starting tap follows the spacing as in Cebik’s models', () => {
  const l146 = lam(146) / INCH; // λ at 146 MHz in inches
  go('#f=146&t=jpole&d=2'); near(part('D') / INCH, l146 / 80, 0.01, 'D at λ/80');
  near(part('C') / INCH, 1.2 + 0.3 * (l146 / 80 - 1), 0.02, 'C at λ/80 spacing');
  go(`#f=146&t=jpole&d=${(2 * INCH / 3).toFixed(4)}`); near(part('D') / INCH, 2, 0.001, 'D at 2 in');
  near(part('C') / INCH, 1.5, 0.01, 'C at 2 in');
  // At λ/80 spacing the tap is the same fraction of λ on every band: about λ/67, 10.3 mm at 433 MHz
  go('#f=433.875&t=jpole'); near(part('C'), lam(433.875) * (1.2 + 0.3 * (l146 / 80 - 1)) / l146, 0.02, 'C at 433 MHz, 2 mm wire');
  near(part('C'), 10.3, 0.1, 'C at 433 MHz');
});
t('a J-pole spaced wider than Cebik’s models says to start the tap at C and move it up', () => {
  go('#f=433.875&t=jpole'); ok(!/wider than/i.test(html('#notes')), html('#notes'));
  go('#f=2400&t=jpole&d=6'); ok(part('D') > lam(2400) / 20, 'precondition: wider than λ/20');
  ok(/wider than/i.test(html('#notes')) && /move it up/i.test(html('#notes')), html('#notes'));
  near(part('C'), 2.8 / (lam(146) / INCH) * lam(2400), 0.05, 'C holds at the widest modelled spacing');
  ok(!/NaN|undefined/.test(html('#cut') + html('#notes')), html('#cut'));
});

t('a frequency in UA_868 finds that region, which only firmware 2.7 has', () => { ok(regionsAt(868.3).includes('UA_868'), regionsAt(868.3).join()); });

t('the antenna type group is one Tab stop and is named by its legend', () => {
  const h = html('#types'), stops = (h.match(/tabindex="0"/g) || []).length, rest = (h.match(/tabindex="-1"/g) || []).length;
  ok(stops === 1 && rest === Object.keys(TYPES).length - 1 && /aria-checked="true" tabindex="0"/.test(h), h.slice(0, 300));
  ok(/<legend[^>]*id="typeL"[^>]*>[\s\S]*id="types" role="radiogroup" aria-labelledby="typeL"/.test(readFile('pages/lora-antenna-calculator/body.html')), 'aria-labelledby');
});


t('the default frequency is the stable 2.7 one, as in the channel calculator; a 2.8-only region uses 2.8', () => {
  const f27 = c => radioPlan({ fw: '27', region: c, usePreset: true, preset: REGION[c].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
  for (const c of ['PH_868', 'LORA_24']) ok(defaultFreq(c) === f27(c), c + ': ' + defaultFreq(c) + ' vs ' + f27(c));
  const only28 = REGIONS.find(r => r.since);
  ok(only28 && isFinite(defaultFreq(only28.code)), 'a 2.8-only region still has a frequency');
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
