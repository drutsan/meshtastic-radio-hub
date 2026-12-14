// shell/hub.js: which language a visitor gets, the switch, T() and fmt().
var window = globalThis;
var store = {};
var localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
var MutationObserver = class { observe() {} };
var document = { documentElement: {}, body: { dataset: {} }, title: '', querySelector: () => null, querySelectorAll: () => [] };
var navigator;
const boot = (language, saved) => { navigator = { language }; store = saved ? { 'rh-lang': saved } : {}; load('shell/hub.js'); return window.RH; };

let fails = 0;
const t = (name, fn) => { try { fn(); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); } };
const eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(JSON.stringify(a) + ' != ' + JSON.stringify(b)); };

t('Ukrainian browsers get Ukrainian', () => { eq(boot('uk-UA').lang, 'uk'); eq(boot('uk').lang, 'uk'); });
t('Russian, Belarusian and Kazakh browsers get Russian', () => { eq(boot('ru-RU').lang, 'ru'); eq(boot('be-BY').lang, 'ru'); eq(boot('kk-KZ').lang, 'ru'); });
t('other browsers get English', () => { eq(boot('en-US').lang, 'en'); eq(boot('pl-PL').lang, 'en'); });
t('a saved choice wins', () => { eq(boot('ru-RU', 'uk').lang, 'uk'); eq(boot('uk-UA', 'en').lang, 'en'); });
t('an unknown saved choice falls back to the browser', () => eq(boot('uk-UA', 'de').lang, 'uk'));
t('the switch takes Ukrainian and remembers it', () => { const RH = boot('en-US'); RH.setLang('uk'); eq(RH.lang, 'uk'); eq(store['rh-lang'], 'uk'); });
t('T picks the Ukrainian text', () => eq(boot('uk-UA').T({ en: 'a', ru: 'б', uk: 'в' }), 'в'));
t('T falls back to English, not Russian, when a text has no Ukrainian', () => eq(boot('uk-UA').T({ en: 'a', ru: 'б' }), 'a'));
t('numbers use a decimal comma in Ukrainian', () => { const s = boot('uk-UA').fmt(1234.5, 1); if (!/,5$/.test(s) || /\./.test(s)) throw new Error(s); });

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
