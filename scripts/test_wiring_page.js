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

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
