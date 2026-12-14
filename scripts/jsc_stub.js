// Stand-in for shell/hub.js when the wiring logic runs headless under JavaScriptCore.
var RH = {
  lang: 'en',
  T: x => x == null ? '' : typeof x === 'string' ? x : (x.en ?? ''),
  $: () => null,
  $$: () => [],
  esc: s => String(s ?? ''),
  fmt: n => String(n),
  onLang() {},
  applyDict() {},
};
