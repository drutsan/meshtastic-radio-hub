// Channel links: https://meshtastic.org/e/#<base64url ChannelSet>. Field numbers from the generated
// nanopb headers (apponly.pb.h, channel.pb.h, config.pb.h). Decoding only; nothing leaves the page.
const DEFAULT_PSK = [0xd4, 0xf1, 0xbb, 0x3a, 0x20, 0x29, 0x07, 0x59, 0xf0, 0xbc, 0xff, 0xab, 0xcf, 0x4e, 0x69, 0x01];

function b64urlToBytes(s) {
  const clean = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) {
    const e = new Error('chars');
    e.ch = (s.match(/[^A-Za-z0-9+/=_\s-]/) || ['='])[0];
    throw e;
  }
  const bin = atob(clean + '='.repeat((4 - clean.length % 4) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
const bytesToB64 = b => btoa(String.fromCharCode(...b));

// Minimal protobuf reader: [field, wireType, value]; varints as BigInt.
function pbFields(buf) {
  let i = 0;
  const out = [];
  const varint = () => {
    let x = 0n, sh = 0n, b;
    do {
      if (i >= buf.length || sh > 63n) throw new Error('varint');
      b = buf[i++];
      x |= BigInt(b & 0x7f) << sh;
      sh += 7n;
    } while (b & 0x80);
    return x;
  };
  while (i < buf.length) {
    const key = Number(varint());
    const f = key >>> 3, w = key & 7;
    if (!f) throw new Error('field0');
    if (w === 0) out.push([f, w, varint()]);
    else if (w === 2) {
      const len = Number(varint());
      if (i + len > buf.length) throw new Error('length');
      out.push([f, w, buf.subarray(i, i + len)]);
      i += len;
    } else if (w === 5) { if (i + 4 > buf.length) throw new Error('fixed32'); out.push([f, w, buf.subarray(i, i + 4)]); i += 4; }
    else if (w === 1) { if (i + 8 > buf.length) throw new Error('fixed64'); out.push([f, w, buf.subarray(i, i + 8)]); i += 8; }
    else throw new Error('wire');
  }
  return out;
}
const f32le = b => new DataView(b.buffer, b.byteOffset, 4).getFloat32(0, true);
const u32le = b => new DataView(b.buffer, b.byteOffset, 4).getUint32(0, true);
const utf8 = b => new TextDecoder('utf-8', { fatal: false }).decode(b);

function decodeChannelSettings(buf) {
  // No module settings, or proto3's unwritten 0, is precision 0: the node sends no position on this channel
  const c = { psk: new Uint8Array(0), name: '', uplink: false, downlink: false, precision: 0, muted: false, aead: false, id: 0 };
  for (const [f, w, v] of pbFields(buf)) {
    if (f === 2 && w === 2) c.psk = v.slice();
    else if (f === 3 && w === 2) c.name = utf8(v);
    else if (f === 4 && w === 5) c.id = u32le(v);
    else if (f === 5 && w === 0) c.uplink = v !== 0n;
    else if (f === 6 && w === 0) c.downlink = v !== 0n;
    else if (f === 7 && w === 2) {
      for (const [g, gw, gv] of pbFields(v)) {
        if (g === 1 && gw === 0) c.precision = Number(gv);
        if (g === 2 && gw === 0) c.muted = gv !== 0n;
      }
    } else if (f === 8 && w === 0) c.aead = v !== 0n;
  }
  return c;
}

function decodeLora(buf) {
  const l = { usePreset: false, preset: 0, bandwidth: 0, sf: 0, cr: 0, offset: 0, region: 0, hopLimit: 0, txEnabled: false, txPower: 0, channelNum: 0,
    overrideDuty: false, rxBoost: false, overrideFreq: 0, paFanOff: false, ignoreIncoming: 0, ignoreMqtt: false, okToMqtt: false };
  for (const [f, w, v] of pbFields(buf)) {
    const n = w === 0 ? Number(BigInt.asUintN(32, v)) : 0;
    switch (f) {
      case 1: l.usePreset = v !== 0n; break;
      case 2: l.preset = n; break;
      case 3: l.bandwidth = n; break;
      case 4: l.sf = n; break;
      case 5: l.cr = n; break;
      case 6: if (w === 5) l.offset = f32le(v); break;
      case 7: l.region = n; break;
      case 8: l.hopLimit = n; break;
      case 9: l.txEnabled = v !== 0n; break;
      case 10: if (w === 0) l.txPower = Number(BigInt.asIntN(32, v)); break;
      case 11: l.channelNum = n; break;
      case 12: l.overrideDuty = v !== 0n; break;
      case 13: l.rxBoost = v !== 0n; break;
      case 14: if (w === 5) l.overrideFreq = f32le(v); break;
      case 15: l.paFanOff = v !== 0n; break;
      case 103: l.ignoreIncoming += w === 2 ? pbVarintCount(v) : 1; break;
      case 104: l.ignoreMqtt = v !== 0n; break;
      case 105: l.okToMqtt = v !== 0n; break;
      default: break;
    }
  }
  return l;
}
function pbVarintCount(b) { let n = 0; for (const x of b) if (!(x & 0x80)) n++; return n; }

// The channel key as Channels::getKey() expands it
function keyInfo(psk) {
  if (psk.length === 0) return { kind: 'none', bytes: [] };
  if (psk.length === 1) {
    const idx = psk[0];
    if (idx === 0) return { kind: 'none', bytes: [] };
    const k = DEFAULT_PSK.slice();
    k[15] = (k[15] + idx - 1) & 0xff;
    return { kind: idx === 1 ? 'default' : 'simple', idx, bytes: k };
  }
  const len = psk.length <= 16 ? 16 : 32;
  const k = new Array(len).fill(0);
  psk.forEach((b, i) => { if (i < len) k[i] = b; });
  const isDefaultFamily = len === 16 && psk.length === 16 && DEFAULT_PSK.slice(0, 15).every((b, i) => b === psk[i]);
  return { kind: isDefaultFamily ? 'defaultLong' : len === 16 ? 'aes128' : 'aes256', padded: psk.length !== len, bytes: k };
}
const xorHash = bytes => bytes.reduce((h, b) => h ^ b, 0);
function channelHash(name, key, aead) {
  let h = xorHash([...new TextEncoder().encode(name)]) ^ xorHash(key.bytes);
  if (aead) h ^= 0xae;
  return h;
}

function parseLink(text) {
  // What a paste often brings along: spaces and line breaks, <…> or quotes around the link, a full stop after it
  const t = text.replace(/\s+/g, '').replace(/^[<"'«“„(]+/, '').replace(/[>"'»”“).,;:!]+$/, '');
  if (!t) return null;
  let frag = t, add = false;
  const hashAt = t.indexOf('#');
  if (/^https?:\/\//i.test(t) || hashAt >= 0) {
    if (hashAt < 0) throw new Error('nofrag');
    frag = t.slice(hashAt + 1);
    const before = t.slice(0, hashAt);
    // add=true comes before the #, or (older iOS and web clients) after the payload inside the fragment
    const q = frag.indexOf('?');
    const fragQuery = q >= 0 ? frag.slice(q) : '';
    if (q >= 0) frag = frag.slice(0, q);
    add = /[?&]add=(true|1)\b/i.test(before) || /[?&]add=(true|1)\b/i.test(fragQuery);
    if (/^https?:\/\//i.test(before) && !/\/e\/?(\?|$)/i.test(before)) throw new Error('notchannel');
  }
  const buf = b64urlToBytes(frag);
  if (!buf.length) throw new Error('empty');
  const set = { channels: [], lora: null, add, linkLora: null };
  for (const [f, w, v] of pbFields(buf)) {
    if (f === 1 && w === 2) set.channels.push(decodeChannelSettings(v));
    else if (f === 2 && w === 2) set.lora = decodeLora(v);
  }
  if (!set.channels.length && !set.lora) throw new Error('nothing');
  // The Android and iOS apps drop an add link's LoRa settings and append its channels as secondaries, and a link with
  // no LoRa settings they can only add: either way the node keeps its own region, preset, frequency and primary channel.
  if (add && set.lora) { set.linkLora = set.lora; set.lora = null; }
  set.add = add || !set.lora;
  return set;
}

// A link's LoRa config as the calculator's cfg (null if the link carries none or uses unknown values)
function loraToCfg(l, firstName, fw, fallbackRegion) {
  const unset = l.region === 0;
  const r = unset ? REGION[fallbackRegion] : REGION_BY_N[l.region];
  if (!r) return { error: 'region', why: 'unknown', code: OLD_REGIONS[l.region] || String(l.region) };
  if (fw === '27' ? r.since : r.only27) return { error: 'region', why: fw === '27' ? 'new' : 'gone', code: r.code };
  const key = PRESET_BY_N[l.preset];
  // A preset number the firmware does not know: 2.8 runs the region's default preset, 2.7 LongFast under the name "Invalid"
  const unknownPreset = l.usePreset && !key ? String(l.preset) : null;
  return {
    unset, fw, region: r.code, usePreset: l.usePreset, preset: key || (unknownPreset && fw !== '27' ? r.def : 'LONG_FAST'), unknownPreset,
    // with a preset, coding_rate is an override (0 = none); custom settings need one
    bw: bwCodeToKHz(l.bandwidth || 250), sf: l.sf || 11, cr: l.usePreset ? l.cr : l.cr || 5,
    channelNum: l.channelNum, overrideFreq: l.overrideFreq, offset: l.offset, name: firstName,
  };
}

// Sample: EU_868, LongFast, default primary plus a private secondary "Hike" (made-up key)
function sampleLink() {
  const enc = new TextEncoder();
  const bytes = [];
  const varint = n => { do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; bytes.push(b); } while (n); };
  const field = (f, w) => varint((f << 3) | w);
  const msg = (f, inner) => { field(f, 2); varint(inner.length); bytes.push(...inner); };
  const sub = fn => { const save = bytes.splice(0); fn(); const inner = bytes.splice(0); bytes.push(...save); return inner; };
  const ch1 = sub(() => { field(2, 2); varint(1); bytes.push(1); });
  const key = Array.from({ length: 32 }, (_, i) => (i * 37 + 11) & 0xff);
  const ch2 = sub(() => { field(2, 2); varint(32); bytes.push(...key); const n = enc.encode('Hike'); field(3, 2); varint(n.length); bytes.push(...n); });
  const lora = sub(() => { field(1, 0); varint(1); field(7, 0); varint(3); field(8, 0); varint(3); field(9, 0); varint(1); });
  msg(1, ch1); msg(1, ch2); msg(2, lora);
  return 'https://meshtastic.org/e/#' + bytesToB64(Uint8Array.from(bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
