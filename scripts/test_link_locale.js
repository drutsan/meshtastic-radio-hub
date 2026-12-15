// Headless tests of the link budget with the hub's number format and its Russian and Ukrainian text. Run: sh scripts/test_link.sh.
// Loaded right after scripts/jsc_dom_stub.js: it gives RH a T and fmt that follow LANG, as shell/hub.js does, then loads the page.
var LANG = 'en';
const LANG_LOCALE = { en: 'en-US', uk: 'uk-UA', ru: 'ru-RU' };
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[LANG] ?? x.en ?? '');
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n))
  ? n.toLocaleString(LANG_LOCALE[LANG], { minimumFractionDigits: d, maximumFractionDigits: d })
  : '—';
for (const f of ['shared/radio.js', 'shared/cables.js', 'pages/lora-link-budget/src/1-link.js']) load(f);

let failed = 0;
function test(name, fn) {
  LANG = 'en';
  try { fn(); print('ok   ' + name); } catch (e) { failed++; print('FAIL ' + name + ': ' + e.message); }
}
function truth(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const visit = h => { location.hash = h; fire('hashchange'); };
const inner = sel => String(RH.$(sel).innerHTML);
const words = sel => String(RH.$(sel).textContent);
const coaxRow = name => inner('#coax').split('<tr').find(r => r.includes(`<b>${name}</b>`)) || '';

// Audit: the per-metre cable column needs two decimals to tell cables apart
test('the per-metre cable loss has two decimals', () => {
  visit('#r=EU_433');
  for (const [name, v] of [['LMR-400', '0.09'], ['RG-213', '0.15'], ['LMR-195', '0.25'], ['RG-58', '0.29']])
    truth(coaxRow(name).includes(`>${v} dB</td>`), name + ': ' + coaxRow(name));
  visit('#r=ITU1_2M&ham=1&chip=sx1276');
  truth(coaxRow('LMR-400').includes('>0.05 dB</td>'), coaxRow('LMR-400'));
  LANG = 'ru'; render();
  truth(coaxRow('LMR-400').includes('>0,05 дБ</td>'), coaxRow('LMR-400'));
});

// Audit: Russian and Ukrainian notes
test('thin margin with terrain: no "even", and in Russian the packets are what gets lost', () => {
  visit('#r=UA_433&ha=10&hb=10&d=40&tl=20');
  truth(calc().margin >= 0 && calc().margin < 10, String(calc().margin));
  LANG = 'ru'; render();
  truth(!/даже/.test(inner('#verdict')), inner('#verdict'));
  truth(/Запас мал с учётом рельефа/.test(inner('#verdict')) && /Из-за замираний, деревьев или домов возле антенн будут теряться пакеты/.test(inner('#verdict')), inner('#verdict'));
  LANG = 'uk'; render();
  truth(!/навіть/.test(inner('#verdict')), inner('#verdict'));
  truth(/Запас малий з урахуванням рельєфу/.test(inner('#verdict')), inner('#verdict'));
});
test('thin margin in free space: in Russian the packets are what gets lost', () => {
  visit('#r=UA_433&ha=30&hb=30&d=5');
  let d = 5;
  while (calc().margin >= 10 && d < 500) { d += 1; S.d = d; }
  truth(calc().margin >= 0 && calc().margin < 10, String(calc().margin));
  LANG = 'ru'; render();
  truth(/Запас мал\./.test(inner('#verdict')), inner('#verdict'));
  truth(!/препятствия будут терять/.test(inner('#verdict')) && /из-за замираний и препятствий будут теряться пакеты/.test(inner('#verdict')), inner('#verdict'));
});
test('the capped power note limits the power in the region, not the region', () => {
  visit('#r=UA_433&p=LONG_FAST&tx=22');
  LANG = 'ru'; render();
  truth(/ограничивает мощность в UA_433 до 10 дБм/.test(words('#txNote')), words('#txNote'));
  LANG = 'uk'; render();
  truth(/обмежує потужність у UA_433 до 10 дБм/.test(words('#txNote')), words('#txNote'));
});
test('Russian Sources and cable hint read right', () => {
  truth(!/усиленное усиление/.test(D.ab2.ru), D.ab2.ru);
  truth(/повышенного усиления приёма/.test(D.ab2.ru), D.ab2.ru);
  truth(/на указанной выше частоте/.test(D.coaxHint.ru), D.coaxHint.ru);
});

print(failed ? failed + ' failed' : 'all passed');
if (failed) throw new Error(failed + ' test(s) failed');
