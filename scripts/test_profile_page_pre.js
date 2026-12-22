// Browser pieces the path profile page needs beyond jsc_dom_stub.js: fetch for built-in terrain (which tests can
// make fail) and a fmt that keeps decimals, so tick labels can be checked.
// FAIL_FETCH: urls that fail as if the network were down; FETCHES: every url asked for.
var FAIL_FETCH = new Set(), FETCHES = [];
var fetch = url => {
  FETCHES.push(url);
  if (FAIL_FETCH.has(url)) return Promise.reject(new TypeError('Failed to fetch'));
  let bytes = null;
  // Only addresses from RH.asset() lead to the tool's files, as on the pages under uk/ and ru/.
  if (url.startsWith('/hub/')) try { bytes = readFile('pages/lora-path-profile/static/' + url.slice(5), 'binary'); } catch (e) { /* not built in */ }
  return Promise.resolve(bytes ? { ok: true, status: 200, arrayBuffer: () => Promise.resolve(bytes.buffer) } : { ok: false, status: 404 });
};
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n) ? n.toFixed(d) : '—');
// Texts follow RH.lang, so a test can render the page in Russian or Ukrainian.
RH.T = x => x == null ? '' : typeof x === 'string' ? x : (x[RH.lang] ?? x.en ?? '');
// Attributes the page sets (aria-invalid), kept per element so tests can read them back; WRITES counts the
// assignments to each element's properties ('#live textContent': 3).
var WRITES = {};
// FOCUSED: the element the page last focused ('#tstatus', or 'sea:N49E021' for a button in the cell list).
var FOCUSED = null;
const writes = key => WRITES[key] || 0;
{
  const base = RH.$, wrapped = new Map();
  RH.$ = sel => {
    if (!wrapped.has(sel)) {
      const attrs = new Map();
      const own = { setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: k => attrs.delete(k), getAttribute: k => (attrs.has(k) ? attrs.get(k) : null), focus: () => { FOCUSED = sel; } };
      wrapped.set(sel, new Proxy(base(sel), { get: (el, k) => (k in own ? own[k] : el[k]), set: (el, k, v) => { WRITES[sel + ' ' + String(k)] = writes(sel + ' ' + String(k)) + 1; el[k] = v; return true; } }));
    }
    return wrapped.get(sel);
  };
}
// Timers run only when a test calls runTimers(ms), in time order: the page's typing delay and its retries.
var TIMERS = [], NOW = 0, TIMER_ID = 0;
var setTimeout = (fn, ms = 0) => { TIMERS.push({ id: ++TIMER_ID, fn, at: NOW + ms }); return TIMER_ID; };
var clearTimeout = id => { TIMERS = TIMERS.filter(x => x.id !== id); };
function runTimers(ms) {
  const end = NOW + ms;
  for (;;) {
    TIMERS.sort((x, y) => x.at - y.at || x.id - y.id);
    const x = TIMERS[0];
    if (!x || x.at > end) break;
    TIMERS.shift();
    NOW = x.at;
    x.fn();
    for (let i = 0; i < 200; i++) drainMicrotasks();
  }
  NOW = end;
}
// RH.$$('#cells [data-sea]') and the like: the buttons in an element's HTML, with their data value and focus().
RH.$$ = sel => {
  const m = /^#(\w+) \[data-(\w+)\]$/.exec(sel);
  if (!m) return [];
  return [...String(RH.$('#' + m[1]).innerHTML).matchAll(new RegExp(`data-${m[2]}(?:="([^"]*)")?`, 'g'))]
    .map(x => ({ dataset: { [m[2]]: x[1] || '' }, focus() { FOCUSED = m[2] + ':' + (x[1] || ''); } }));
};
