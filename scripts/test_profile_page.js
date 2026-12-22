// The path profile page end to end: built-in terrain, upload list, open-sea cells, stray drops, tick labels.
let fails = 0;
const t = (name, fn) => { try { fn(); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); } };
const ok = (c, msg) => { if (!c) throw new Error(msg || 'not ok'); };
const eq2 = (a, b) => ok(JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) + ' != ' + JSON.stringify(b));
const settle = () => { for (let i = 0; i < 200; i++) drainMicrotasks(); };
const html = sel => String(RH.$(sel).innerHTML);
const go = h => { location.hash = h; fire('hashchange'); settle(); };
settle();

t('default path draws from built-in terrain', () => {
  ok(/%/.test(html('#clr')), html('#clr'));
  ok(/<svg/.test(html('#profile')), 'no drawing');
  for (const s of ['#clr', '#verdict', '#stats', '#profile']) ok(!/NaN|undefined/.test(html(s)), s + ': ' + html(s).slice(0, 200));
});
t('a path past the built-in area lists the cells with links and an open-sea button', () => {
  go('#a=49.8397,24.0297&b=50.0614,19.9366&ha=30&hb=30');
  ok(/N50E019/.test(html('#cells')) && /data-sea="N50E019"/.test(html('#cells')), html('#cells').slice(0, 300));
  ok(!/<svg/.test(html('#profile')), 'drew without terrain');
});
t('a path out to open sea draws once its cells are marked as sea', () => {
  go('#a=44.6,33.5&b=43.5,34.5&ha=30&hb=30');
  const cells = [...html('#cells').matchAll(/data-sea="([NS]\d\d[EW]\d{3})"/g)].map(m => m[1]);
  ok(cells.length > 0, 'no sea buttons: ' + html('#cells').slice(0, 200));
  for (const c of cells) fire('click', '#cells', { target: { dataset: { sea: c } } });
  settle();
  ok(/<svg/.test(html('#profile')), html('#verdict'));
});
t('a file dropped anywhere on the page is read, not opened by the browser', () => {
  let prevented = 0;
  const file = { name: 'photo.tif', arrayBuffer: () => Promise.resolve(Uint8Array.of(1, 2, 3, 4, 5, 6, 7, 8).buffer) };
  fire('dragover', 'window', { preventDefault: () => prevented++, dataTransfer: { types: ['Files'] } });
  fire('drop', 'window', { preventDefault: () => prevented++, dataTransfer: { files: [file], types: ['Files'] } });
  settle();
  ok(prevented === 2, 'prevented ' + prevented);
  ok(/photo\.tif/.test(html('#tstatus')), html('#tstatus').slice(0, 200));
});
t('a file the readers cannot handle gets a message in the page language', () => {
  const file = { name: 'big.tif', arrayBuffer: () => Promise.reject(new RangeError('Array buffer allocation failed')) };
  fire('drop', 'window', { preventDefault() {}, dataTransfer: { files: [file] } });
  settle();
  ok(/big\.tif: This file could not be read/.test(html('#tstatus')), html('#tstatus').slice(0, 300));
});
t('a cell file with holes on the path keeps the file picker open for a replacement', () => {
  go('#a=50.06,19.93&b=50.07,19.95&ha=10&hb=10');
  const bytes = new Uint8Array(1201 * 1201 * 2);
  for (let i = 0; i < bytes.length; i += 2) bytes[i] = 0x80;  // big-endian −32768: an SRTM void everywhere
  const file = { name: 'N50E019.hgt', arrayBuffer: () => Promise.resolve(bytes.buffer) };
  fire('drop', 'window', { preventDefault() {}, dataTransfer: { files: [file] } });
  settle();
  ok(/holes/.test(html('#verdict')), html('#verdict').slice(0, 200));
  ok(RH.$('#upload').hidden === false, 'the file picker is hidden');
  ok(/N50E019/.test(html('#cells')) && /holes/.test(html('#cells')), html('#cells').slice(0, 300));
  ok(!/data-sea=/.test(html('#cells')), 'an open-sea button cannot fill holes in a loaded file');
  ok(!/All the terrain/.test(html('#tstatus')), html('#tstatus').slice(0, 300));
});
t('distance ticks on a 200 m path are all different', () => {
  go('#a=48.0,24.0&b=48.0,24.0027&ha=10&hb=10');
  const d = [...html('#profile').matchAll(/<text class="tick"[^>]*text-anchor="middle"[^>]*>([^<]*)</g)].map(m => m[1]);
  ok(d.length >= 3 && new Set(d).size === d.length, JSON.stringify(d));
});
t('a long lowland path shows the P.526 diffraction loss and hands it to the link budget', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  const st = html('#stats'), loss = +(/Diffraction loss[^]*?<dd>([\d.]+) dB/.exec(st) || [])[1];
  ok(loss > 45 && loss < 60, st.slice(0, 400));
  ok(/diffraction loss/i.test(html('#verdict')) && /P\.526/.test(html('#verdict')), html('#verdict'));
  ok(new RegExp('tl=' + loss.toFixed(1) + '$').test(RH.$('#lb').href), RH.$('#lb').href);
  for (const s of ['#verdict', '#stats']) ok(!/knife/i.test(html(s)), s + ': ' + html(s));
});
t('the about text describes the general-path method, not a single knife edge', () => {
  for (const l of ['en', 'ru', 'uk']) ok(/P\.526-16/.test(D.ab1[l]) && /Bullington|Буллинг|Буллінг/.test(D.ab1[l]) && !/single knife-edge|одиночн/.test(D.ab1[l]), l + ': ' + D.ab1[l]);
  const body = read('pages/lora-path-profile/body.html');
  ok(/Bullington/.test(body) && !/single knife-edge/.test(body), 'body.html still describes a single knife edge');
});
t('trees or roofs typed at A lower the ground there and go into the address', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  const g0 = +(/Ground at A · at B<\/dt><dd>([\d.]+) m/.exec(html('#stats')) || [])[1];
  fire('input', '#form', { target: { id: 'ca', value: '20' } });
  settle();
  ok(/(^|[#&])ca=20(&|$)/.test(location.hash), location.hash);
  const st = html('#stats'), m = /Ground at A · at B<\/dt><dd>([\d.]+) m \(surface ([\d.]+) m\)/.exec(st);
  ok(m && Math.abs(+m[1] - (g0 - 20)) < 0.6 && Math.abs(+m[2] - g0) < 0.6, g0 + ' ' + st.slice(0, 500));
  fire('input', '#form', { target: { id: 'ca', value: '' } });
  settle();
  ok(!/ca=/.test(location.hash), 'an empty field is 0: ' + location.hash);
});
t('the trees-or-roofs fields fill from the address and swap with the points', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=12&ca=20&cb=5');
  eq2([RH.$('#ca').value, RH.$('#cb').value], [20, 5]);
  fire('click', '#swap');
  settle();
  eq2([S.ca, S.cb, S.ha, S.hb, RH.$('#ca').value, RH.$('#cb').value], [5, 20, 12, 10, 5, 20]);
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  eq2([RH.$('#ca').value, RH.$('#cb').value], ['', '']);
});
t('the result says the terrain includes trees and buildings and points to the field', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  ok(/trees and buildings/.test(html('#verdict')) && /Trees or roofs here/.test(html('#verdict')), html('#verdict'));
  for (const l of ['en', 'ru', 'uk']) ok(/Trees or roofs here|Деревья или крыши здесь|Дерева чи дахи тут/.test(D.ab2[l]), l + ': ' + D.ab2[l]);
});
// A number outside a field's limits marks the field, says the limits next to it, and the result says it is not for it.
const typeIn = (id, value) => { RH.$('#' + id).value = value; fire('input', '#form', { target: { id, value } }); settle(); };
t('an antenna height out of range is flagged, with its limits, and the result says it is still for the old value', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  typeIn('ha', '600');
  eq2([S.ha, RH.$('#ha').getAttribute('aria-invalid')], [10, 'true']);
  ok(RH.$('#haErr').hidden === false && /0\.5–500 m/.test(html('#haErr')), html('#haErr'));
  ok(/Not recalculated/.test(html('#verdict')) && /Antenna height at A must be 0\.5–500 m; the result is still for 10 m/.test(html('#verdict')), html('#verdict'));
  ok(RH.$('#lbWrap').hidden === true, 'the link-budget hand-off is still offered for the old value');
  typeIn('ha', '20');
  eq2([S.ha, RH.$('#ha').getAttribute('aria-invalid'), RH.$('#haErr').hidden], [20, null, true]);
  ok(!/Not recalculated/.test(html('#verdict')) && RH.$('#lbWrap').hidden === false, html('#verdict'));
});
t('an empty height, a frequency and trees out of range are flagged too', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  typeIn('hb', '');
  typeIn('f', '5000');
  typeIn('cb', '150');
  eq2(['hb', 'f', 'cb'].map(id => RH.$('#' + id).getAttribute('aria-invalid')), ['true', 'true', 'true']);
  ok(/137–1000 MHz/.test(html('#fErr')) && /0–100 m/.test(html('#cbErr')) && /0\.5–500 m/.test(html('#hbErr')), html('#fErr') + html('#cbErr'));
  ok(/Frequency must be 137–1000 MHz; the result is still for 433\.875 MHz/.test(html('#verdict')) && /Trees or roofs at B must be 0–100 m; the result is still for 0 m/.test(html('#verdict')), html('#verdict'));
  typeIn('ca', '');
  ok(RH.$('#ca').getAttribute('aria-invalid') === null, 'an empty trees-or-roofs field is 0, not an error');
});
t('loading another path clears the flags', () => {
  typeIn('ha', '-3');
  go('#a=49.5,34.0&b=49.5,34.83&ha=12&hb=10');
  eq2(['ha', 'hb', 'f', 'cb'].map(id => RH.$('#' + id).getAttribute('aria-invalid')), [null, null, null, null]);
  ok(!/Not recalculated/.test(html('#verdict')), html('#verdict'));
});
// A built-in cell that fails to load is asked for again on the next calculation, not only after a reload.
t('a built-in cell that failed to load is tried again on the next calculation', () => {
  const url = '/hub/terrain/N48E030.bin', asked = () => FETCHES.filter(u => u === url).length;
  FAIL_FETCH.add(url);
  go('#a=48.3,30.2&b=48.6,30.6&ha=10&hb=10');
  ok(/N48E030 could not be loaded/.test(html('#tstatus')) && !/<svg/.test(html('#profile')), html('#tstatus'));
  eq2(asked(), 1);   // a failure does not set off a loop of requests
  typeIn('hb', '11');
  eq2(asked(), 2);
  ok(/could not be loaded/.test(html('#tstatus')), 'still failing: ' + html('#tstatus'));
  FAIL_FETCH.delete(url);
  fire('click', '#tstatus', { target: { dataset: { retry: '' } } });
  settle();
  eq2(asked(), 3);
  ok(/<svg/.test(html('#profile')) && !/could not be loaded/.test(html('#tstatus')), html('#tstatus'));
});
t('a built-in cell that failed to load is land: no open-sea button for it', () => {
  const url = '/hub/terrain/N48E030.bin';
  FAIL_FETCH.add(url);
  go('#a=48.3,30.2&b=48.6,30.6&ha=10&hb=10');
  ok(!/data-sea="N48E030"/.test(html('#cells')), html('#cells'));
  FAIL_FETCH.delete(url);
  fire('click', '#tstatus', { target: { dataset: { retry: '' } } }); settle();
});
t('trees right beside an antenna that block the path are named as the trees, not the ground', () => {
  go('#a=48.3,30.2&b=48.6,30.6&ha=2&hb=10&ca=20');
  ok(/trees or roofs at A block/i.test(html('#verdict')), html('#verdict'));
  go('#a=48.3,30.2&b=48.6,30.6&ha=2&hb=10');
  ok(!/trees or roofs at A block/i.test(html('#verdict')), html('#verdict'));
});
t('the about text names the P.526 correction that makes a ridge cost more than a knife edge', () => {
  for (const l of ['en', 'ru', 'uk']) ok(/10 \+ 0[.,]02/.test(D.ab1[l]), l);
  for (const l of ['en', 'ru', 'uk']) ok(/P\.1812/.test(D.ab2[l]), l);
});
t('short Yandex links get the short-link explanation', () => {
  go('#a=' + encodeURIComponent('https://yandex.ru/maps/-/CDqvVZ2l') + '&b=48.9226,24.7108');
  ok(/[Ss]hort map links/.test(html('#aNote')), html('#aNote'));
});

// Review, December 2026.
t('#k=constructor does not turn a blocked path into a clear one', () => {
  go('#a=50.4501,30.5234&b=50.2547,28.6587&ha=10&hb=10&k=constructor');
  ok(/terrain blocks/.test(html('#verdict')), html('#verdict').slice(0, 200));
  ok(!/NaN/.test(RH.$('#lb').href) && /k = 4\/3/.test(RH.$('#cutHint').textContent), RH.$('#lb').href + ' ' + RH.$('#cutHint').textContent);
});

t('a refused address update never stops the calculation, and the address catches up', () => {
  go('#a=49.5,34.0&b=49.5,34.5&ha=2&hb=57');
  const real = history.replaceState;
  // WebKit throws a SecurityError after 100 replaceState calls in 10 s, as when an arrow key is held on a field.
  history.replaceState = () => { throw new Error('SecurityError: Attempt to use history.replaceState() more than 100 times per 10 seconds'); };
  try { typeIn('ha', '67'); } catch (e) { /* the browser only logs it */ }
  ok(/(^|&)ha=67(&|$)/.test(RH.$('#lb').href.split('#')[1]), 'the result is still for the old height: ' + RH.$('#lb').href);
  ok(/\+52\.?\d* m · \+129/.test(html('#stats')), html('#stats'));
  history.replaceState = real;
  runTimers(2000);
  ok(/(^|[#&])ha=67(&|$)/.test(location.hash), location.hash);
});

t('antennas under trees at both ends: the page offers raising both, not a relay', () => {
  go('#a=51.3,27.0&b=51.3,27.043&ha=5&hb=5&ca=15&cb=15');
  const v = html('#verdict');
  ok(/raising both antennas by [\d.]+ m does/.test(v) && !/relay/.test(v), v);
  ok(/A · B · both<\/dt><dd>over 200 m · over 200 m · \+[\d.]+ m</.test(html('#stats')), html('#stats'));
  go('#a=49.5,34.0&b=49.5,34.5&ha=2&hb=57');
  ok(!/both antennas/.test(html('#verdict')), 'one end is enough here: ' + html('#verdict'));
});

t('antennas under trees on a short path: the trees are named, not the ground', () => {
  go('#a=51.3,27.0&b=51.3,27.043&ha=5&hb=5&ca=15&cb=15');
  ok(/trees or roofs at A block/i.test(html('#verdict')), html('#verdict'));
});
t('ground right beside a mast counts the same as on other path lengths, and the chart marks only counted ground', () => {
  go('#a=48.89719,24.52434&b=49.11837,24.79857&ha=10&hb=10');
  ok(/terrain blocks/.test(html('#verdict')), html('#verdict'));
  go('#a=48.4628,24.1845&b=48.4994,24.2415&ha=2&hb=30');
  ok(/Clear line of sight/.test(html('#verdict')), html('#verdict'));
  ok(!/class="hit"/.test(html('#profile')), (html('#profile').match(/<polyline class="hit"[^>]*>/g) || []).join(' '));
});

t('ground left out beside a mast that rises above the line of sight is mentioned', () => {
  go('#a=48.89719,24.52434&b=49.11837,24.79857&ha=10&hb=10');
  ok(/Within 100 m of B the terrain model rises above the line of sight/.test(html('#verdict')), html('#verdict'));
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  ok(!/Within 100 m/.test(html('#verdict')), html('#verdict'));
});
t('the about text gives the fixed strip beside each antenna', () => {
  for (const l of ['en', 'ru', 'uk']) ok(/100 (m|м)/.test(D.ab1[l]) && !/150 (m|м)/.test(D.ab1[l]), l + ': ' + D.ab1[l]);
  ok(!/1% of the path/.test(read('pages/lora-path-profile/body.html')), 'body.html still says 1% of the path');
});

t('screen readers get one short status line once the typing stops, not the whole result again', () => {
  const body = read('pages/lora-path-profile/body.html');
  ok(!/aria-live/.test(body), 'a whole section is still a live region');
  ok(/<[^>]*id="live"[^>]*role="status"|<[^>]*role="status"[^>]*id="live"/.test(body), 'no status line');
  go('#a=49.5,34.0&b=49.5,34.5&ha=67&hb=57');
  runTimers(1000);
  const w0 = writes('#live textContent');
  typeIn('f', '8'); runTimers(100); typeIn('f', '86'); runTimers(100); typeIn('f', '868');
  eq2(writes('#live textContent'), w0);   // nothing yet: the input has not settled
  runTimers(1000);
  const live = String(RH.$('#live').textContent);
  eq2(writes('#live textContent'), w0 + 1);
  ok(/clearance: \d+%/.test(live) && /Fresnel zone is cut|blocks|Clear line/.test(live) && !/Not recalculated/.test(live) && live.split(/\s+/).length <= 25, live);
  const t0 = writes('#tstatus innerHTML'), l0 = writes('#live textContent');
  typeIn('ha', '67.5'); runTimers(1000);
  eq2([writes('#tstatus innerHTML'), writes('#live textContent')], [t0, l0 + (String(RH.$('#live').textContent) === live ? 0 : 1)]);
  typeIn('f', '5000'); runTimers(1000);
  ok(/Not recalculated/.test(String(RH.$('#live').textContent)), String(RH.$('#live').textContent));
  typeIn('f', '433.875'); runTimers(1000);
});

t('a point just north of a cell edge takes its ground from both cells, not the edge row held flat', () => {
  go('#a=48.00001,24.9194&b=48.1,24.9194&ha=10&hb=10');
  const g = +(/Ground at A · at B<\/dt><dd>([\d.]+) m/.exec(html('#stats')) || [])[1];
  ok(g > 755 && g < 770, html('#stats'));
  ok(!/N47E024/.test(html('#cells')) && /<svg/.test(html('#profile')), 'the neighbour must not be asked for as a path cell');
});

const typePoint = (id, value) => { RH.$('#' + id).value = value; fire('input', '#form', { target: { id, value } }); runTimers(400); settle(); };
t('an unreadable point is marked invalid and its note is its description; notes are not in the labels', () => {
  const body = read('pages/lora-path-profile/body.html');
  ok(!/<label[^>]*>(?:(?!<\/label>)[^])*<small/.test(body), 'a note or error is still inside a label, so it is read as part of the name');
  for (const id of ['a', 'b']) ok(new RegExp(`id="${id}"[^>]*aria-describedby="${id}Note"`).test(body), id + ' has no description');
  ok(/id="f"[^>]*aria-describedby="fErr fNote"/.test(body), 'f');
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  typePoint('a', 'Kyiv');
  eq2([RH.$('#a').getAttribute('aria-invalid'), RH.$('#b').getAttribute('aria-invalid')], ['true', null]);
  typePoint('a', '49.5, 34.0');
  eq2(RH.$('#a').getAttribute('aria-invalid'), null);
});

t('a point in longitude, latitude order is pointed out and can be swapped in one click', () => {
  go('#a=24.5003,48.16&b=24.7108,48.9226&ha=10&hb=10');
  ok(/longitude, latitude/.test(html('#aNote')) && /data-swap="a"/.test(html('#aNote')), html('#aNote'));
  ok(/Point A looks like longitude, latitude/.test(html('#verdict')) && !/No terrain yet/.test(html('#verdict')), html('#verdict'));
  fire('click', '#form', { target: { dataset: { swap: 'a' } } });
  fire('click', '#form', { target: { dataset: { swap: 'b' } } });
  settle();
  ok(/<svg/.test(html('#profile')) && !/longitude/.test(html('#aNote') + html('#bNote')), html('#verdict'));
  ok(/^48\.16\d*, 24\.5003\d*$/.test(String(S.a)) && RH.$('#a').value === S.a, S.a + ' / ' + RH.$('#a').value);
  go('#a=49.8397,24.0297&b=24.0297,49.8397&ha=10&hb=10');
  ok(/Point B looks like longitude, latitude/.test(html('#verdict')) && !/apart/.test(html('#verdict')), html('#verdict'));
  go('#a=49.8397,24.0297&b=50.0614,19.9366&ha=30&hb=30');
  ok(!/longitude/.test(html('#aNote') + html('#bNote') + html('#verdict')), 'a path that only leaves Ukraine is not swapped');
});

t('a directions link gets a note to paste each point on its own', () => {
  go('#a=' + encodeURIComponent('https://www.google.com/maps/dir/49.8397,24.0297/50.4501,30.5234/@50.1,27.2,7z') + '&b=48.9226,24.7108');
  ok(/directions link/.test(html('#aNote')) && !/50[.,]1/.test(html('#aNote')), html('#aNote'));
});

t('Data and sources points to the notice at the foot of the page instead of ending on a colon', () => {
  for (const l of ['en', 'ru', 'uk']) ok(!/:\s*$/.test(D.ab3[l]) && /foot of this page|внизу этой страницы|внизу цієї сторінки/.test(D.ab3[l]), l + ': ' + D.ab3[l].slice(-120));
});
t('the Russian method text uses the radio terms', () => {
  ok(/«с точки зрения Украины»/.test(D.ab3.ru) && !/в украинской точке зрения/.test(D.ab3.ru), D.ab3.ru);
  ok(/клиновидное препятствие/.test(D.ab1.ru) && !/«острый край»/.test(D.ab1.ru), D.ab1.ru);
});
t('the scale of the drawing reads "N times" in Russian and Ukrainian, with the right word for the number', () => {
  const hint = (lang, h) => { RH.lang = lang; go(h); const x = String(RH.$('#cutHint').textContent); RH.lang = 'en'; return x; };
  const long = '#a=50.4501,30.5234&b=51.4982,31.2893&ha=40&hb=40', short = '#a=48.0,24.0&b=48.0,24.0027&ha=10&hb=10';
  ok(/the vertical scale is ×\d+ the horizontal one/.test(hint('en', long)), hint('en', long));
  ok(/вертикальный масштаб в \d+ раза? крупнее горизонтального/.test(hint('ru', long)) && !/×/.test(hint('ru', long)), hint('ru', long));
  ok(/вертикальний масштаб у \d+ (раз|рази|разів) більший за горизонтальний/.test(hint('uk', long)) && !/×/.test(hint('uk', long)), hint('uk', long));
  ok(/масштаб в \d+\.\d раза крупнее/.test(hint('ru', short)) && /масштаб у \d+\.\d раза більший/.test(hint('uk', short)), hint('ru', short) + ' / ' + hint('uk', short));
  RH.lang = 'ru'; const ru = [11, 12, 21, 22, 25, 89, 101, 104].map(n => T(timesWord(n, 0)));
  RH.lang = 'uk'; const uk = [11, 12, 21, 22, 25, 89, 101, 104].map(n => T(timesWord(n, 0)));
  RH.lang = 'en';
  eq2(ru, ['раз', 'раз', 'раз', 'раза', 'раз', 'раз', 'раз', 'раза']);
  eq2(uk, ['разів', 'разів', 'раз', 'рази', 'разів', 'разів', 'раз', 'рази']);
});

t('text or a map link dragged into a point field is not cancelled', () => {
  let prevented = 0;
  const dt = { files: [], types: ['text/plain', 'text/uri-list'] };
  fire('dragover', 'window', { preventDefault: () => prevented++, target: RH.$('#a'), dataTransfer: dt });
  fire('drop', 'window', { preventDefault: () => prevented++, target: RH.$('#a'), dataTransfer: dt });
  eq2(prevented, 0);
});

t('a point that is not recognised stays in the address and is named, with no terrain line', () => {
  go('#a=49.5,34.0&b=49.5,34.83&ha=10&hb=10');
  typePoint('a', 'Kyiv');
  ok(readState(location.hash).a === 'Kyiv', location.hash);
  ok(/Point A is not recognised/.test(html('#verdict')) && !/Enter both points/.test(html('#verdict')), html('#verdict'));
  ok(!/All the terrain/.test(html('#tstatus')), html('#tstatus'));
  typePoint('a', '');
  ok(readState(location.hash).a === '' && /Enter point A/.test(html('#verdict')), location.hash + ' ' + html('#verdict'));
  go('#a=49.5,34.0&b=49.5,34.0001&ha=10&hb=10');
  ok(/less than 100 m/.test(html('#verdict')) && !/All the terrain/.test(html('#tstatus')), html('#tstatus'));
});

t('a cut zone just under 60% is not shown as 60%', () => {
  go('#a=49.5,34.0&b=49.5,34.5&ha=116.9&hb=57');
  ok(/Fresnel zone is cut/.test(html('#verdict')), html('#verdict'));
  ok(/^59<small>%/.test(html('#clr')) && /only 59% of the zone is clear/.test(html('#verdict')), html('#clr') + ' ' + html('#verdict'));
});

t('after Open sea or Try again the keyboard focus goes to the next button, or to the terrain status', () => {
  go('#a=49.8397,24.0297&b=50.0614,19.9366&ha=30&hb=30');
  const cells = () => [...html('#cells').matchAll(/data-sea="([NS]\d\d[EW]\d{3})"/g)].map(m => m[1]);
  const first = cells();
  ok(first.length >= 2, html('#cells'));
  fire('click', '#cells', { target: { dataset: { sea: first[0] } } }); settle();
  eq2(FOCUSED, 'sea:' + first[1]);
  for (const c of cells()) { fire('click', '#cells', { target: { dataset: { sea: c } } }); settle(); }
  eq2(FOCUSED, '#tstatus');
  ok(/tabindex="-1"[^>]*id="tstatus"|id="tstatus"[^>]*tabindex="-1"/.test(read('pages/lora-path-profile/body.html')), 'the status line cannot take focus');
  const url = '/hub/terrain/N48E030.bin';
  FAIL_FETCH.add(url);
  go('#a=48.3,30.2&b=48.6,30.6&ha=10&hb=10');
  FOCUSED = null;
  FAIL_FETCH.clear();
  fire('click', '#tstatus', { target: { dataset: { retry: '' } } }); settle();
  eq2(FOCUSED, '#tstatus');
});


t('the default frequency is the stable 2.7 one, as in the channel calculator; a 2.8-only region uses 2.8', () => {
  const f27 = c => radioPlan({ fw: '27', region: c, usePreset: true, preset: REGION[c].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
  for (const c of ['PH_868', 'LORA_24']) ok(regionFreq(c) === f27(c), c + ': ' + regionFreq(c) + ' vs ' + f27(c));
  const only28 = REGIONS.find(r => r.since);
  ok(only28 && isFinite(regionFreq(only28.code)), 'a 2.8-only region still has a frequency');
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
