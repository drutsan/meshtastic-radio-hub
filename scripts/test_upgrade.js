// Headless tests for the 2.8 upgrade page (pages/meshtastic-2-8-upgrade/src). Run: sh scripts/test_upgrade.sh (JavaScriptCore).
// Facts come from firmware v2.8.3.65961e2 (src/mesh/NodeDB.cpp, RadioInterface.cpp, meshUtils.cpp) and the 2.8 blog post.
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[RH.lang] ?? x.en);
RH.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
load('pages/meshtastic-2-8-upgrade/src/1-plan.js');
load('pages/meshtastic-2-8-upgrade/src/2-page.js');

let fails = 0;
function test(name, fn) { try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); } }
function eq(a, b, m = '') { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw Error(`${m} got ${x}, want ${y}`); }
function has(text, re, m = '') { if (!re.test(text)) throw Error(`${m} ${re} not in: ${text}`); }
function hasNot(text, re, m = '') { if (re.test(text)) throw Error(`${m} ${re} is in: ${text}`); }
const st = o => ({ ...DEFAULTS, ...o });
const ids = l => l.map(s => s.id);
const step = (p, id) => [...p.before, ...p.flash, ...p.after].find(s => s.id === id);
const LANGS3 = ['en', 'ru', 'uk'];
const all = p => [...p.before, ...p.flash, ...p.after];

test('the page starts on 433 MHz, an ESP32 board and firmware 2.7', () => {
  eq([DEFAULTS.r, DEFAULTS.b, DEFAULTS.v], ['433', 'esp32', '27']);
});
test('2.8 is an alpha: the verdict for a 2.7 node is to wait, and a node on a mast stays on 2.7', () => {
  const v = plan(st({})).verdict;
  has(v.h.en, /wait/i); has(v.text.en, /alpha/); has(v.text.en, /2\.7\.26/);
  has(plan(st({ far: true })).verdict.h.en, /2\.7/);
});
test('a withdrawn 2.8 build is to be replaced now, and is not told its number will change', () => {
  const p = plan(st({ v: '280' }));
  eq(p.verdict.sev, 'bad'); has(p.verdict.h.en, /now/i);
  eq(['number', 'position', 'telemetry', 'ua868'].filter(id => step(p, id)), []);
  eq(!!step(p, 'backup'), true);
});
test('every plan starts with a backup and warns that it holds the private key', () => {
  for (const b of Object.keys(BOARDS)) for (const v of ['27', '280']) {
    const p = plan(st({ b, v }));
    eq(p.before[0].id, 'backup', b);
    for (const l of LANGS3) has(p.before[0].text[l], /private key|приватный ключ|приватний ключ/, b + l);
    eq(p.before[0].code, 'meshtastic --export-config > node.yaml');
  }
});
test('UA_868 nodes move to EU_868 together, on 2.7, before the update: the two bands do not overlap', () => {
  const p = plan(st({ r: 'ua868' }));
  eq(ids(p.before).includes('ua868'), true);
  for (const l of LANGS3) { has(step(p, 'ua868').text[l], /UA_868/); has(step(p, 'ua868').text[l], /EU_868/); has(step(p, 'ua868').text[l], /869[.,]4/); }
  for (const r of Object.keys(REGIONS)) if (r !== 'ua868') eq(!!step(plan(st({ r })), 'ua868'), false, r);
});
test('433 MHz regions stay as they are, and the page says so', () => {
  has(step(plan(st({})), 'region').text.en, /EU_433.*UA_433/);
});
test('a US node keeps its preset: Long Turbo is only for a region set for the first time', () => {
  has(step(plan(st({ r: 'us' })), 'region').text.en, /Long Turbo/);
});
test('the number changes: dashboards are named only when MQTT is ticked', () => {
  has(step(plan(st({})), 'number').text.en, /public key/);
  eq(!!step(plan(st({})), 'mqtt'), false);
  has(step(plan(st({ mqtt: true })), 'mqtt').text.en, /topic/);
});
test('position goes off on public channels only, and private channels keep theirs', () => {
  const s = step(plan(st({})), 'position');
  has(s.text.en, /public channel/); has(s.text.en, /private channel/i); has(s.text.en, /700 m/);
  eq(s.code, 'meshtastic --ch-index 0 --ch-set module_settings.position_precision 13');
});
test('telemetry goes off everywhere, with the switch that turns it on again', () => {
  eq(step(plan(st({})), 'telemetry').code, 'meshtastic --set telemetry.device_telemetry_enabled true');
});
test('each board gets its own way out of a boot loop', () => {
  const t = b => step(plan(st({ b })), 'loop').text.en;
  has(t('esp32'), /Full Erase and Install/);
  has(t('nrf52'), /INFO_UF2\.TXT/); has(t('nrf52'), /SoftDevice/);
  has(t('rp2040'), /flash_nuke\.uf2/);
  has(t('pi'), /\/var\/lib\/meshtasticd/);
  hasNot(t('pi'), /USB/);
});
test('after a full erase the settings and keys come back from the backup', () => {
  for (const b of Object.keys(BOARDS)) eq(step(plan(st({ b })), 'loop').code, 'meshtastic --configure node.yaml', b);
});
test('a node that is hard to reach is told to try another one first', () => {
  eq(!!step(plan(st({})), 'far'), false);
  has(step(plan(st({ far: true })), 'far').text.en, /another node/);
});
test('names: 24 bytes, two per Cyrillic letter, and a letter cut in half turns into question marks', () => {
  eq(clampName('Base'), { bytes: 4, over: false, out: 'Base' });
  eq(clampName('абвгдежзиклм'), { bytes: 24, over: false, out: 'абвгдежзиклм' });
  eq(clampName('абвгдежзиклмн'), { bytes: 26, over: true, out: 'абвгдежзиклм' });
  eq(clampName('1абвгдежзиклм'), { bytes: 25, over: true, out: '1абвгдежзикл?' });
  eq(clampName('12345678901234567890123😀'), { bytes: 27, over: true, out: '12345678901234567890123?' });
  eq(clampName('1234567890123456789012😀').out, '1234567890123456789012??');
});
test('a name that is too long adds a step, a short one does not', () => {
  eq(!!step(plan(st({ name: 'Base' })), 'name'), false);
  eq(!!step(plan(st({ name: 'абвгдежзиклмн' })), 'name'), true);
});
test('no step id is used twice, and every step speaks three languages', () => {
  for (const b of Object.keys(BOARDS)) for (const r of Object.keys(REGIONS)) for (const v of ['27', '280']) {
    const p = plan(st({ b, r, v, mqtt: true, far: true, name: 'x'.repeat(30) })), l = ids(all(p));
    eq(l.length, new Set(l).size, [b, r, v].join());
    for (const s of all(p)) for (const k of LANGS3) if (!s.text[k]) throw Error(s.id + ' has no ' + k);
  }
});
test('the address keeps the choices but never the name', () => {
  const s = st({ b: 'nrf52', r: 'ua868', mqtt: true, name: 'secret' });
  eq(stateHash(s), 'b=nrf52&r=ua868&mqtt=1');
  eq(readState('#b=nrf52&r=ua868&mqtt=1'), st({ b: 'nrf52', r: 'ua868', mqtt: true }));
  eq(readState('#b=constructor&r=__proto__&v=9&far=yes'), st({}));
});
test('the page writes the three lists, the verdict and the name result', () => {
  S = st({ r: 'ua868', name: '<b>абвгдежзиклмн' }); render();
  has(RH.$('#before').innerHTML, /<li>.*UA_868/); has(RH.$('#before').innerHTML, /<code>|<pre/);
  has(RH.$('#flash').innerHTML, /Full Erase and Install/);
  has(RH.$('#after').innerHTML, /<li>/);
  has(RH.$('#nameOut').textContent, /29/); // the page shows the byte count
  hasNot(RH.$('#before').innerHTML, /<b>а/);
  has(RH.$('#verdict').textContent, /\S/);
});
test('a change of language redraws the page', () => {
  S = st({}); RH.lang = 'uk'; render(); has(RH.$('#verdict').textContent, /[іїєґ]/i);
  RH.lang = 'en'; render(); hasNot(RH.$('#verdict').textContent, /[а-я]/i);
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw Error('tests failed');
