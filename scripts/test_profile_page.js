// The path profile page end to end: built-in terrain, upload list, open-sea cells, stray drops, tick labels.
let fails = 0;
const t = (name, fn) => { try { fn(); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); } };
const ok = (c, msg) => { if (!c) throw new Error(msg || 'not ok'); };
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
  fire('dragover', 'window', { preventDefault: () => prevented++ });
  fire('drop', 'window', { preventDefault: () => prevented++, dataTransfer: { files: [file] } });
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
t('short Yandex links get the short-link explanation', () => {
  go('#a=' + encodeURIComponent('https://yandex.ru/maps/-/CDqvVZ2l') + '&b=48.9226,24.7108');
  ok(/[Ss]hort map links/.test(html('#aNote')), html('#aNote'));
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
