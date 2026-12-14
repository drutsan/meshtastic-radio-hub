// Headless tests for the channel calculator and its link decoder. Run: sh scripts/test_channel.sh (JavaScriptCore).
let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const near = (a, b, d = 0.5) => ok(Math.abs(a - b) <= d, a + ' is not ' + b);
const go = h => { location.hash = h; fire('hashchange'); };
const html = sel => String(RH.$(sel).innerHTML);
const text = sel => String(RH.$(sel).textContent);
const input = (id, v) => { const el = RH.$('#' + id); el.id = id; el.value = v; fire('input', '#form', { target: el }); return el; };
const change = (id, v) => { const el = RH.$('#' + id); el.id = id; el.value = v; fire('change', '#form', { target: el }); return el; };
const plan = (extra = {}) => radioPlan(cfg(extra));

// JavaScriptCore has no TextDecoder; the link decoder reads channel names with it.
if (typeof TextDecoder === 'undefined') {
  globalThis.TextDecoder = class {
    decode(b) {
      let s = '';
      for (let i = 0; i < b.length;) {
        const c = b[i];
        const n = c < 0x80 ? 1 : c < 0xe0 ? 2 : c < 0xf0 ? 3 : 4;
        let cp = n === 1 ? c : c & (0xff >> (n + 1));
        for (let j = 1; j < n; j++) cp = (cp << 6) | (b[i + j] & 63);
        s += String.fromCodePoint(cp);
        i += n;
      }
      return s;
    }
  };
}

// A channel link from plain objects: channels [{ psk: [..], name }], lora { usePreset, preset, region, cr, txPower }
function linkOf({ channels = [], lora = null }) {
  const bytes = [];
  const varint = n => { do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; bytes.push(b); } while (n); };
  const field = (f, w) => varint((f << 3) | w);
  const sub = fn => { const save = bytes.splice(0); fn(); const inner = bytes.splice(0); bytes.push(...save); return inner; };
  const msg = (f, inner) => { field(f, 2); varint(inner.length); bytes.push(...inner); };
  for (const c of channels) {
    msg(1, sub(() => {
      if (c.psk) { field(2, 2); varint(c.psk.length); bytes.push(...c.psk); }
      if (c.name) { const n = new TextEncoder().encode(c.name); field(3, 2); varint(n.length); bytes.push(...n); }
    }));
  }
  if (lora) {
    msg(2, sub(() => {
      field(1, 0); varint(lora.usePreset === false ? 0 : 1);
      if (lora.preset) { field(2, 0); varint(lora.preset); }
      if (lora.cr) { field(5, 0); varint(lora.cr); }
      field(7, 0); varint(lora.region);
      if (lora.txPower) { field(10, 0); varint(lora.txPower); }
      field(9, 0); varint(1);
    }));
  }
  return 'https://meshtastic.org/e/#' + btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const decode = (a, b = '') => { RH.$('#la').value = a; RH.$('#lb').value = b; renderLinks(); };

// 1. Coding-rate override with a preset (RadioInterface::applyModemConfig)
t('LongFast at 4/8: 50 bytes take 887 ms, not 641 ms', () => {
  go('#r=EU_868&p=LONG_FAST&pcr=8');
  eq(plan().params, { bw: 250, sf: 11, cr: 8 });
  near(airtime(50, plan().params).ms, 886.8);
  go('#r=EU_868&p=LONG_FAST');
  near(airtime(50, plan().params).ms, 641.0);
});
t('2.8 only raises the coding rate; 2.7 takes any other value', () => {
  go('#r=EU_868&p=LONG_SLOW&pcr=5');
  eq(plan().params.cr, 8);
  ok(/4\/8/.test(text('#pcrNote')) && /2\.8/.test(text('#pcrNote')), text('#pcrNote'));
  go('#fw=27&r=EU_868&p=LONG_SLOW&pcr=5');
  eq(plan().params.cr, 5);
  go('#fw=27&r=EU_868&p=LONG_FAST&pcr=7');
  eq(plan().params.cr, 7);
});
t('the coding rate choice is in the form and the URL', () => {
  go('#r=EU_868&p=LONG_FAST');
  ok(/4\/8/.test(html('#pcr')), html('#pcr'));
  eq(S.pcr, 0);
  const before = parseFloat(html('#air'));
  change('pcr', '8');
  eq(S.pcr, 8);
  ok(/pcr=8/.test(location.hash), location.hash);
  ok(/4\/8/.test(html('#fstats')), html('#fstats'));
  ok(parseFloat(html('#air')) > before * 1.3, html('#air') + ' vs ' + before);
});
t('the preset table uses the override too', () => {
  go('#r=EU_868&p=LONG_FAST&pcr=8');
  ok(/250 kHz · SF11 · 4\/8/.test(html('#tbl')), html('#tbl'));
});
t('custom settings keep their own coding rate', () => {
  go('#r=EU_868&p=CUSTOM&bw=250&sf=11&cr=6&pcr=8');
  eq(plan().params.cr, 6);
});
t('decoder: a link with coding_rate 8 on LongFast is at 4/8', () => {
  go('#r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3, cr: 8 } }));
  ok(/SF11 · 4\/8/.test(html('#lout')), html('#lout'));
});
t('decoder: a link without coding_rate keeps the preset rate on 2.7', () => {
  go('#fw=27&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 1, region: 3 } }));
  ok(/SF12 · 4\/8/.test(html('#lout')), html('#lout'));
});

// 6. 2.4 GHz: SX1280 counts SF11 and SF12 symbols with SF - 2, as the datasheet and RadioLib do
t('2.4 GHz LongFast: 50 bytes take 212 ms on the SX1280', () => {
  go('#r=LORA_24&p=LONG_FAST');
  eq(plan().params, { bw: 812.5, sf: 11, cr: 5 });
  near(airtime(50, plan().params, true).ms, 212.4);
  ok(/on/.test(html('#astats')), html('#astats'));
});
t('2.4 GHz below SF11 and sub-GHz are unchanged', () => {
  go('#r=LORA_24&p=MEDIUM_SLOW');
  near(airtime(50, plan().params, true).ms, 99.88, 0.01);
  near(airtime(50, { bw: 250, sf: 11, cr: 5 }).ms, 641.0);
  near(airtime(50, { bw: 125, sf: 12, cr: 8 }).ms, 3547.1, 0.1);
});

// 2. Channel names are 11 bytes (channel.pb.h: char name[12]), not 11 characters
t('fitName keeps whole characters within 11 bytes', () => {
  eq(fitName('Україна'), { name: 'Украї', bytes: 14, cut: true });
  eq(fitName('LongFastXYZ'), { name: 'LongFastXYZ', bytes: 11, cut: false });
  eq(fitName('ab😀😀😀'), { name: 'ab😀😀', bytes: 14, cut: true });
});
t('the frequency is hashed from what a node can store', () => {
  const a = radioPlan({ fw: '28', region: 'US', usePreset: true, preset: 'LONG_FAST', channelNum: 0, name: 'Україна' });
  const b = radioPlan({ fw: '28', region: 'US', usePreset: true, preset: 'LONG_FAST', channelNum: 0, name: 'Украї' });
  eq(a.name, 'Украї'); eq(a.slot, b.slot);
});
t('typing a name longer than 11 bytes stops at 11 and says why', () => {
  go('#r=US');
  const el = input('name', 'Україна');
  eq(S.n, 'Украї'); eq(el.value, 'Украї');
  ok(/14 bytes/.test(text('#nameInfo')) && /11/.test(text('#nameInfo')), text('#nameInfo'));
  input('name', 'Kyiv');
  ok(!/14 bytes/.test(text('#nameInfo')), text('#nameInfo'));
  ok(/4 of 11 bytes/.test(text('#nameInfo')), text('#nameInfo'));
});
t('a long name in the URL is cut the same way', () => {
  go('#r=US&n=' + encodeURIComponent('Україна'));
  eq(S.n, 'Украї');
  ok(/14 bytes/.test(text('#nameInfo')), text('#nameInfo'));
  ok(/Украї/.test(html('#fstats')), html('#fstats'));
});
t('decoder: a name over 11 bytes is flagged and hashed as a node would store it', () => {
  go('#r=EU_433');
  decode(linkOf({ channels: [{ psk: [1], name: 'Україна' }], lora: { preset: 0, region: 2 } }));
  ok(/14 bytes/.test(html('#lout')), html('#lout'));
  const h = channelHash('Украї', keyInfo(Uint8Array.from([1])), false);
  ok(html('#lout').includes('0x' + h.toString(16).padStart(2, '0')), html('#lout'));
  const want = radioPlan({ fw: '28', region: 'EU_433', usePreset: true, preset: 'LONG_FAST', channelNum: 0, name: 'Украї' });
  ok(html('#lout').includes(String(want.freq)), html('#lout'));
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
