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
  // Not the bare path: that would let a page skip RH.asset(), and break its files under uk/ and ru/.
  asset: p => '/hub/' + p,
};
// Browser globals JavaScriptCore lacks, as far as the hub pages use them.
var navigator = globalThis.navigator || { language: 'en' };
if (typeof URLSearchParams === 'undefined') {
  const dec = s => decodeURIComponent(s.replace(/\+/g, ' '));
  const enc = s => encodeURIComponent(s).replace(/%20/g, '+').replace(/[!'()~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  globalThis.URLSearchParams = class {
    constructor(s = '') {
      this.m = [];
      for (const part of String(s).replace(/^\?/, '').split('&')) {
        if (!part) continue;
        const i = part.indexOf('=');
        this.m.push([dec(i < 0 ? part : part.slice(0, i)), dec(i < 0 ? '' : part.slice(i + 1))]);
      }
    }
    get(k) { const e = this.m.find(e => e[0] === k); return e ? e[1] : null; }
    has(k) { return this.m.some(e => e[0] === k); }
    set(k, v) { const i = this.m.findIndex(e => e[0] === k); if (i < 0) this.m.push([k, String(v)]); else this.m[i][1] = String(v); }
    toString() { return this.m.map(([k, v]) => enc(k) + '=' + enc(v)).join('&'); }
  };
}
if (typeof TextEncoder === 'undefined') {
  globalThis.TextEncoder = class {
    encode(s) {
      const b = [];
      for (const ch of String(s)) {
        const c = ch.codePointAt(0);
        if (c < 0x80) b.push(c);
        else if (c < 0x800) b.push(0xc0 | c >> 6, 0x80 | c & 63);
        else if (c < 0x10000) b.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
        else b.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      }
      return new Uint8Array(b);
    }
  };
}
