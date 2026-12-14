// Stand-in for shell/hub.js and the browser when a whole page script runs headless under JavaScriptCore.
// RH.$(selector) gives one fake element per selector: assigned properties are kept and read back; any other
// property is a fake that can be called, iterated as empty, and turns into '' or 0.
load('scripts/jsc_stub.js');
function fake() {
  return new Proxy(() => fake(), {
    get(_, k) {
      if (k === Symbol.toPrimitive) return hint => (hint === 'number' ? 0 : '');
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length') return 0;
      return fake();
    },
    apply: () => fake(),
  });
}
const LISTENERS = {};
const ELEMENTS = new Map();
function element(sel) {
  const store = { id: sel.replace(/^#/, '') };
  const own = { addEventListener(type, fn) { (LISTENERS[sel + ' ' + type] ||= []).push(fn); } };
  return new Proxy({}, {
    get: (_, k) => (k in own ? own[k] : k in store ? store[k] : fake()),
    set: (_, k, v) => { store[k] = v; return true; },
  });
}
RH.$ = sel => { if (!ELEMENTS.has(sel)) ELEMENTS.set(sel, element(sel)); return ELEMENTS.get(sel); };
RH.$$ = () => [];
var location = { hash: '' };
var history = { replaceState(_, __, h) { location.hash = h; } };
function addEventListener(type, fn) { (LISTENERS['window ' + type] ||= []).push(fn); }
function fire(type, sel = 'window', ev = {}) { for (const fn of LISTENERS[sel + ' ' + type] || []) fn(ev); }
