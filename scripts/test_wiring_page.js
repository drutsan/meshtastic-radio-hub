// Headless tests for the wiring page with its render code. Run: sh scripts/test_wiring_page.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const html = sel => String(RH.$(sel).innerHTML);
const go = h => { location.hash = h; fire('hashchange'); };
const CSS = readFile('shell/hub.css');
// The bodies of the CSS @media blocks whose condition is cond, e.g. 'print' or '(max-width: 40rem)'.
function media(cond) {
  const out = [];
  for (let i = CSS.indexOf('@media ' + cond + ' {'); i >= 0; i = CSS.indexOf('@media ' + cond + ' {', i + 1)) {
    let k = CSS.indexOf('{', i) + 1, depth = 1;
    const start = k;
    while (depth && k < CSS.length) { if (CSS[k] === '{') depth++; else if (CSS[k] === '}') depth--; k++; }
    out.push(CSS.slice(start, k - 1));
  }
  return out;
}
// The declarations of the rules in css whose selector list names sel.
const rules = (css, sel) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].split(',').some(s => s.trim() === sel)).map(m => m[2]);

t('optional wire rows do not take the option-button class', () => {
  go('#b=promicro&m=ra01sh');
  ok(/<tr class="optw">/.test(html('#tbl')), html('#tbl'));
  ok(!/<tr class="opt"/.test(html('#tbl')), 'tr.opt picks up the .opt button style');
  ok(rules(CSS, '#tbl tr.optw td').some(d => /color:/.test(d)), 'grey text for optional rows');
  ok(!rules(CSS, '#tbl tr.opt td').length, 'old selector left behind');
});
t('on a phone and on paper the module-pin cell wraps instead of being cut off', () => {
  for (const cond of ['(max-width: 40rem)', 'print'])
    ok(media(cond).some(b => rules(b, '#tbl td.mono').some(d => /white-space:\s*normal/.test(d) && /overflow-wrap:\s*anywhere/.test(d))), cond);
});
t('legend samples and colour dots print with background graphics off', () => {
  for (const sel of ['.key i', '.sw'])
    ok(media('print').some(b => rules(b, sel).some(d => /(^|[\s;])print-color-adjust:\s*exact/.test(d) && /-webkit-print-color-adjust:\s*exact/.test(d))), sel);
});

const famOf = v => FAM.find(b => b.dataset.v === v);
const key = k => fire('keydown', '#fam', { key: k, target: document.activeElement, preventDefault() {} });
t('choosing a board family keeps focus on the chosen family button', () => {
  go('#b=promicro&m=e22_900m30s');
  famOf('esp32').focus(); famOf('esp32').click();
  ok(FAM.includes(document.activeElement), 'focus fell out of the family buttons');
  eq(document.activeElement.dataset.v, 'esp32');
  eq(FAM.map(b => b.getAttribute('aria-checked')), ['false', 'false', 'true', 'false', 'false', 'false']);
  ok(/^#b=diy_v1&/.test(location.hash), location.hash);
  ok(/value="diy_v1_1"/.test(html('#build')) && !/value="promicro"/.test(html('#build')), 'the build list follows the family');
});
t('the family buttons are one radio group: one Tab stop, arrow keys move and select, named by its legend', () => {
  go('#b=promicro&m=e22_900m30s');
  eq(FAM.map(b => b.tabIndex), [0, -1, -1, -1, -1, -1]);
  FAM[0].focus(); key('ArrowRight');
  eq([document.activeElement.dataset.v, FAM.map(b => b.getAttribute('aria-checked')), FAM.map(b => b.tabIndex)],
    ['esp32s3', ['false', 'true', 'false', 'false', 'false', 'false'], [-1, 0, -1, -1, -1, -1]]);
  ok(/^#b=ebyte_s3&/.test(location.hash), location.hash);
  key('ArrowLeft'); key('ArrowLeft');
  eq(document.activeElement.dataset.v, 'rpi');
  key('ArrowDown');
  eq(document.activeElement.dataset.v, 'nrf52');
  const body = readFile('pages/meshtastic-wiring/body.html'), fam = /<div[^>]*id="fam"[^>]*>/.exec(body)[0];
  ok(/role="radiogroup"/.test(fam), fam);
  const by = /aria-labelledby="([^"]+)"/.exec(fam);
  ok(by && new RegExp(`<legend>.*id="${by[1]}"`).test(body), 'the group is named by its legend: ' + fam);
});

const inLang = (l, h) => { RH.lang = l; go(h); };
const hdrPins = () => [...html('#hdr').matchAll(/<circle class="pin k-\w+"[^>]*\/><text class="pn on"[^>]*>(\d+)<\/text>/g)].map(m => +m[1]).sort((a, z) => a - z);
t('pin labels, board names, badges and pad sources show in Ukrainian and Russian', () => {
  inLang('en', '#b=pi_meshadv&m=e22_900m30s');
  const piPins = hdrPins();
  ok(piPins.length >= 11, 'en header: ' + piPins);
  for (const [l, pin, or, board, pi, dep, turned] of [
    ['uk', 'вивід', 'або', 'Лілка (ESP32-S3)', 'Raspberry Pi (роз’єм на 40 виводів)', 'застарілий', 'повернуто на чверть оберту'],
    ['ru', 'вывод', 'или', 'Лилка (ESP32-S3)', 'Raspberry Pi (разъём на 40 выводов)', 'устарел', 'повёрнут на четверть оборота']]) {
    inLang(l, '#b=lilka&m=e22_400m30s');
    const tb = html('#tbl');
    ok(tb.includes(`3V3 · ${pin} 2 ${or} 11`) && tb.includes(`GND · ${pin} 1 ${or} 12`) && tb.includes(`GPIO 13 · ${pin} 9`), l + ': ' + tb);
    ok(!/· pin \d|\d or \d/.test(tb + html('#diag') + window._text()), l + ': English pin words');
    ok(html('#facts').includes(board), l + ': ' + html('#facts'));
    inLang(l, '#b=pi_meshadv&m=e22_900m30s');
    ok(html('#facts').includes(pi), l + ': ' + html('#facts'));
    ok(html('#hats').includes(`>${dep}<`) && !/>(deprecated|official|community)</.test(html('#hats')), l + ': HAT badges');
    ok(!/→ pin \d/.test(html('#pic')) && html('#pic').includes(`→ ${pin} `), l + ': picture pin tails');
    eq(hdrPins(), piPins);
    inLang(l, '#b=promicro&m=lora1262');
    const note = String(RH.$('#picNote').textContent);
    ok(note.includes(turned) && !/turned a quarter turn/.test(note), l + ': ' + note);
  }
  inLang('en', '#b=promicro&m=e22_900m30s');
});
t('the link to the boot log tool uses the tool\'s Russian and Ukrainian name', () => {
  const name = JSON.parse(readFile('tools.json')).tools.find(x => x.slug === 'meshtastic-boot-log-doctor').name;
  for (const l of ['ru', 'uk']) ok(UI.lDoc[l].includes(name[l]) && !/Boot log/.test(UI.lDoc[l]), l + ': ' + UI.lDoc[l]);
});

t('the list for after soldering shows its log lines as code and links to the boot log tool', () => {
  inLang('en', '#b=rp2040_zero&m=dx_lr30_433');
  const h = html('#after');
  eq((h.match(/<li>/g) || []).length, 8);
  ok(/<code>SX1262 init success<\/code>/.test(h) && /<code>Started Tx<\/code>/.test(h) && !/`/.test(h), h);
  ok(/journalctl/.test((inLang('en', '#b=pi_meshadv&m=e22_900m30s'), html('#afterLog'))), html('#afterLog'));
  inLang('uk', '#b=c3_supermini&m=dx_lr30_433');
  ok(/href="\.\.\/meshtastic-boot-log-doctor\/"/.test(html('#afterLog')) && !/journalctl/.test(html('#afterLog')), html('#afterLog'));
  const name = JSON.parse(readFile('tools.json')).tools.find(x => x.slug === 'meshtastic-boot-log-doctor').name;
  ok(html('#afterLog').includes(name.uk), html('#afterLog'));
  inLang('en', '#b=promicro&m=e22_900m30s');
});
print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
