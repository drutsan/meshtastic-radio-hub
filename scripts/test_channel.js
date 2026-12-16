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

// A channel link from plain objects: channels [{ psk: [..], name, aead }],
// lora { usePreset, preset, bandwidth, sf, cr, offset, region, txPower, channelNum, overrideFreq, okToMqtt }
const f32bytes = x => [...new Uint8Array(new Float32Array([x]).buffer)];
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
      if (c.aead) { field(8, 0); varint(1); }
    }));
  }
  if (lora) {
    msg(2, sub(() => {
      field(1, 0); varint(lora.usePreset === false ? 0 : 1);
      if (lora.preset) { field(2, 0); varint(lora.preset); }
      if (lora.bandwidth) { field(3, 0); varint(lora.bandwidth); }
      if (lora.sf) { field(4, 0); varint(lora.sf); }
      if (lora.cr) { field(5, 0); varint(lora.cr); }
      if (lora.offset) { field(6, 5); bytes.push(...f32bytes(lora.offset)); }
      field(7, 0); varint(lora.region);
      if (lora.txPower) { field(10, 0); varint(lora.txPower); }
      if (lora.channelNum) { field(11, 0); varint(lora.channelNum); }
      if (lora.overrideFreq) { field(14, 5); bytes.push(...f32bytes(lora.overrideFreq)); }
      if (lora.okToMqtt) { field(105, 0); varint(1); }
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
  go('#fw=28&r=EU_868&p=LONG_SLOW&pcr=5');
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
t('decoder: a link without coding_rate runs LongSlow at 4/5 on 2.7.20+, at 4/8 on 2.8', () => {
  go('#fw=27&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 1, region: 3 } }));
  ok(/SF12 · 4\/5/.test(html('#lout')), html('#lout'));
  go('#fw=28&r=EU_868');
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
// Review fixes, channel calculator
const fnotes = () => html('#fnotes');
t('a small crystal offset on the national network slot is not a false alarm', () => {
  go('#r=EU_433&p=LONG_FAST&s=1&f=0.002');
  ok(!/national network is on/.test(fnotes()), fnotes());
});
t('the national network slot with another preset names the preset, not the frequency', () => {
  go('#r=EU_433&p=MEDIUM_FAST&s=1');
  ok(/MediumFast/.test(fnotes()) && /LongFast/.test(fnotes()) && !/433\.125 MHz, so it will not hear/.test(fnotes()), fnotes());
});
t('a coding rate set for a preset does not change the preset table on Custom', () => {
  go('#r=EU_868&p=LONG_FAST&pcr=8'); ok(/4\/8/.test(html('#tbl')));
  go('#r=EU_868&p=CUSTOM&pcr=8');
  ok(/SF11 · 4\/5/.test(html('#tbl')), html('#tbl').slice(0, 400));
});
t('“Default” with a pinned slot does not say the slot comes from the preset name', () => {
  go('#r=EU_433&p=LONG_FAST&s=1&n=Default');
  ok(/counts as no name/.test(fnotes()) && !/comes from the preset name/.test(fnotes()) && /pinned/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&n=Default');
  ok(/comes from the preset name/.test(fnotes()), fnotes());
});
t('the 2.7 coding-rate rule is labelled 2.7.18 and later', () => {
  go('#fw=27&r=EU_868&p=LONG_SLOW&pcr=5'); ok(/2\.7\.18/.test(text('#pcrNote')), text('#pcrNote'));
  go('#fw=28&r=EU_868&p=LONG_SLOW&pcr=5'); ok(/2\.7\.18/.test(text('#pcrNote')), text('#pcrNote'));
});
t('a link with a preset number the firmware does not know shows what the node runs', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 2, region: 3 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3 } }));
  ok(/#2/.test(html('#lout')) && /default preset, LongFast/.test(html('#lout')), html('#lout'));
  ok(!/has no radio settings/.test(html('#cmp')) && /Same frequency/.test(html('#cmp')), html('#cmp'));
});
t('a linked transmit power over the region limit shows what the node sends', () => {
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, txPower: 22, channelNum: 1 } }));
  ok(/22 dBm/.test(html('#lout')) && /sends 10/.test(html('#lout')), html('#lout'));
});
t('a single link on EU_433 LongFast without slot 1 is told about the national network', () => {
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2 } }));
  ok(/national network is on 433\.125/.test(html('#lout')), html('#lout'));
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 14, channelNum: 1 } }));
  ok(!/class="callout (warn|bad)"><b class="lead">[^<]*national network/.test(html('#lout')), html('#lout'));
});
t('a channel name too long for the node says the node cannot take it', () => {
  decode(linkOf({ channels: [{ psk: [1], name: 'Україна' }], lora: { preset: 0, region: 2 } }));
  ok(/cannot take/.test(html('#lout')) && !/for the part that fits/.test(html('#lout')), html('#lout'));
});
t('the UA_433 label agrees with the national network\'s QR code, which sets UA_433 slot 1', () => {
  for (const l of ['en', 'ru', 'uk']) {
    const s = REGION.UA_433.label[l];
    ok(!/(uses|работает на|працює на) EU_433/.test(s) && /433[.,]125/.test(s) && /QR/.test(s), l + ': ' + s);
  }
});
t('SF5 and SF6 count 6.25 preamble symbols and no +8 in the payload, as the Semtech datasheets and RadioLib do', () => {
  near(airtime(50, { bw: 250, sf: 5, cr: 5 }).ms, 17.312, 0.001);
  near(airtime(50, { bw: 125, sf: 6, cr: 5 }).ms, 61.568, 0.001);
  near(airtime(50, { bw: 812.5, sf: 5, cr: 5 }, true).ms, 5.1692, 0.001);
  near(airtime(50, { bw: 812.5, sf: 6, cr: 8 }, true).ms, 13.4105, 0.001);
  near(airtime(50, { bw: 250, sf: 7, cr: 5 }).ms, 52.864, 0.001);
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
  go('#fw=28&r=EU_433');
  decode(linkOf({ channels: [{ psk: [1], name: 'Україна' }], lora: { preset: 0, region: 2 } }));
  ok(/14 bytes/.test(html('#lout')), html('#lout'));
  const h = channelHash('Украї', keyInfo(Uint8Array.from([1])), false);
  ok(html('#lout').includes('0x' + h.toString(16).padStart(2, '0')), html('#lout'));
  const want = radioPlan({ fw: '28', region: 'EU_433', usePreset: true, preset: 'LONG_FAST', channelNum: 0, name: 'Украї' });
  ok(html('#lout').includes(String(want.freq)), html('#lout'));
});

// 4. The firmware's own checks on a link's settings (RadioInterface.cpp, Channels.cpp)
const cmp = () => html('#cmp');
t('EU_868 + ShortTurbo runs the region default, LongFast on 869.525', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 8, region: 3 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3 } }));
  ok(/Same frequency and modem/.test(cmp()), cmp());
  ok(/869\.525/.test(html('#lout')) && /ShortTurbo/.test(html('#lout')), html('#lout'));
  ok(/Shared channels: <b>LongFast<\/b>/.test(cmp()), cmp());
});
t('firmware 2.7 also falls back to LongFast: 500 kHz does not fit EU_868', () => {
  go('#fw=27&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 8, region: 3 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3 } }));
  ok(/Same frequency and modem/.test(cmp()), cmp());
  go('#fw=27&r=EU_868&p=SHORT_TURBO');
  near(plan().freq, 869.525, 0.0005);
  ok(/LongFast/.test(html('#fnotes')) && !/does not fit in this region/.test(html('#fnotes')), html('#fnotes'));
});
t('EU_868 + LiteFast moves the node to EU_866', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 10, region: 3 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 10, region: 29 } }));
  ok(/Same frequency and modem/.test(cmp()), cmp());
  ok(/EU_866/.test(html('#lout')), html('#lout'));
  eq(radioPlan({ fw: '28', region: 'EU_868', usePreset: true, preset: 'LITE_FAST', channelNum: 0, name: '' }).r.code, 'EU_866');
  eq(radioPlan({ fw: '28', region: 'EU_866', usePreset: true, preset: 'LONG_FAST', channelNum: 0, name: '' }).r.code, 'EU_868');
  eq(radioPlan({ fw: '28', region: 'US', usePreset: true, preset: 'LITE_FAST', channelNum: 0, name: '' }).preset, 'LONG_FAST');
});
t('2.7 does not know the 2.8 presets: LongFast settings, hashed as "Invalid"', () => {
  const p = radioPlan({ fw: '27', region: 'US', usePreset: true, preset: 'LITE_FAST', channelNum: 0, name: '' });
  eq(p.params, { bw: 250, sf: 11, cr: 5 });
  eq(p.name, 'Invalid');
});
t('a channel named "Default" is the default channel', () => {
  go('#r=US');
  decode(linkOf({ channels: [{ psk: [1], name: 'Default' }], lora: { preset: 0, region: 1 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 1 } }));
  ok(/Same frequency and modem/.test(cmp()), cmp());
  ok(/slot 20 of 104/.test(html('#lout')), html('#lout'));
  ok(/Shared channels: <b>LongFast<\/b>/.test(cmp()), cmp());
  go('#r=US&n=Default');
  eq(plan().slot, 20);
  ok(/Default/.test(html('#fnotes')), html('#fnotes'));
});
t('a secondary channel with no key uses the primary key', () => {
  go('#r=EU_868');
  const own = Array.from({ length: 16 }, (_, i) => i * 7 + 3);
  decode(linkOf({ channels: [{ psk: own }, { name: 'Hike' }], lora: { preset: 0, region: 3 } }), linkOf({ channels: [{ psk: own }, { psk: own, name: 'Hike' }], lora: { preset: 0, region: 3 } }));
  ok(/<b>Hike<\/b>/.test(cmp().split('Shared channels')[1] || ''), cmp());
  ok(!/No encryption/.test(html('#lout')), html('#lout'));
  ok(/primary/i.test(html('#lout').split('Hike')[1] || ''), html('#lout'));
  ok(!/can be read by anyone/.test(html('#lout')), html('#lout'));
});
t('AEAD counts only on 2.8 and only with a key', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1], aead: true }], lora: { preset: 0, region: 3 } }));
  const k = keyInfo(Uint8Array.from([1]));
  ok(html('#lout').includes('0x' + channelHash('LongFast', k, true).toString(16).padStart(2, '0')), html('#lout'));
  go('#fw=27&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1], aead: true }], lora: { preset: 0, region: 3 } }));
  ok(html('#lout').includes('0x' + channelHash('LongFast', k, false).toString(16).padStart(2, '0')), html('#lout'));
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [0], aead: true }], lora: { preset: 0, region: 3 } }));
  ok(html('#lout').includes('0x' + channelHash('LongFast', keyInfo(Uint8Array.from([0])), false).toString(16).padStart(2, '0')), html('#lout'));
});

// 7. Out-of-range numbers: mark the field, give the limits, say the result is not for the typed value
const invalid = id => String(RH.$('#' + id).ariaInvalid) === 'true';
t('a spreading factor of 20 is marked, not used, and the result says so', () => {
  go('#r=EU_868&p=CUSTOM&bw=250&sf=11&cr=5');
  input('sf', '20');
  eq(S.sf, 11);
  ok(invalid('sf'), 'sf not marked');
  ok(/5/.test(text('#sfErr')) && /12/.test(text('#sfErr')), text('#sfErr'));
  ok(/not for the value you typed/.test(html('#stale')) && /11/.test(html('#stale')), html('#stale'));
  input('sf', '9');
  eq(S.sf, 9);
  ok(!invalid('sf'), 'sf still marked');
  eq(text('#sfErr'), '');
  eq(html('#stale'), '');
});
t('coding rate, slot and override are checked the same way', () => {
  go('#r=EU_868&p=CUSTOM&bw=250&sf=11&cr=5');
  input('cr', '9'); eq(S.cr, 5); ok(invalid('cr'));
  input('cr', ''); eq(S.cr, 5); ok(invalid('cr'));
  input('cr', '7'); eq(S.cr, 7); ok(!invalid('cr'));
  input('slot', '-1'); eq(S.s, 0); ok(invalid('slot')); ok(/0/.test(text('#slotErr')), text('#slotErr'));
  input('slot', '2.5'); eq(S.s, 0); ok(invalid('slot'));
  input('slot', ''); eq(S.s, 0); ok(!invalid('slot'));
  input('ovr', '-3'); eq(S.o, 0); ok(invalid('ovr')); ok(html('#stale').length > 0);
  input('ovr', '0'); ok(!invalid('ovr')); eq(html('#stale'), '');
  input('ovr', '433.125'); input('ovr', '-1'); ok(/433\.125/.test(html('#stale')), html('#stale'));
  input('ovr', '0');
});
t('a hidden custom field does not hold up a preset result', () => {
  go('#r=EU_868&p=CUSTOM&bw=250&sf=11&cr=5');
  input('sf', '30');
  change('preset', 'LONG_FAST');
  eq(html('#stale'), '');
});
t('an out-of-range value in the URL is marked too', () => {
  go('#r=EU_868&p=CUSTOM&bw=250&sf=20&cr=5');
  eq(S.sf, 11);
  ok(invalid('sf'));
  eq(String(RH.$('#sf').value), '20');
  ok(/not for the value you typed/.test(html('#stale')), html('#stale'));
  go('#r=EU_868&p=CUSTOM&bw=250&sf=10&cr=5');
  ok(!invalid('sf')); eq(html('#stale'), '');
});

// Audit fixes. Firmware 2.8 has only alpha builds (api.meshtastic.org/github/firmware/list): the stable 2.7 line is
// the default, 2.8 is labelled alpha, and links that say fw=28 still open on 2.8.
const lout = () => html('#lout');
const inLang = (l, fn) => { RH.lang = l; try { fn(); } finally { RH.lang = 'en'; } };
t('the default firmware is the stable 2.7 line; 2.8 is labelled alpha; fw=28 links still work', () => {
  go('');
  eq(S.fw, '27');
  ok(!/fw=/.test(location.hash), location.hash);
  for (const l of ['en', 'ru', 'uk']) ok(/alpha|альфа/.test(D.fw28[l]) && /2\.8/.test(D.fw28[l]) && /stable|стабильн|стабільн/.test(D.fw27[l]), l + ': ' + D.fw28[l] + ' / ' + D.fw27[l]);
  go('#r=UA_433&p=MEDIUM_FAST');
  eq(plan().count, 6);
  go('#fw=28&r=UA_433&p=MEDIUM_FAST');
  eq(S.fw, '28'); eq(plan().count, 7);
  ok(/fw=28/.test(location.hash), location.hash);
  change('fw', '27');
  ok(!/fw=/.test(location.hash), location.hash);
});
t('2.8-only regions and presets say the release is an alpha', () => {
  go('#fw=28&r=EU_866');
  ok(/alpha/.test(text('#rnote')), text('#rnote'));
  ok(/alpha/.test(html('#region')), html('#region').slice(0, 300));
});
t('a link card shows when 2.7 and 2.8 put the link on different slots', () => {
  const ua433mf = 'https://meshtastic.org/e/#CgMSAQESCAgBEAQ4DkgB';   // UA_433, MediumFast, no pinned slot
  go('#fw=28&r=EU_433');
  decode(ua433mf);
  ok(/434\.375/.test(lout()) && /disagree/.test(lout()), lout());
  go('#r=EU_433');
  decode(ua433mf);
  ok(/433\.125 MHz<\/b> · slot 1 of 6/.test(lout()) && /disagree/.test(lout()), lout());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 4, region: 14, channelNum: 1 } }));
  ok(!/disagree/.test(lout()), lout());
});
t('every region with its firmware line, for the pages that need only frequency and power', () => {
  const all = regionsAll();
  eq(all.length, REGIONS.length);
  const ua = all.find(r => r.code === 'UA_868'), eu866 = all.find(r => r.code === 'EU_866'), eu433 = all.find(r => r.code === 'EU_433');
  for (const l of ['en', 'ru', 'uk']) {
    ok(/2\.7/.test(ua.label[l]) && /2\.7/.test(ua.tag[l]), l + ': ' + ua.label[l]);
    ok(/2\.8/.test(eu866.tag[l]) && /alpha|альфа/.test(eu866.tag[l]) && eu866.label[l].includes(eu866.tag[l]), l + ': ' + eu866.label[l]);
  }
  ok(!eu433.tag && eu433.label === REGION.EU_433.label, 'EU_433 is in both lines');
  eq(ua.pow, 14); eq(ua.duty, 1);
});
t('EU_868 is where UA_868 nodes go in 2.8, not their former home', () => {
  for (const l of ['en', 'ru', 'uk']) ok(!/former|бывш|колишн/.test(REGION.EU_868.label[l]) && /UA_868/.test(REGION.EU_868.label[l]) && /2\.8/.test(REGION.EU_868.label[l]), l + ': ' + REGION.EU_868.label[l]);
});
t('Singapore is spelt Сінгапур in Ukrainian', () => {
  eq(REGION.SG_923.label.uk, 'Сінгапур');
});

// 2.7.20+ AdminModule stores coding_rate 0 as 5 on every LoRa save, and applyModemConfig then sends the 4/8 presets
// at 4/5 (firmware v2.7.26 AdminModule.cpp, RadioInterface.cpp).
t('2.7.20 and later send LongSlow, LongMod and LongTurbo at 4/5 unless a coding rate is set', () => {
  go('#r=EU_433&p=LONG_SLOW');
  eq(plan().params.cr, 5);
  ok(/^2\.56/.test(html('#air')), html('#air'));   // the 49-byte default message
  ok(/2\.7\.20/.test(text('#pcrNote')) && /4\/5/.test(text('#pcrNote')), text('#pcrNote'));
  ok(/2\.7\.20/.test(html('#pcr')) && !/As the preset \(4\/8\)/.test(html('#pcr')), html('#pcr'));
  ok(/SF12 · 4\/5/.test(html('#tbl')), html('#tbl'));
  go('#r=EU_433&p=LONG_SLOW&pcr=8');
  eq(plan().params.cr, 8);
  go('#r=EU_433&p=LONG_FAST');
  eq(plan().params.cr, 5);
  ok(!/2\.7\.20/.test(text('#pcrNote')), text('#pcrNote'));
  go('#fw=28&r=EU_433&p=LONG_SLOW');
  eq(plan().params.cr, 8);
  ok(/As the preset \(4\/8\)/.test(html('#pcr')), html('#pcr'));
});
// 2.7 bwCodeToKHz maps only 31, 62, 200, 400, 800 and 1600 (MeshRadio.h v2.7.26); RadioLib refuses 8, 16 and 42 kHz
t('2.7 keeps custom 7.8–41.7 kHz as whole kHz: 15.6 is refused, 10.4 and 20.8 get a 10 and 21 kHz slot grid', () => {
  go('#r=EU_433&p=CUSTOM&bw=15.6&sf=7&cr=5');
  ok(/16 kHz/.test(fnotes()) && /off the mesh/.test(fnotes()), fnotes());
  go('#r=EU_433&p=CUSTOM&bw=10.4&sf=7&cr=5');
  eq(plan().count, 100);
  ok(/10 kHz/.test(fnotes()) && !/off the mesh/.test(fnotes()), fnotes());
  go('#r=EU_433&p=CUSTOM&bw=20.8&sf=7&cr=5');
  eq(plan().count, 47);
  go('#r=EU_433&p=CUSTOM&bw=31.25&sf=7&cr=5');
  ok(!/off the mesh|kHz apart/.test(fnotes()), fnotes());
  go('#fw=28&r=EU_433&p=CUSTOM&bw=10.4&sf=7&cr=5');
  eq(plan().count, 96);
  ok(!/off the mesh|kHz apart/.test(fnotes()), fnotes());
  go('#r=EU_433');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { usePreset: false, bandwidth: 16, sf: 7, cr: 5, region: 2 } }));
  ok(/off the mesh/.test(lout()), lout());
});

// The 433 MHz band the rules allow: 433.05–434.79 MHz (ERC/REC 70-03), 433.04–434.79 MHz in Ukraine (Cabinet
// resolution 262-2026-п, item 50). The firmware's EU_433 and UA_433 both start at 433.0 MHz.
t('slot 1 on EU_433 and UA_433 sticks out below the band; UA_433 slot 7 is inside it', () => {
  go('#fw=28&r=EU_433&p=LONG_FAST&s=1');
  ok(/50 kHz below 433\.05/.test(fnotes()), fnotes());
  go('#fw=28&r=UA_433&p=LONG_FAST&s=1');
  ok(/40 kHz below 433\.04/.test(fnotes()), fnotes());
  go('#fw=28&r=UA_433&p=LONG_FAST&s=7');
  ok(!/sticks out|outside the band/.test(fnotes()), fnotes());
  go('#fw=28&r=EU_433&p=LONG_FAST&s=4');
  ok(!/sticks out|outside the band/.test(fnotes()), fnotes());
  go('#fw=28&r=PH_433&p=LONG_FAST&s=7');
  ok(/50 kHz past 434\.7/.test(fnotes()), fnotes());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 14, channelNum: 1 } }));
  ok(/40 kHz below 433\.04/.test(lout()), lout());
});
t('an override frequency or offset outside the band is flagged, and an override shows no slot', () => {
  go('#r=EU_433&p=LONG_FAST&o=435');
  ok(/outside the band/.test(fnotes()), fnotes());
  ok(!/4 of 4/.test(html('#fstats')), html('#fstats'));
  ok(!/yours is slot/.test(html('#strip')), html('#strip'));
  go('#r=EU_433&p=LONG_FAST&f=1');
  ok(/210 kHz past 434\.79/.test(fnotes()), fnotes());
  go('#r=EU_433');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, overrideFreq: 433.5 } }));
  ok(!/slot 4 of 4/.test(lout()) && /replaces the slot/.test(lout()), lout());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, overrideFreq: 435 } }));
  ok(/outside the band/.test(lout()), lout());
});

// Ukraine's national network: its QR code (meshtastic.kyiv.ua/join) sets LongFast, slot 1 and channels with private keys
const warnsAboutNet = () => /class="callout (warn|bad)"><b class="lead">[^<]*national network/.test(fnotes());
t('LongFast’s modem on 433.125 under another name hears the national network; it is not told the opposite', () => {
  go('#r=EU_433&p=CUSTOM&bw=250&sf=11&cr=5&s=1');
  ok(!/do not hear/.test(fnotes()) && /relays/.test(fnotes()) && /keys/.test(fnotes()) && /“Custom”/.test(fnotes()), fnotes());
  ok(!warnsAboutNet(), fnotes());
  go('#r=EU_433&p=CUSTOM&bw=250&sf=10&cr=5&s=1');
  ok(/do not hear/.test(fnotes()), fnotes());
});
t('slot 1 by hand only matches the national network’s frequency; its QR code brings the keys', () => {
  go('#r=EU_433&p=LONG_FAST');
  ok(!/or scan the code\./.test(fnotes()) && /keys/.test(fnotes()) && /cannot read/.test(fnotes()) && /Frequency slot = 1/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&s=1');
  ok(/keys/.test(fnotes()) && /relays/.test(fnotes()), fnotes());
  ok(!warnsAboutNet(), fnotes());
});
t('the Russian and Ukrainian note for other settings on 433.125 is grammatical', () => {
  inLang('uk', () => { go('#r=EU_433&p=CUSTOM&bw=250&sf=10&cr=5&s=1'); ok(/але з власними налаштуваннями/.test(fnotes()), fnotes()); });
  inLang('ru', () => { go('#r=EU_433&p=CUSTOM&bw=250&sf=10&cr=5&s=1'); ok(/но со своими настройками/.test(fnotes()), fnotes()); });
  inLang('uk', () => { go('#r=EU_433&p=MEDIUM_FAST&s=1'); ok(/але з MediumFast/.test(fnotes()), fnotes()); });
});
t('a channel name on EU_433 or UA_433 gets no slot advice that contradicts the national network', () => {
  go('#r=EU_433&p=LONG_FAST&n=Lviv');
  ok(!/Frequency slot = 4/.test(fnotes()) && /Frequency slot = 1/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&n=Kyiv');
  eq(plan().slot, 1);
  ok(!/Frequency slot = 4/.test(fnotes()), fnotes());
  go('#r=UA_433&p=LONG_FAST&n=Lviv');
  ok(!/To stay with them/.test(fnotes()), fnotes());
  go('#r=US&p=LONG_FAST&n=Lviv');
  ok(/To stay with them, set Frequency slot = \d+/.test(fnotes()), fnotes());
});
t('with an override or offset, the national-network advice says to clear it, and only what is needed', () => {
  go('#r=EU_433&p=LONG_FAST&o=433.5');
  ok(/Override frequency = 0/.test(fnotes()) && /Frequency slot = 1/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&o=433.175');
  ok(/Override frequency = 0/.test(fnotes()) && !/choose LongFast/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&s=1&o=433.875');
  ok(/Override frequency = 0/.test(fnotes()) && !/Frequency slot = 1/.test(fnotes()), fnotes());
  go('#r=EU_433&p=LONG_FAST&s=1&f=1');
  ok(/Frequency offset = 0/.test(fnotes()), fnotes());
});

// Channel links as the Android and iOS apps read them: add=true before the # or inside the fragment, <…> stripped; an
// add link (and a link with no LoRa settings, which they can only add) keeps the node's radio and appends secondaries.
const NET_LIKE = linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 14, channelNum: 1 } });
const HIKE_ADD = 'https://meshtastic.org/e/?add=true#ChgSEAUSHyw5RlNgbXqHlKGuu8gaBEhpa2USBggBOAJIAQ';
t('links with add=true in the fragment, in <…> or quotes, or with a full stop or line break still decode', () => {
  go('#r=EU_433');
  for (const v of [NET_LIKE + '?add=true', NET_LIKE + '?source=ios&add=true', '<' + NET_LIKE + '>', '"' + NET_LIKE + '"', NET_LIKE + '.', NET_LIKE.replace('#', '\n#'), NET_LIKE + ' \n']) {
    decode(v);
    ok(!/not a channel link|cut off/.test(lout()) && /link-card/.test(lout()), JSON.stringify(v) + ': ' + lout());
  }
  decode(NET_LIKE + '?add=true');
  ok(/adds channels/.test(lout()), lout());
  decode(NET_LIKE.replace('#', '#%'));
  ok(/“%”/.test(lout()), lout());
});
t('an add link keeps the node’s radio settings and adds its channels as secondaries', () => {
  go('#r=EU_433&p=LONG_FAST');
  decode(HIKE_ADD);
  ok(/adds channels/.test(lout()) && /keeps its own region/.test(lout()) && /<b>Hike<\/b>/.test(lout()), lout());
  ok(!/433\.625/.test(lout()) && !/national network/.test(lout()) && !/>primary</.test(lout()), lout());
  go('#r=EU_433&p=MEDIUM_FAST');
  decode(linkOf({ channels: [{ psk: [1] }, { name: 'Hike' }], lora: { preset: 0, region: 2 } }).replace('/e/#', '/e/?add=true#'));
  ok(/<b>MediumFast<\/b>/.test(lout()) && /your node’s primary channel/.test(lout()), lout());
  decode(HIKE_ADD, linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2 } }));
  ok(/Link A adds channels/.test(cmp()) && !/Same frequency|Different/.test(cmp()), cmp());
});
t('a link with no radio settings adds channels too', () => {
  decode(linkOf({ channels: [{ psk: [1], name: 'Hike' }] }));
  ok(/adds channels/.test(lout()) && !/replaces channels/.test(lout()), lout());
});
t('the comparison says why only the channels are compared', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 15 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3 } }));
  ok(/region in link A cannot be checked/.test(cmp()) && !/no radio settings/.test(cmp()), cmp());
  decode(linkOf({ channels: [{ psk: [1] }] }), linkOf({ channels: [{ psk: [1] }] }));
  ok(/Neither link/.test(cmp()) && !/One of the links/.test(cmp()), cmp());
});

// Comparing two links
const LF1 = 'https://meshtastic.org/e/#CgMSAQESCAgBOAJIAVgB';   // EU_433 LongFast, slot 1
t('a small crystal offset on one node does not split the comparison; a large one does', () => {
  go('#r=EU_433');
  decode('https://meshtastic.org/e/#CgMSAQESDQgBOAJIAVgBNW8SAzs', LF1);   // the same with frequency_offset 0.002
  ok(/Same frequency and modem/.test(cmp()) && !/cannot hear/.test(cmp()) && /2 kHz/.test(cmp()), cmp());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, channelNum: 1, offset: 0.2 } }), LF1);
  ok(/Different frequency/.test(cmp()), cmp());
});
t('AEAD on only one node is not a shared channel', () => {
  go('#fw=28&r=EU_433');
  decode('https://meshtastic.org/e/#CgUSAQFAARIICAE4AlgBSAE', LF1);
  ok(!/Shared channels/.test(cmp()) && /AEAD/.test(cmp()), cmp());
});
t('matching channels on radios that cannot hear each other are not called readable, nor relayed', () => {
  go('#r=EU_433');
  decode(LF1, 'https://meshtastic.org/e/#Cg0SAQEaCExvbmdGYXN0EgoIARAEOAJYAUgB');   // a channel named LongFast on MediumFast
  ok(/Different modem/.test(cmp()) && !/can be read on both nodes/.test(cmp()) && /will not hear each other/.test(cmp()), cmp());
  decode(linkOf({ channels: [{ psk: [1], name: 'A' }], lora: { preset: 0, region: 2, channelNum: 1 } }), linkOf({ channels: [{ psk: [1], name: 'B' }], lora: { preset: 4, region: 2, channelNum: 1 } }));
  ok(/No shared channel/.test(cmp()) && !/relay/.test(cmp()), cmp());
});
t('two regions are said to differ in limits only where they do', () => {
  go('#r=EU_433');
  decode(NET_LIKE, linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, channelNum: 1 } }));
  ok(/Same frequency/.test(cmp()) && !/limits differ/.test(cmp()) && /same power and duty-cycle limits/.test(cmp()), cmp());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 3, overrideFreq: 869 } }), linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 9, overrideFreq: 869 } }));
  ok(/power 27 and 20 dBm/.test(cmp()) && /duty cycle 10% and no limit/.test(cmp()), cmp());
});
t('TX power and OK to MQTT are the link’s values, which the apps do not apply; no position settings means not shared', () => {
  go('#r=EU_433');
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2, txPower: 22, okToMqtt: true } }));
  eq((lout().match(/the Android and iOS apps keep the node’s own value/g) || []).length, 2);
  decode('https://meshtastic.org/e/#CgUSAQE6AAoKEgEBGgFBOgIIDRIICAE4AkgBWAE');   // empty module settings, then precision 13
  ok(/<td data-label="Position">not shared<\/td>/.test(lout()) && /≈2\.9/.test(lout()), lout());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 2 } }));
  ok(/<td data-label="Position">not shared<\/td>/.test(lout()), lout());
});
t('link cards follow the form’s firmware and region', () => {
  go('#fw=28&r=EU_433');
  decode('https://meshtastic.org/e/#CgkSAQEaBEt5aXYSBggBOA5IAQ');   // UA_433 LongFast, primary "Kyiv"
  ok(/433\.375 MHz<\/b> · slot 2 of 7/.test(lout()), lout());
  change('fw', '27');
  ok(/433\.125 MHz<\/b> · slot 1 of 6/.test(lout()), lout());
  decode(linkOf({ channels: [{ psk: [1] }], lora: { preset: 0, region: 0 } }));
  change('region', 'EU_868');
  ok(/EU_868 from the form/.test(lout()), lout());
  go('#r=UA_433');
  ok(/UA_433 from the form/.test(lout()), lout());
  fire('click', '#reset');
  ok(/EU_433 from the form/.test(lout()), lout());
});

// Custom bandwidth: only the values the form offers for the region
t('a bandwidth in the URL that the list does not have is marked and not used', () => {
  for (const bw of ['0', '3', '-250', '100', '62', '0.001']) {
    go('#r=EU_433&p=CUSTOM&bw=' + bw + '&sf=11&cr=5');
    eq(S.bw, 250);
    ok(invalid('bw'), 'bw=' + bw + ' not marked');
    ok(/not for the value you typed/.test(html('#stale')) && /Bandwidth/.test(html('#stale')), html('#stale'));
    ok(!/Infinity|of -/.test(html('#fstats')), html('#fstats'));
  }
  go('#r=EU_433&p=CUSTOM&bw=62.5&sf=11&cr=5');
  eq(S.bw, 62.5); ok(!invalid('bw')); eq(html('#stale'), '');
  go('#r=LORA_24&p=CUSTOM&bw=812.5&sf=11&cr=5');
  eq(S.bw, 812.5); ok(!invalid('bw'));
  go('#r=EU_433&p=CUSTOM&bw=812.5&sf=11&cr=5');
  eq(S.bw, 250); ok(invalid('bw'));
  change('bw', '125');
  eq(S.bw, 125); ok(!invalid('bw')); eq(html('#stale'), '');
});
t('switching to a sub-GHz region drops a 2.4 GHz-only bandwidth', () => {
  go('#r=LORA_24&p=CUSTOM&bw=812.5&sf=11&cr=5');
  change('region', 'EU_433');
  eq(S.bw, 250);
  ok(/value="250" selected/.test(html('#bw')), html('#bw'));
});
t('kHz values have no spurious decimals', () => {
  FMT = (n, d) => n.toFixed(d);
  try {
    go('#fw=28&r=EU_866&p=LITE_FAST');
    ok(/600 kHz/.test(html('#fstats')) && !/600\.0/.test(html('#fstats')), html('#fstats'));
    go('#fw=28&r=LORA_24&p=CUSTOM&bw=203.125&sf=7&cr=5');
    ok(/203\.125 kHz/.test(html('#fstats')), html('#fstats'));
  } finally { FMT = null; }
});

// Russian and Ukrainian: a noun after a number agrees with it (1 слот, 2–4 слоти/слота, 5+ слотів/слотов)
t('Ukrainian and Russian counts agree with the number', () => {
  inLang('uk', () => {
    go('#fw=28&r=EU_433&p=LONG_FAST&s=5');
    ok(/лише 4 слоти/.test(fnotes()), fnotes());
    ok(/поділено на 4 слоти/.test(html('#strip')), html('#strip'));
    go('#r=EU_868&p=SHORT_TURBO');   // 2.7 falls back to LongFast: one slot
    ok(/поділено на 1 слот;/.test(html('#strip')), html('#strip'));
    go('#fw=28&r=EU_433&p=SHORT_TURBO&s=9');
    ok(/лише 2 слоти/.test(fnotes()) && /нараховує 2 слоти/.test(fnotes()), fnotes());
    input('msg', 'Привіт');
    ok(/^12 байтів тексту · пакет 34 байти/.test(text('#msgInfo')), text('#msgInfo'));
    ok(/34 байти/.test(html('#astats')), html('#astats'));
    input('msg', 'ok');
    ok(/^2 байти тексту · пакет 24 байти/.test(text('#msgInfo')), text('#msgInfo'));
    input('msg', 'x'.repeat(240));
    ok(/лишається 232 байти/.test(html('#anotes')), html('#anotes'));
    go('#r=US&n=' + encodeURIComponent('Житомирщина'));
    ok(/займає 22 байти/.test(text('#nameInfo')), text('#nameInfo'));
  });
  inLang('ru', () => {
    go('#fw=28&r=EU_433&p=LONG_FAST&s=9');
    ok(/всего 4 слота/.test(fnotes()) && /разбита на 4 слота/.test(html('#strip')), fnotes());
    go('#r=EU_868&p=LONG_FAST');
    ok(/разбита на 1 слот;/.test(html('#strip')), html('#strip'));
    input('msg', 'Привет');
    ok(/^12 байт текста · пакет 34 байта/.test(text('#msgInfo')), text('#msgInfo'));
    decode(linkOf({ channels: [{ psk: [1], name: 'Житомирщина' }], lora: { preset: 0, region: 2 } }));
    ok(/занимает 22 байта/.test(lout()) && />22 байта</.test(lout()), lout());
  });
  inLang('en', () => {
    input('msg', 'a');
    ok(/^1 byte of text/.test(text('#msgInfo')), text('#msgInfo'));
  });
  fire('click', '#reset');
});
t('the byte note does not blame Cyrillic for emoji', () => {
  inLang('ru', () => {
    go('#r=UA_433&p=LONG_FAST');
    input('msg', 'ok 👍');
    ok(/эмодзи/.test(text('#msgInfo')), text('#msgInfo'));
  });
  inLang('uk', () => {
    input('msg', 'ok 👍');
    ok(/емодзі/.test(text('#msgInfo')), text('#msgInfo'));
    input('name', '😀😀');
    ok(/емодзі/.test(text('#nameInfo')), text('#nameInfo'));
  });
  input('name', '');
  fire('click', '#reset');
});

// Screen readers: one short status line, written only when it changes, instead of a live Frequency panel
const BODY = read('pages/meshtastic-channel-calculator/body.html');
function counting(sel) {
  const el = RH.$(sel), log = [];
  ELEMENTS.set(sel, new Proxy({}, { get: (_, k) => el[k], set: (_, k, v) => { log.push(k); el[k] = v; return true; } }));
  return log;
}
t('the Frequency panel is not a live region; a short status line is', () => {
  ok(!/<section class="panel" aria-live/.test(BODY), 'the Frequency section still has aria-live');
  ok(/role="status" id="live"/.test(BODY) && /role="status" id="linkLive"/.test(BODY), 'no status lines');
  go('#r=UA_433&p=LONG_FAST&s=1');
  ok(/433\.125 MHz/.test(text('#live')) && /slot 1 of 6/.test(text('#live')) && /time on air/.test(text('#live')), text('#live'));
});
t('typing re-announces nothing until the result changes', () => {
  go('#r=UA_433&p=LONG_FAST');
  input('msg', 'a');
  const live = counting('#live'), stale = counting('#stale');
  try {
    input('msg', 'ab'); input('msg', 'abc');   // the same airtime: nothing to announce
    eq(live.length, 0); eq(stale.length, 0);
    input('msg', 'x'.repeat(120));
    eq(live.length, 1); ok(/time on air/.test(text('#live')), text('#live'));
    input('slot', '-1'); input('slot', '-2');
    eq(stale.length, 1);
  } finally { ELEMENTS.delete('#live'); ELEMENTS.delete('#stale'); fire('click', '#reset'); }
});
t('link results and errors are announced', () => {
  decode('https://meshtastic.org/e/#%%');
  ok(/Link A: This is not a channel link/.test(text('#linkLive')), text('#linkLive'));
  decode(LF1, NET_LIKE);
  ok(/Link A: read/.test(text('#linkLive')) && /Same frequency and modem/.test(text('#linkLive')) && !/</.test(text('#linkLive')), text('#linkLive'));
});
t('the Sources text in the page matches the script: 2.7 counts slots with floor()', () => {
  ok(/Firmware 2\.7\.x counts slots with floor\(\) instead of round\(\); the page follows whichever version you pick\./.test(BODY) && !/same arithmetic/.test(BODY), 'body.html ab2');
});


t('on the network slot with another preset, the note says the QR code also brings the network channels', () => {
  go('#r=EU_433&p=MEDIUM_FAST&s=1');
  ok(/do not hear each other/.test(fnotes()) && /channels and keys/.test(fnotes()), fnotes());
});


t('the preset menu shows the coding rate the node sends: 4/5 for LongSlow on 2.7, 4/8 on 2.8, the set one when set', () => {
  const opt = k => (html('#preset').match(new RegExp('value="' + k + '"[^>]*>([^<]*)<')) || [])[1] || '';
  go('#fw=27&r=EU_433&p=LONG_SLOW'); ok(/SF12 · 4\/5/.test(opt('LONG_SLOW')), opt('LONG_SLOW'));
  go('#fw=28&r=EU_433&p=LONG_SLOW'); ok(/SF12 · 4\/8/.test(opt('LONG_SLOW')), opt('LONG_SLOW'));
  go('#fw=27&r=EU_433&p=LONG_FAST&pcr=7'); ok(/SF12 · 4\/7/.test(opt('LONG_SLOW')) && /SF11 · 4\/7/.test(opt('LONG_FAST')), opt('LONG_SLOW') + ' | ' + opt('LONG_FAST'));
});


t('2.7.20+ keeps a stored coding rate of 4, which applyModemConfig ignores: LongSlow then runs its own 4/8', () => {
  const p = c => radioPlan({ fw: '27', region: 'EU_868', usePreset: true, preset: 'LONG_SLOW', channelNum: 0, name: '', cr: c }).params.cr;
  eq(p(4), 8); eq(p(0), 5); eq(p(3), 5); eq(p(9), 5); eq(p(6), 6);
});


t('on 2.7 a refused narrow bandwidth takes the radio off the mesh after the restart, not "does not switch to it"', () => {
  go('#fw=27&r=EU_868&p=CUSTOM&bw=15.6&sf=7&cr=5');
  ok(/restarts/.test(fnotes()) && /off the mesh/.test(fnotes()) && !/does not switch to it/.test(fnotes()), fnotes());
  go('#fw=27&r=EU_868&p=CUSTOM&bw=10.4&sf=7&cr=5');
  ok(/SX127x[^.]*does not start/.test(fnotes()), fnotes());
  const js = readFile('pages/meshtastic-channel-calculator/src/3-ui.js');
  ok(/вне сети/.test(js) && /поза мережею/.test(js), 'ru and uk say off the mesh');
});


t('a bandwidth the list does not have shows as itself, disabled and selected, so picking any listed one clears the error', () => {
  go('#r=EU_433&p=CUSTOM&bw=999&sf=11&cr=5');
  const h = html('#bw');
  ok(/<option value="" selected disabled>999 — not offered/.test(h) && (h.match(/ selected/g) || []).length === 1, h.slice(0, 200));
  ok(/esc\(bad\.bw\)/.test(readFile('pages/meshtastic-channel-calculator/src/3-ui.js')), 'the value from the link is escaped');
  go('#r=EU_433&p=CUSTOM&bw=999&sf=11&cr=5');
  let removed = false; RH.$('#bw').querySelector = sel => (sel === 'option[disabled]' ? { remove() { removed = true; } } : null);
  change('bw', '250'); ok(removed && !invalid('bw'), 'picking a listed bandwidth drops the disabled one');
  go('#r=EU_433&p=CUSTOM&bw=250&sf=11&cr=5');
  ok(!/disabled/.test(html('#bw')), html('#bw').slice(0, 120));
});


t('the status line also names the frequency warnings, so a warning that appears after an edit is announced', () => {
  go('#r=EU_433&p=LONG_FAST&s=1');
  ok(/433\.125 MHz/.test(text('#live')) && /Warning: The signal sticks out of the band\./.test(text('#live')), text('#live'));
  go('#r=EU_433&p=LONG_FAST&s=4');
  ok(!/Warning/.test(text('#live')) || /national network/.test(text('#live')), text('#live'));
  fire('click', '#reset');
});

// Codex review of PR #4. Until 2.7 became the default, a link left fw out for 2.8. Such a link that names a region or
// preset only 2.8 has can only mean 2.8, so it opens there instead of being moved to EU_433 and LongFast.
t('a link without fw that names a region or preset only 2.8 has opens on 2.8 and keeps them', () => {
  go('#r=EU_866&p=LITE_FAST');
  eq([S.fw, S.r, S.p], ['28', 'EU_866', 'LITE_FAST']);
  near(plan().freq, 866.3, 0.001);
  ok(/(^|[#&])fw=28(&|$)/.test(location.hash) && /r=EU_866/.test(location.hash) && /p=LITE_FAST/.test(location.hash), location.hash);
  go('#r=LORA_24&p=MEDIUM_TURBO');
  eq([S.fw, S.r, S.p], ['28', 'LORA_24', 'MEDIUM_TURBO']);
  fire('click', '#reset');
});
t('other links without fw still open on 2.7, and a link that says fw wins', () => {
  go('#r=UA_433&p=MEDIUM_FAST');
  eq([S.fw, S.r], ['27', 'UA_433']);
  go('#r=UA_868');
  eq([S.fw, S.r], ['27', 'UA_868']);
  go('#fw=27&r=EU_866&p=LITE_FAST');
  eq(S.fw, '27'); ok(S.r !== 'EU_866', S.r);
  go('#r=constructor&p=__proto__');
  eq(S.fw, '27');
  fire('click', '#reset');
});

// A channel added without its own key uses the node's primary key, which the link does not carry: the comparison
// cannot say "no shared channel" for it, only that the links do not tell.
const ABC = linkOf({ channels: [{ name: 'abc' }] });
t('the same channel without its own key on both links is not called "no shared channel"', () => {
  go('#fw=28&r=EU_868');
  decode(ABC, ABC);
  ok(!/No shared channel/.test(cmp()), cmp());
  ok(/The links cannot tell/.test(cmp()) && /<b>abc<\/b>/.test(cmp()), cmp());
  decode('https://meshtastic.org/e/#CgUaA2FiYw', 'https://meshtastic.org/e/#CgUaA2FiYw');
  ok(!/No shared channel/.test(cmp()) && /The links cannot tell/.test(cmp()), cmp());
});
t('one key known and one taken from the node still cannot be told', () => {
  go('#fw=28&r=EU_868');
  decode(linkOf({ channels: [{ psk: [1] }, { name: 'abc', psk: [1] }], lora: { preset: 0, region: 3 } }), ABC);
  ok(!/No shared channel/.test(cmp()) && !/Same name, different key/.test(cmp()), cmp());
  ok(/The links cannot tell/.test(cmp()) && /<b>abc<\/b>/.test(cmp()), cmp());
});
t('a shared channel is still named, and the unknown one is noted beside it', () => {
  go('#fw=28&r=EU_868');
  const two = linkOf({ channels: [{ name: 'abc' }, { name: 'Hike', psk: [1] }] });
  decode(two, two);
  ok(/Shared channels: <b>Hike<\/b>\./.test(cmp()), cmp());
  ok(/The links cannot tell/.test(cmp()) && /<b>abc<\/b>/.test(cmp()), cmp());
});
t('channels with different names are still not shared', () => {
  go('#fw=28&r=EU_868');
  decode(ABC, linkOf({ channels: [{ name: 'xyz' }] }));
  ok(/No shared channel/.test(cmp()) && !/The links cannot tell/.test(cmp()), cmp());
});
t('the cannot-tell note is in Russian and Ukrainian too', () => {
  go('#fw=28&r=EU_868');
  inLang('ru', () => { decode(ABC, ABC); ok(/По ссылкам не понять/.test(cmp()) && !/Общих каналов нет/.test(cmp()), cmp()); });
  inLang('uk', () => { decode(ABC, ABC); ok(/За посиланнями не зрозуміти/.test(cmp()) && !/Спільних каналів немає/.test(cmp()), cmp()); });
});
t('the cannot-tell note speaks of one channel or of several', () => {
  go('#fw=28&r=EU_868');
  const two = linkOf({ channels: [{ name: 'abc' }, { name: 'xyz' }] });
  const say = { en: [/whether this channel is shared/, /whether these channels are shared/], ru: [/общий ли этот канал/, /общие ли эти каналы/], uk: [/чи спільний цей канал/, /чи спільні ці канали/] };
  for (const l of ['en', 'ru', 'uk']) inLang(l, () => {
    decode(ABC, ABC); ok(say[l][0].test(cmp()) && !say[l][1].test(cmp()), l + ' one: ' + cmp());
    decode(two, two); ok(say[l][1].test(cmp()) && !say[l][0].test(cmp()), l + ' two: ' + cmp());
  });
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
