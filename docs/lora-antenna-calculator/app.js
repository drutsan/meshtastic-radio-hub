"use strict";
{
// Meshtastic radio data, transcribed from the firmware source (src/mesh/RadioInterface.cpp region table and
// profiles, src/mesh/MeshRadio.h modemPresetToParams, src/DisplayFormatters.cpp preset names) at 2.8.3+.
const L = (en, ru, uk) => ({ en, ru, uk });

// Preset enum value -> key, display name (the string the firmware hashes), [bw kHz, sf, cr], [wide-LoRa bw]
const PRESETS = {
  LONG_FAST: { n: 0, name: 'LongFast', p: [250, 11, 5], wide: 812.5 },
  LONG_SLOW: { n: 1, name: 'LongSlow', p: [125, 12, 8], wide: 406.25 },
  MEDIUM_SLOW: { n: 3, name: 'MediumSlow', p: [250, 10, 5], wide: 812.5 },
  MEDIUM_FAST: { n: 4, name: 'MediumFast', p: [250, 9, 5], wide: 812.5 },
  SHORT_SLOW: { n: 5, name: 'ShortSlow', p: [250, 8, 5], wide: 812.5 },
  SHORT_FAST: { n: 6, name: 'ShortFast', p: [250, 7, 5], wide: 812.5 },
  LONG_MODERATE: { n: 7, name: 'LongMod', p: [125, 11, 8], wide: 406.25 },
  SHORT_TURBO: { n: 8, name: 'ShortTurbo', p: [500, 7, 5], wide: 1625 },
  LONG_TURBO: { n: 9, name: 'LongTurbo', p: [500, 11, 8], wide: 1625 },
  LITE_FAST: { n: 10, name: 'LiteFast', p: [125, 9, 5], since: '2.8' },
  LITE_SLOW: { n: 11, name: 'LiteSlow', p: [125, 10, 5], since: '2.8' },
  NARROW_FAST: { n: 12, name: 'NarrowFast', p: [62.5, 7, 6], since: '2.8' },
  NARROW_SLOW: { n: 13, name: 'NarrowSlow', p: [62.5, 8, 6], since: '2.8' },
  TINY_FAST: { n: 14, name: 'TinyFast', p: [15.6, 7, 5], since: '2.8' },
  TINY_SLOW: { n: 15, name: 'TinySlow', p: [15.6, 8, 6], since: '2.8' },
  MEDIUM_TURBO: { n: 16, name: 'MediumTurbo', p: [500, 9, 5], wide: 1625, since: '2.8' },
};
const PRESET_BY_N = Object.fromEntries(Object.entries(PRESETS).map(([k, v]) => [v.n, k]));

const STD = ['LONG_FAST', 'LONG_SLOW', 'MEDIUM_SLOW', 'MEDIUM_FAST', 'SHORT_SLOW', 'SHORT_FAST', 'LONG_MODERATE', 'SHORT_TURBO', 'LONG_TURBO', 'MEDIUM_TURBO'];
// presets, spacing (MHz), padding (MHz)
const PROFILES = {
  STD: [STD, 0, 0],
  EU868: [['LONG_FAST', 'LONG_SLOW', 'MEDIUM_SLOW', 'MEDIUM_FAST', 'SHORT_SLOW', 'SHORT_FAST', 'LONG_MODERATE'], 0, 0],
  LITE: [['LITE_FAST', 'LITE_SLOW'], 0.4, 0.0375],
  NARROW: [['NARROW_FAST', 'NARROW_SLOW'], 0, 0.0104],
  HAM20: [['TINY_FAST', 'TINY_SLOW'], 0, 0.0022],
  HAM100: [['NARROW_FAST', 'NARROW_SLOW'], 0, 0.01875],
};

// code, enum, start, end, duty %, power dBm, profile, default preset, override slot, wide LoRa, label, flags.
// legal: the band the rules allow, where it is narrower than the firmware's: 433.05–434.79 MHz in Europe (ERC/REC
// 70-03 annex 1), 433.04–434.79 MHz in Ukraine (Cabinet resolution 262-2026-п, item 50).
const R = (code, n, a, b, duty, pow, prof, def, slot, label, x = {}) => ({ code, n, a, b, duty, pow, prof, def, slot, label, ...x });
const REGIONS = [
  R('EU_868', 3, 869.4, 869.65, 10, 27, 'EU868', 'LONG_FAST', 0, L('EU, UK and most of Europe; Ukraine\'s UA_868 nodes move here in firmware 2.8', 'ЕС, Великобритания и большая часть Европы; узлы UA_868 в Украине переходят сюда в прошивке 2.8', 'ЄС, Велика Британія й більша частина Європи; вузли UA_868 в Україні переходять сюди в прошивці 2.8')),
  R('EU_433', 2, 433, 434, 10, 10, 'STD', 'LONG_FAST', 0, L('Ukraine (the national network, 433.125 MHz) and Europe, 433 MHz', 'Украина (общая сеть, 433,125 МГц) и Европа, 433 МГц', 'Україна (загальна мережа, 433,125 МГц) і Європа, 433 МГц'),
    { legal: { a: 433.05, b: 434.79, src: L('the 433 MHz band of ERC/REC 70-03', 'полосы 433 МГц по ERC/REC 70-03', 'смуги 433 МГц за ERC/REC 70-03') } }),
  R('RU', 9, 868.7, 869.2, 100, 20, 'STD', 'LONG_FAST', 0, L('Russia', 'Россия', 'Росія')),
  R('UA_433', 14, 433, 434.7, 10, 10, 'STD', 'LONG_FAST', 0, L('Ukraine, 433 MHz band plan (the national network’s QR code sets it; slot 1 is 433.125 MHz, as in EU_433)', 'Украина, частотный план 433 МГц (его ставит QR-код общей сети; слот 1 — 433,125 МГц, как в EU_433)', 'Україна, частотний план 433 МГц (його ставить QR-код загальної мережі; слот 1 — 433,125 МГц, як в EU_433)'),
    { legal: { a: 433.04, b: 434.79, src: L("Ukraine's 433 MHz band plan", 'частотного плана Украины для 433 МГц', 'частотного плану України для 433 МГц') } }),
  R('KZ_863', 24, 863, 868, 100, 30, 'STD', 'LONG_FAST', 0, L('Kazakhstan, 863 MHz', 'Казахстан, 863 МГц', 'Казахстан, діапазон 863 МГц')),
  R('KZ_433', 23, 433.075, 434.775, 100, 10, 'STD', 'LONG_FAST', 0, L('Kazakhstan, 433 MHz', 'Казахстан, 433 МГц', 'Казахстан, діапазон 433 МГц')),
  R('US', 1, 902, 928, 100, 30, 'STD', 'LONG_FAST', 0, L('USA, Canada, Mexico', 'США, Канада, Мексика', 'США, Канада та Мексика')),
  R('BR_902', 26, 902, 907.5, 100, 30, 'STD', 'LONG_FAST', 0, L('Brazil', 'Бразилия', 'Бразилія')),
  R('ANZ', 6, 915, 928, 100, 30, 'STD', 'LONG_FAST', 0, L('Australia, New Zealand', 'Австралия, Новая Зеландия', 'Австралія, Нова Зеландія')),
  R('ANZ_433', 22, 433.05, 434.79, 100, 14, 'STD', 'LONG_FAST', 0, L('Australia, New Zealand, 433 MHz', 'Австралия, Новая Зеландия, 433 МГц', 'Австралія, Нова Зеландія, 433 МГц')),
  R('NZ_865', 11, 864, 868, 100, 36, 'STD', 'LONG_FAST', 0, L('New Zealand, 865 MHz', 'Новая Зеландия, 865 МГц', 'Нова Зеландія, 865 МГц')),
  R('IN', 10, 865, 867, 100, 30, 'STD', 'LONG_FAST', 0, L('India', 'Индия', 'Індія')),
  R('NP_865', 25, 865, 868, 100, 30, 'STD', 'LONG_FAST', 0, L('Nepal', 'Непал', 'Непал')),
  R('JP', 5, 920.5, 923.5, 100, 13, 'STD', 'LONG_FAST', 0, L('Japan', 'Япония', 'Японія')),
  R('KR', 7, 920, 923, 100, 23, 'STD', 'LONG_FAST', 0, L('South Korea', 'Южная Корея', 'Південна Корея')),
  R('TW', 8, 920, 925, 100, 27, 'STD', 'LONG_FAST', 0, L('Taiwan', 'Тайвань', 'Тайвань')),
  R('TH', 12, 920, 925, 10, 27, 'STD', 'LONG_FAST', 0, L('Thailand', 'Таиланд', 'Таїланд')),
  R('SG_923', 18, 917, 925, 100, 20, 'STD', 'LONG_FAST', 0, L('Singapore', 'Сингапур', 'Сінгапур')),
  R('MY_919', 17, 919, 924, 100, 27, 'STD', 'LONG_FAST', 0, L('Malaysia, 919 MHz', 'Малайзия, 919 МГц', 'Малайзія, 919 МГц')),
  R('MY_433', 16, 433, 435, 100, 20, 'STD', 'LONG_FAST', 0, L('Malaysia, 433 MHz', 'Малайзия, 433 МГц', 'Малайзія, 433 МГц')),
  R('PH_915', 21, 915, 918, 100, 24, 'STD', 'LONG_FAST', 0, L('Philippines, 915 MHz', 'Филиппины, 915 МГц', 'Філіппіни, 915 МГц')),
  R('PH_868', 20, 868, 869.4, 100, 14, 'STD', 'LONG_FAST', 0, L('Philippines, 868 MHz', 'Филиппины, 868 МГц', 'Філіппіни, 868 МГц')),
  R('PH_433', 19, 433, 434.7, 100, 10, 'STD', 'LONG_FAST', 0, L('Philippines, 433 MHz', 'Филиппины, 433 МГц', 'Філіппіни, 433 МГц')),
  R('CN', 4, 470, 510, 100, 19, 'STD', 'LONG_FAST', 0, L('China', 'Китай', 'Китай')),
  R('LORA_24', 13, 2400, 2483.5, 100, 10, 'STD', 'LONG_FAST', 0, L('2.4 GHz, worldwide, short range', '2,4 ГГц, везде, малая дальность', '2,4 ГГц, усюди, мала дальність'), { wide: true }),
  R('UA_868', 15, 868, 868.6, 1, 14, 'STD', 'LONG_FAST', 0, L('Ukraine, 868 MHz (removed in 2.8: such nodes move to EU_868)', 'Украина, 868 МГц (удалён в 2.8: такие узлы переходят на EU_868)', 'Україна, 868 МГц (вилучений у 2.8: такі вузли переходять на EU_868)'), { only27: true }),
  R('EU_866', 29, 865.6, 867.6, 2.5, 27, 'LITE', 'LITE_FAST', 0, L('Europe 866 MHz, four 125 kHz channels', 'Европа 866 МГц, четыре канала по 125 кГц', 'Європа 866 МГц, чотири канали по 125 кГц'), { since: '2.8', dutyFixed: 10 }),
  R('EU_N_868', 32, 869.4, 869.65, 10, 27, 'NARROW', 'NARROW_SLOW', 1, L('Europe 868 MHz, narrow 62.5 kHz channels', 'Европа 868 МГц, узкие каналы 62,5 кГц', 'Європа 868 МГц, вузькі канали 62,5 кГц'), { since: '2.8' }),
  R('ITU1_2M', 27, 144, 146, 100, 30, 'HAM20', 'TINY_FAST', 26, L('Amateur 2 m, ITU Region 1', 'Любительский 2 м, Район 1 МСЭ', 'Аматорський 2 м, Район 1 МСЕ'), { since: '2.8', ham: true }),
  R('ITU2_2M', 28, 144, 148, 100, 30, 'HAM20', 'TINY_FAST', 51, L('Amateur 2 m, ITU Region 2', 'Любительский 2 м, Район 2 МСЭ', 'Аматорський 2 м, Район 2 МСЕ'), { since: '2.8', ham: true }),
  R('ITU3_2M', 33, 144, 148, 100, 30, 'HAM20', 'TINY_FAST', 33, L('Amateur 2 m, ITU Region 3', 'Любительский 2 м, Район 3 МСЭ', 'Аматорський 2 м, Район 3 МСЕ'), { since: '2.8', ham: true }),
  R('ITU2_125CM', 37, 220, 225, 100, 30, 'HAM100', 'NARROW_SLOW', 37, L('Amateur 1.25 m, ITU Region 2', 'Любительский 1,25 м, Район 2 МСЭ', 'Аматорський 1,25 м, Район 2 МСЕ'), { since: '2.8', ham: true }),
  R('ITU1_70CM', 34, 430, 440, 100, 30, 'HAM100', 'NARROW_SLOW', 37, L('Amateur 70 cm, ITU Region 1', 'Любительский 70 см, Район 1 МСЭ', 'Аматорський 70 см, Район 1 МСЕ'), { since: '2.8', ham: true }),
  R('ITU2_70CM', 35, 420, 450, 100, 30, 'HAM100', 'NARROW_SLOW', 137, L('Amateur 70 cm, ITU Region 2', 'Любительский 70 см, Район 2 МСЭ', 'Аматорський 70 см, Район 2 МСЕ'), { since: '2.8', ham: true }),
  R('ITU3_70CM', 36, 430, 450, 100, 30, 'HAM100', 'NARROW_SLOW', 37, L('Amateur 70 cm, ITU Region 3', 'Любительский 70 см, Район 3 МСЭ', 'Аматорський 70 см, Район 3 МСЕ'), { since: '2.8', ham: true }),
];
// The hub's default: Ukraine's national Meshtastic network, EU_433 at 433.125 MHz with LongFast (meshtastic.kyiv.ua/join).
const DEFAULT_REGION = 'EU_433';
// Ukraine's national network as its QR code at meshtastic.kyiv.ua/join sets it: LongFast with Frequency slot 1 pinned,
// 433.125 MHz. The code itself says UA_433; EU_433 puts slot 1 on the same frequency, so the two hear each other.
const UA_NET = { region: 'EU_433', regions: ['EU_433', 'UA_433'], preset: 'LONG_FAST', slot: 1, freq: 433.125, url: 'https://meshtastic.kyiv.ua/join' };
const REGION = Object.fromEntries(REGIONS.map(r => [r.code, r]));
const REGION_BY_N = Object.fromEntries(REGIONS.map(r => [r.n, r]));
// Codes a channel link can carry that are not in the table above
const OLD_REGIONS = { 0: 'UNSET', 30: 'EU_874', 31: 'EU_917' };

// Bandwidth codes used by custom LoRa settings (MeshRadio.h bwCodeToKHz)
const BW_CODES = { 8: 7.8, 10: 10.4, 16: 15.6, 21: 20.8, 31: 31.25, 42: 41.7, 62: 62.5, 200: 203.125, 400: 406.25, 800: 812.5, 1600: 1625 };
const bwCodeToKHz = c => BW_CODES[c] ?? c;
// 2.7's bwCodeToKHz maps only 31, 62, 200, 400, 800 and 1600 (v2.7.26 MeshRadio.h): the narrow codes stay whole kHz,
// so the slots are laid out on that many kHz. RadioLib's SX126x setBandwidth runs 10 and 21 as 10.4 and 20.8 kHz and
// refuses 8, 16 and 42 (RADIOLIB_ERR_INVALID_BANDWIDTH, a critical error in the firmware); the SX127x refuses all five.
const BW_CODES27 = { 7.8: 8, 10.4: 10, 15.6: 16, 20.8: 21, 41.7: 42 };

function presetParams(key, region) {
  const p = PRESETS[key];
  if (!p) return null;
  const [bw, sf, cr] = p.p;
  return { bw: region && region.wide && p.wide ? p.wide : bw, sf, cr };
}
const regionPresets = (r, fw) => fw === '27' ? STD.filter(k => !PRESETS[k].since) : PROFILES[r.prof][0];
const regionsFor = fw => REGIONS.filter(r => fw === '27' ? !r.since : !r.only27);
// Every region, for the pages that need only its frequencies and power. A region that only one firmware line has
// carries a tag saying which, and its label ends with it: UA_868 is in the stable 2.7 line only, and the regions added
// in 2.8 exist only in its alpha builds (api.meshtastic.org/github/firmware/list).
const FW_TAGS = {
  only27: L('firmware 2.7 only', 'только прошивка 2.7', 'лише прошивка 2.7'),
  since: L('firmware 2.8, alpha builds only', 'прошивка 2.8, только альфа-сборки', 'прошивка 2.8, лише альфа-збірки'),
};
const regionsAll = () => REGIONS.map(r => {
  const tag = r.only27 ? FW_TAGS.only27 : r.since ? FW_TAGS.since : null;
  return tag ? { ...r, tag, label: L(`${r.label.en} · ${tag.en}`, `${r.label.ru} · ${tag.ru}`, `${r.label.uk} · ${tag.uk}`) } : r;
});

// djb2 over the UTF-8 bytes, as RadioInterface.cpp hash()
function djb2(str) {
  let h = 5381;
  for (const c of new TextEncoder().encode(str)) h = (Math.imul(h, 33) + c) >>> 0;
  return h;
}

// A node keeps 11 bytes of a channel name (channel.pb.h: char name[12]); Cyrillic letters take 2 bytes each.
// The longest run of whole characters that fits, and the original length in bytes.
const NAME_BYTES = 11;
function fitName(str) {
  const enc = new TextEncoder();
  const bytes = enc.encode(str).length;
  if (bytes <= NAME_BYTES) return { name: str, bytes, cut: false };
  let name = '', n = 0;
  for (const ch of str) {
    const k = enc.encode(ch).length;
    if (n + k > NAME_BYTES) break;
    name += ch; n += k;
  }
  return { name, bytes, cut: true };
}

// Frequency slots, same arithmetic as the firmware, in 32-bit floats like the C code.
// 2.8+: RadioInterface::frequencySlotCount / resolveFrequencySlot / applyModemConfig.
// 2.7:  numChannels = floor(span / bw), slot = (channel_num ? channel_num - 1 : hash) % numChannels.
// cfg: { fw: '28'|'27', region, usePreset, preset, bw, sf, cr, channelNum, overrideFreq, offset, name }
// With a preset, cr is the coding_rate setting (0 = none): applyModemConfig still applies a value of 5–8,
// in 2.8 only above the preset's own rate, in 2.7 whenever it differs. 2.7.20 and later store a 0 as 5 whenever the
// LoRa settings are saved (AdminModule set_config: clampCodingRate), so a 2.7 node sends a 4/8 preset at 4/5 (cr27).
// The firmware's own corrections come first and are reported back:
// 2.8 checkOrClampConfigLora: a preset the region does not list moves an EU_868/EU_866/EU_N_868 node to the sibling
//   that lists it (swapFrom), otherwise the region's default preset replaces it (fallback, why 'region').
// 2.7 applyModemConfig: a preset it does not know runs LongFast settings under the name "Invalid" (unknown27), and a
//   bandwidth wider than the band, preset or custom, falls back to the LongFast preset (fallback, why 'span').
// Channels::fixupChannel blanks a channel named "Default" (defaultBlanked).
const f32 = Math.fround;
const EU_TRIO = ['EU_868', 'EU_866', 'EU_N_868'];
function radioPlan(cfg) {
  let r = REGION[cfg.region];
  const v27 = cfg.fw === '27';
  let usePreset = cfg.usePreset, preset = cfg.preset, swapFrom = null, fallback = null;
  if (usePreset && !v27 && !PROFILES[r.prof][0].includes(preset)) {
    const sib = EU_TRIO.includes(r.code) && EU_TRIO.map(c => REGION[c]).find(x => x !== r && PROFILES[x.prof][0].includes(preset));
    if (sib) { swapFrom = r.code; r = sib; }
    else { fallback = { from: preset, why: 'region' }; preset = r.def; }
  }
  let unknown27 = v27 && usePreset && (!!PRESETS[preset].since || !!cfg.unknownPreset);
  if (cfg.unknownPreset && !v27 && !fallback) fallback = { from: null, why: 'unknown', code: cfg.unknownPreset };
  const [, spacing, padding] = v27 ? [null, 0, 0] : PROFILES[r.prof];
  let params = !usePreset ? { bw: cfg.bw, sf: cfg.sf, cr: cfg.cr } : presetParams(unknown27 ? 'LONG_FAST' : preset, r);
  const span = f32(f32(r.b) - f32(r.a));
  if (v27 && span < params.bw / 1000) {
    fallback = { from: usePreset ? preset : 'CUSTOM', why: 'span', bw: params.bw };
    usePreset = true; preset = 'LONG_FAST'; unknown27 = false;
    params = presetParams(preset, r);
  }
  let crIgnored = false;
  // clampCodingRate stores anything outside 4–8 as 5 and keeps 4, which applyModemConfig then ignores (it uses 5–8).
  const crSet = v27 && usePreset && !(cfg.cr >= 4 && cfg.cr <= 8) ? 5 : cfg.cr;
  const cr27 = crSet !== cfg.cr && crSet !== params.cr;
  if (usePreset && crSet >= 5 && crSet <= 8 && crSet !== params.cr) {
    if (v27 || crSet > params.cr) params = { ...params, cr: crSet };
    else crIgnored = true;
  }
  let bwClamped = false;
  const edges = f32(spacing + padding * 2);
  if (!v27 && !usePreset && span < edges + params.bw / 1000) {
    params = { ...params, bw: presetParams(r.def, r).bw };
    bwClamped = true;
  }
  // The bandwidth the slots are laid out with: 2.7 takes a narrow custom one as whole kHz (bw27)
  const gridBw = v27 && !usePreset && BW_CODES27[params.bw] ? BW_CODES27[params.bw] : params.bw;
  const bw27 = gridBw !== params.bw ? { kHz: gridBw, refused: gridBw !== 10 && gridBw !== 21 } : null;
  const width = f32(edges + f32(gridBw / 1000));
  const count = v27 ? Math.floor(f32(span / width)) : Math.round(f32(f32(span + spacing) / width));
  const presetName = !usePreset ? 'Custom' : unknown27 ? 'Invalid' : PRESETS[preset].name;
  const fitted = fitName(cfg.name || '').name;
  const defaultBlanked = fitted === 'Default';
  const typed = defaultBlanked ? '' : fitted;
  const name = typed || presetName;
  let slot, how;
  const pinnedBad = !v27 && cfg.channelNum > count;
  if (!count) { slot = 1; how = 'none'; }
  else if (v27) {
    slot = ((cfg.channelNum ? cfg.channelNum - 1 : djb2(name)) % count) + 1;
    how = cfg.channelNum ? 'pinned' : typed ? 'name' : 'preset';
  } else if (cfg.channelNum > 0 && cfg.channelNum <= count) { slot = cfg.channelNum; how = 'pinned'; }
  else if (r.slot > 0 && r.slot <= count) { slot = r.slot; how = 'region'; }
  else { slot = (djb2(name) % count) + 1; how = typed ? 'name' : 'preset'; }
  const centre = r.a + gridBw / 2000 + padding + (slot - 1) * width;
  const freq = (cfg.overrideFreq > 0 ? cfg.overrideFreq : centre) + (cfg.offset || 0);
  // The occupied bandwidth against the band, the legal one where the table has it, in MHz: round() can add a top slot
  // that sticks out, slot 1 of a 433 MHz region starts below 433.05, and an override or offset can land anywhere.
  const band = r.legal || r, half = params.bw / 2000;
  const edge = { a: band.a, b: band.b, src: r.legal ? r.legal.src : null, below: count ? Math.max(0, band.a - (freq - half)) : 0,
    above: count ? Math.max(0, freq + half - band.b) : 0, outside: !!count && (freq - half >= band.b || freq + half <= band.a) };
  return { r, preset: usePreset ? preset : null, unknownPreset: cfg.unknownPreset || null, swapFrom, fallback, unknown27, defaultBlanked, params, crIgnored, cr27, bw27, gridBw, bwClamped, width, count, slot, how, pinnedBad, name, presetName, freq, centre, padding, spacing, overridden: cfg.overrideFreq > 0, edge };
}

// Time on air: RadioInterface::computeTimeOnAirMsec (explicit header, CRC on, LDRO above 16 ms symbols).
// 2.4 GHz (SX1280) has no LDRO switch but always counts SF11 and SF12 with SF - 2 (datasheet rev 3.3 section 7.4.4,
// RadioLib SX128x::calculateTimeOnAir).
function airtime(plBytes, { bw, sf, cr }, wide = false) {
  const preamble = wide ? 12 : 16;
  const tSym = (2 ** sf) / (bw * 1000);
  const ldro = wide ? sf > 10 : tSym > 16e-3;
  // SF5 and SF6 add 2 more symbols to the preamble and leave the 8 bits out of the payload (Semtech SX126x/SX128x
  // datasheets, RadioLib getNumSymbols); 16 is the CRC, 20 the explicit header.
  const low = sf < 7;
  const tPre = (preamble + (low ? 6.25 : 4.25)) * tSym;
  const nPay = 8 + Math.max(Math.ceil((8 * plBytes - 4 * sf + (low ? 20 : 28) + 16) / (4 * (sf - 2 * (ldro ? 1 : 0)))) * cr, 0);
  return { ms: (tPre + nPay * tSym) * 1000, tSym: tSym * 1000, pre: tPre * 1000, nPay, ldro, preamble };
}
const bitrate = ({ bw, sf, cr }) => sf * (4 / cr) * (bw * 1000) / (2 ** sf);

// Coax data: velocity factor and loss in dB per 100 m at 433 / 868 / 915 / 2450 MHz.
// Times Microwave LMR datasheets (k1·sqrt(f) + k2·f), Belden tables for RG types; РК types are typical reference figures,
// the GOST maximum is higher. Between the points the loss is interpolated on a log-log scale.
const CABLE_F = [433, 868, 915, 2450];
const COAX = [
  { name: "LMR-100A", vf: 0.66, loss: [50.9, 73.5, 75.6, 129.1], note: "ds" },
  { name: "LMR-195", vf: 0.8, loss: [25.0, 35.8, 36.8, 61.7], note: "ds" },
  { name: "LMR-240", vf: 0.84, loss: [17.0, 24.3, 25.0, 42.0], note: "ds" },
  { name: "LMR-400", vf: 0.85, loss: [8.7, 12.6, 12.9, 21.9], note: "ds" },
  { name: "RG-58", vf: 0.66, loss: [28.9, 43.9, 45.3, 87.3], note: "ds" },
  { name: "RG-174", vf: 0.66, loss: [65.5, 99.7, 103.2, 202.6], note: "ds" },
  { name: "RG-316", vf: 0.7, loss: [59.9, 87.8, 90.4, 156.7], note: "ds" },
  { name: "RG-213", vf: 0.66, loss: [14.8, 22.2, 22.9, 43.0], note: "ds" },
  { name: "РК 50-2-16", vf: 0.66, loss: [37.1, 55.3, 57.0, 91.0], note: "typ" },
  { name: "РК 50-3-13", vf: 0.66, loss: [38.1, 59.4, 61.4, 114.4], note: "typ" },
  { name: "РК 50-7-11", vf: 0.66, loss: [23.3, 36.5, 37.8, 70.4], note: "typ" },
];
function coaxLoss(c, f) { // dB per 100 m
  const F = CABLE_F, A = c.loss;
  let i = F.findIndex(x => f <= x);
  if (i <= 0) i = 1; // below 433 MHz: extend the first segment
  if (i < 0 || f > F[F.length - 1]) i = F.length - 1;
  const s = Math.log(A[i] / A[i - 1]) / Math.log(F[i] / F[i - 1]);
  return A[i - 1] * (f / F[i - 1]) ** s;
}

// Antenna calculator page
const { T, $, $$, esc, fmt } = RH;
const C = 299.792458; // metres x MHz
const D = {
  resH: L('Cut list', 'Размеры', 'Розміри'), // render() adds the frequency
  setH: L('Your antenna', 'Ваша антенна', 'Ваша антена'),
  freq: L('Frequency, MHz', 'Частота, МГц', 'Частота, МГц'),
  fromRegion: L('Or take the default channel of a region', 'Или взять канал по умолчанию для региона', 'Або взяти канал за замовчуванням для регіону'),
  type: L('Antenna', 'Антенна', 'Антена'),
  dia: L('Wire or tube diameter, mm', 'Диаметр провода или трубки, мм', 'Діаметр дроту або трубки, мм'),
  diaHint: L('Sets the shortening factor k: the thicker the conductor, the shorter its resonant length. k comes from the ARRL Antenna Book formula for bare wire and tube; insulated wire resonates a little shorter still. Cut a little long and trim while you watch the SWR.', 'Задаёт коэффициент укорочения k: чем толще проводник, тем меньше его резонансная длина. k считается по формуле из ARRL Antenna Book для голого провода и трубки; провод в изоляции резонирует ещё чуть короче. Режьте с запасом и подрезайте, глядя на КСВ.', 'Задає коефіцієнт укорочення k: що товщий провідник, то менша його резонансна довжина. k рахується за формулою з ARRL Antenna Book для голого дроту й трубки; дріт в ізоляції резонує ще трохи коротше. Ріжте із запасом і підрізайте, стежачи за КСХ.'),
  cable: L('Coax for the segments', 'Кабель для секций', 'Кабель для секцій'),
  vf: L('Velocity factor', 'Коэффициент укорочения кабеля', 'Коефіцієнт укорочення кабелю'),
  vfHint: L("From the cable's datasheet. Foam cables vary from batch to batch, so measure it if you can.", 'Из паспорта кабеля. У вспененного диэлектрика он гуляет от партии к партии, так что лучше измерить.', 'З паспорта кабелю. У кабелів зі спіненим діелектриком він гуляє від партії до партії, тож краще виміряти.'),
  seg: L('Number of segments', 'Число секций', 'Кількість секцій'),
  reset: L('Reset to defaults', 'Сбросить', 'Скинути'),
  swrH: L('SWR in plain numbers', 'КСВ простыми словами', 'КСХ простими словами'),
  swrHint: L("Type any one of the three readings; the others follow. A NanoVNA shows SWR and return loss directly. If the meter is at the radio end of a cable, pick the cable and its length: the cable's loss makes the SWR look better than it is at the antenna. The loss is taken at the frequency set above.", 'Введите любое из трёх значений, остальные посчитаются. NanoVNA показывает КСВ и обратные потери напрямую. Если прибор стоит у радио, на другом конце кабеля, выберите кабель и его длину: потери в кабеле делают КСВ лучше, чем он есть у антенны. Потери берутся на частоте, заданной выше.', 'Введіть будь-яке з трьох значень, решта порахується сама. NanoVNA показує КСХ і зворотні втрати напряму. Якщо прилад стоїть біля радіо, на іншому кінці кабелю, виберіть кабель і його довжину: втрати в кабелі роблять КСХ кращим, ніж він є біля антени. Втрати беруться на частоті, заданій вище.'),
  swrIn: L('SWR', 'КСВ', 'КСХ'), rlIn: L('Return loss, dB', 'Обратные потери, дБ', 'Зворотні втрати, дБ'), reflIn: L('Reflected power, %', 'Отражённая мощность, %', 'Відбита потужність, %'),
  swcIn: L('Cable between the meter and the antenna', 'Кабель между прибором и антенной', 'Кабель між приладом і антеною'), swlIn: L('Cable length, m', 'Длина кабеля, м', 'Довжина кабелю, м'),
  whipH: L('Which band is this whip for?', 'На какой диапазон эта антенна?', 'На який діапазон ця антена?'),
  whipHint: L('Measure the straight radiating part, from the connector or feed point to the tip. Whips with a coil or a spring inside are electrically longer than they look, so this only works for straight wire and rod. It takes the wire or tube diameter set above.', 'Измерьте прямую излучающую часть от разъёма или точки питания до кончика. Антенны с катушкой или пружиной внутри электрически длиннее, чем выглядят, поэтому способ подходит только для прямого провода или штыря. Берётся диаметр провода или трубки, заданный выше.', 'Виміряйте пряму випромінювальну частину від роз’єму або точки живлення до кінчика. Антени з котушкою чи пружиною всередині електрично довші, ніж здаються, тому спосіб годиться лише для прямого дроту або штиря. Береться діаметр дроту або трубки, заданий вище.'),
  whipIn: L('Length, mm', 'Длина, мм', 'Довжина, мм'),
  tabH: L('Wavelengths on Meshtastic default channels', 'Длины волн на каналах Meshtastic по умолчанию', 'Довжини хвиль на каналах Meshtastic за замовчуванням'),
  tabHint: L('Ideal free-space lengths, before any shortening factor.', 'Идеальные длины в свободном пространстве, без коэффициента укорочения.', 'Ідеальні довжини у вільному просторі, без коефіцієнта укорочення.'),
  ab1h: L('How it is calculated', 'Как считается', 'Як обчислюється'),
  ab1: L("Wavelength is the speed of light divided by the frequency: λ = 299.792458 / f(MHz) metres. Elements made of wire or tube are the ideal fraction of λ times the shortening factor k, which depends on the conductor diameter d: k = 1 − 0.2251 / (ln(λ/2d) − 0.4295), the formula in the ARRL Antenna Book (24th edition). It gives about 0.98 for very thin wire and 0.94 for a conductor λ/125 thick, and is not meant for anything thicker than λ/20. The J-pole's matching section is a quarter-wave of air-spaced line, not a radiator, so k does not apply to it: it is λ/4 × 0.96, the velocity factor of the matching section in L. B. Cebik's model of the classic J-pole. Coax segments are electrical half-waves inside the cable, so their length is λ/2 times the cable's velocity factor. SWR, return loss and mismatch loss follow from the reflection coefficient Γ = (SWR − 1) / (SWR + 1). A reflection read through a cable has passed the cable twice, so the SWR at the antenna comes from the measured return loss less twice the cable loss.", 'Длина волны — скорость света, делённая на частоту: λ = 299,792458 / f(МГц) метров. Элементы из провода или трубки — идеальная доля λ, умноженная на коэффициент укорочения k, который зависит от диаметра проводника d: k = 1 − 0,2251 / (ln(λ/2d) − 0,4295), формула из ARRL Antenna Book (24-е издание). Она даёт около 0,98 для очень тонкого провода и 0,94 для проводника толщиной λ/125 и не рассчитана на проводники толще λ/20. Согласующая секция J-pole — четвертьволновый отрезок воздушной линии, а не излучатель, поэтому k к ней не относится: её длина λ/4 × 0,96, такой коэффициент укорочения у согласующей секции в модели классической J-pole из статьи L. B. Cebik. Секции из коаксиала — электрические полуволны внутри кабеля, поэтому их длина — λ/2, умноженная на коэффициент укорочения кабеля. КСВ, обратные потери и потери рассогласования выводятся из коэффициента отражения Γ = (КСВ − 1) / (КСВ + 1). Отражение, измеренное через кабель, прошло кабель дважды, поэтому КСВ у антенны считается из измеренных обратных потерь за вычетом удвоенных потерь кабеля.', 'Довжина хвилі — швидкість світла, поділена на частоту: λ = 299,792458 / f(МГц) метрів. Елементи з дроту чи трубки — ідеальна частка λ, помножена на коефіцієнт укорочення k, що залежить від діаметра провідника d: k = 1 − 0,2251 / (ln(λ/2d) − 0,4295), формула з ARRL Antenna Book (24-те видання). Вона дає близько 0,98 для дуже тонкого дроту й 0,94 для провідника завтовшки λ/125 і не розрахована на провідники, товщі за λ/20. Узгоджувальна секція J-pole — чвертьхвильовий відрізок повітряної лінії, а не випромінювач, тому k до неї не застосовується: її довжина λ/4 × 0,96, такий коефіцієнт укорочення має узгоджувальна секція в моделі класичної J-pole зі статті L. B. Cebik. Секції з коаксіалу — електричні півхвилі всередині кабелю, тому їхня довжина — λ/2, помножена на коефіцієнт укорочення кабелю. КСХ, зворотні втрати й втрати неузгодженості виводяться з коефіцієнта відбиття Γ = (КСХ − 1) / (КСХ + 1). Відбиття, виміряне через кабель, пройшло кабель двічі, тому КСХ біля антени рахується з виміряних зворотних втрат мінус подвоєні втрати кабелю.'),
  ab2h: L('Before you cut', 'Прежде чем резать', 'Перш ніж різати'),
  ab2: L("Every result here is a starting length. Nearby metal, the mast, the enclosure and the cable all detune an antenna. Build it a few percent long, put it where it will live and trim it with an SWR meter or NanoVNA. Never transmit without an antenna attached: it can damage the radio's output stage.", 'Любой результат здесь — стартовая длина. Металл рядом, мачта, корпус и кабель расстраивают антенну. Сделайте её на несколько процентов длиннее, поставьте на место и подрежьте по КСВ-метру или NanoVNA. Никогда не включайте передачу без антенны: можно сжечь выходной каскад радио.', 'Будь-який результат тут — початкова довжина. Метал поруч, щогла, корпус і кабель розстроюють антену. Зробіть її на кілька відсотків довшою, поставте на місце й підріжте за КСХ-метром або NanoVNA. Ніколи не вмикайте передавання без антени: можна спалити вихідний каскад радіо.'),
};

const TYPES = {
  gp: { name: L('Ground plane', 'GP (штырь с противовесами)', 'GP (штир із противагами)'), note: L('Quarter-wave vertical, four radials', 'Четвертьволновый штырь, 4 противовеса', 'Чвертьхвильовий штир, 4 противаги') },
  dipole: { name: L('Dipole', 'Диполь', 'Диполь'), note: L('Half-wave, two equal halves', 'Полуволновый, две равные половины', 'Півхвильовий, дві рівні половини') },
  jpole: { name: L('J-pole', 'J-pole', 'J-pole'), note: L('Half-wave fed by a quarter-wave stub', 'Полуволна с четвертьволновым шлейфом', 'Півхвиля з чвертьхвильовим шлейфом') },
  coco: { name: L('Coaxial collinear', 'Коаксиальный коллинеар', 'Коаксіальний колінеар'), note: L('Stacked coax half-waves, some gain if built well', 'Полуволны из коаксиала, усиление — если точно собрать', 'Півхвилі з коаксіалу, підсилення — якщо точно зібрати') },
};
// Shortening factor k of a bare wire or tube, from the ARRL Antenna Book (24th edition, chapter 2):
// k = 1 − 0.2250706 / (ln(λ/2d) − 0.429451), λ/2d being the ratio of the half wavelength to the conductor diameter.
// It gives the textbook range, about 0.98 for d = 0.00001 λ and 0.94 for d = 0.008 λ, and is not meant for
// conductors thicker than λ/20, so the ratio is held at 10 or more. A quarter-wave over radials is half of the
// same dipole and takes the same k.
const kFor = (l, d) => 1 - 0.2250706 / (Math.log(Math.max(l / (2 * d), 10)) - 0.429451);
const dMax = f => Math.min(25, Math.floor(C * 500 / f) / 10); // mm: 25 mm, or λ/20 when that is less
// The diameter everything is computed with. A frequency change can leave the field too thick for the new frequency;
// the field is marked then, and the page and its link both take the thickest diameter that frequency allows.
const dia = () => Math.min(S.d, dMax(S.f));
// The J-pole's short element and the bottom quarter of the long one are a shorted quarter-wave of air-spaced
// two-wire line. Its currents are opposite, so it hardly radiates and the wire's k does not apply. Waves on an air
// line run at nearly the speed of light, and the open end of the short element makes it a little longer
// electrically: L. B. Cebik's NEC model of the classic 2 m J-pole ("Some J-Poles That I Have Known") has a
// matching section of 0.24 λ, a velocity factor of about 0.96.
const JSTUB_VF = 0.96;
// The J-pole's elements are λ/80 apart centre to centre, or three conductor diameters when that is more, so a tube
// leaves a gap of at least two diameters. The 50 Ω tap rises with the spacing. Cebik's "The J-Pole, part 3" models
// 3/8 in elements at 146 MHz: 1, 2, 3 and 4 in apart, the standard tap is 1.20, 1.50, 1.95 and 2.80 in above the
// shorting bar; the element diameter hardly moves it. JTAP holds that table as fractions of λ. Past 4 in (about
// λ/20) there is no model, so the tap is held at the last one and the note says to move it up from there.
const jSpace = (l, d) => Math.max(l / 80, 3 * d);
const JTAP = (() => { const l = C / 146 * 1000 / 25.4; return [[1, 1.2], [2, 1.5], [3, 1.95], [4, 2.8]].map(([s, a]) => [s / l, a / l]); })();
function jTap(l, s) {
  const x = s / l, i = Math.max(1, JTAP.findIndex(p => p[0] >= x));
  if (x >= JTAP[JTAP.length - 1][0]) return JTAP[JTAP.length - 1][1] * l;
  const [x0, y0] = JTAP[i - 1], [x1, y1] = JTAP[i];
  return (y0 + (y1 - y0) * Math.max(0, x - x0) / (x1 - x0)) * l;
}
const CABLES = Object.fromEntries([...COAX.map(c => [c.name, [c.vf, c.name]]), ['custom', [null, L('Other: type the velocity factor', 'Другой: введите коэффициент', 'Інший: введіть коефіцієнт')]]]);
const BANDS = [[144, 148, L('2 m', '2 м', '2 м')], [220, 225, L('1.25 m', '1,25 м', '1,25 м')], [430, 440, L('433 MHz', '433 МГц', '433 МГц')], [470, 510, L('470–510 MHz', '470–510 МГц', '470–510 МГц')], [863, 870, L('868 MHz', '868 МГц', '868 МГц')], [902, 928, L('915 MHz', '915 МГц', '915 МГц')], [2400, 2483.5, L('2.4 GHz', '2,4 ГГц', '2,4 ГГц')]];
const WAVE_REGIONS = ['EU_433', 'UA_433', 'EU_866', 'EU_868', 'RU', 'KZ_863', 'IN', 'US', 'ANZ', 'JP', 'KR', 'CN', 'LORA_24', 'ITU1_2M', 'ITU1_70CM'];

// The default frequency follows the stable 2.7 line, as the channel calculator does; a 2.8-only region uses 2.8.
const defaultFreq = code => radioPlan({ fw: REGION[code].since ? '28' : '27', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
const defRegion = DEFAULT_REGION;
const DEFAULTS = { f: +defaultFreq(defRegion).toFixed(3), reg: defRegion, t: 'gp', d: 2, cab: 'RG-58', vf: 0.66, seg: 4 };
const S = { ...DEFAULTS };
let oldK = null; // the shortening factor an old link carried (k=), until the diameter is edited
const own = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k); // not constructor, __proto__ and the like
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  Object.assign(S, DEFAULTS);
  const num = (k, lo, hi) => { const v = +q.get(k); return q.has(k) && q.get(k) !== '' && isFinite(v) && v >= lo && v <= hi ? v : null; };
  if (num('f', 100, 2500) != null) { S.f = num('f', 100, 2500); S.reg = own(REGION, q.get('r')) ? q.get('r') : ''; }
  if (own(TYPES, q.get('t'))) S.t = q.get('t');
  oldK = null;
  if (num('d', 0.2, dMax(S.f)) != null) S.d = num('d', 0.2, dMax(S.f));
  else if (num('k', 0.85, 1) != null) { // links from before the diameter field carried k itself: kFor solved for d
    oldK = num('k', 0.85, 1);
    const l = C / S.f * 1000, d = oldK < 1 ? l / (2 * Math.exp(0.429451 + 0.2250706 / (1 - oldK))) : 0;
    S.d = Math.min(dMax(S.f), Math.max(0.2, Math.round(d * 100) / 100));
  }
  if (own(CABLES, q.get('c'))) S.cab = q.get('c');
  if (num('vf', 0.5, 1) != null) S.vf = num('vf', 0.5, 1);
  if (num('n', 2, 12) != null) S.seg = Math.round(num('n', 2, 12));
}
readHash();
let wl = 82, swr = 1.5, swc = '', swl = 5; // whip length, measured SWR, cable to the meter and its length (m)

const mmT = v => `${fmt(v, v < 100 ? 1 : 0)} ${T(L('mm', 'мм', 'мм'))}`;
const MHZ = () => T(L('MHz', 'МГц', 'МГц'));
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;

// Number fields: [lowest, highest, unit]; the diameter's highest also depends on the frequency (dMax).
// A field holding a value it cannot take is marked (aria-invalid and a note with its limits); the state keeps the
// last good value, and each panel says which values its result is for.
const LIM = { f: [100, 2500, 'MHz'], d: [0.2, 25, 'mm'], vf: [0.5, 1, ''], seg: [2, 12, ''], wl: [10, 3000, 'mm'], swl: [0, 100, 'm'] };
const UNIT = { MHz: L('MHz', 'МГц', 'МГц'), mm: L('mm', 'мм', 'мм'), m: L('m', 'м', 'м') };
const BAD = new Set();
function mark(id, msg) {
  if (msg) { BAD.add(id); $('#' + id).setAttribute('aria-invalid', 'true'); } else { BAD.delete(id); $('#' + id).removeAttribute('aria-invalid'); }
  const e = $('#' + id + 'Err');
  e.textContent = msg || ''; e.hidden = !msg;
}
function take(id) { // the field's value if it is in range; otherwise null, and the field is marked
  const raw = $('#' + id).value, v = +raw, [lo, top, u] = LIM[id], hi = id === 'd' ? dMax(S.f) : top, whole = id === 'seg';
  if (raw !== '' && isFinite(v) && v >= lo && v <= hi && (!whole || Number.isInteger(v))) { mark(id, null); return v; }
  const a = fmt(lo, lo % 1 ? 1 : 0), b = fmt(hi, hi % 1 ? 1 : 0), un = u ? ' ' + T(UNIT[u]) : '', fm = fmt(S.f, 3);
  mark(id, T(whole && isFinite(v) && v >= lo && v <= hi ? L(`Type a whole number from ${a} to ${b}.`, `Введите целое число от ${a} до ${b}.`, `Введіть ціле число від ${a} до ${b}.`)
    : raw === '' || !isFinite(v) ? L(`Type a number from ${a} to ${b}${un}.`, `Введите число от ${a} до ${b}${un}.`, `Введіть число від ${a} до ${b}${un}.`)
    : id === 'd' && v > hi && v <= top ? L(`Too thick for ${fm} MHz: the formula for k holds up to λ/20, so use ${a} to ${b}${un}.`, `Слишком толстый проводник для ${fm} МГц: формула для k годится до λ/20, допустимо от ${a} до ${b}${un}.`, `Надто товстий провідник для ${fm} МГц: формула для k придатна до λ/20, допустимо від ${a} до ${b}${un}.`)
    : L(`Out of range: use ${a} to ${b}${un}.`, `Вне диапазона: допустимо от ${a} до ${b}${un}.`, `Поза діапазоном: допустимо від ${a} до ${b}${un}.`)));
  return null;
}

function design() {
  const l = C / S.f * 1000; // wavelength, mm
  const k = kFor(l, dia()), vf = S.vf, n = S.seg, js = JSTUB_VF;
  const P = (id, what, len, how) => ({ id, what, len, how });
  switch (S.t) {
    case 'gp': return { l, main: 0, parts: [
      P('A', L('Vertical radiator', 'Вертикальный штырь', 'Вертикальний штир'), 0.25 * l * k, 'λ/4 × k'),
      P('B', L('Radials, 4 pieces, sloped 30–45° down', 'Противовесы, 4 шт., под углом 30–45° вниз', 'Противаги, 4 шт., під кутом 30–45° донизу'), 0.25 * l, 'λ/4'),
    ] };
    case 'dipole': return { l, main: 0, parts: [
      P('A', L('Each half, 2 pieces', 'Каждая половина, 2 шт.', 'Кожна половина, 2 шт.'), 0.25 * l * k, 'λ/4 × k'),
      P('A+A', L('Tip to tip, plus a small feed gap', 'От конца до конца, плюс небольшой зазор питания', 'Від кінця до кінця, плюс невеликий зазор живлення'), 0.5 * l * k, 'λ/2 × k'),
    ] };
    case 'jpole': {
      const s = jSpace(l, dia()), c = jTap(l, s);
      return { l, main: 0, parts: [
        P('A', L('Long element', 'Длинный элемент', 'Довгий елемент'), 0.5 * l * k + 0.25 * l * js, `λ/2 × k + λ/4 × ${fmt(js, 2)}`),
        P('B', L('Short element (matching stub)', 'Короткий элемент (согласующий шлейф)', 'Короткий елемент (узгоджувальний шлейф)'), 0.25 * l * js, `λ/4 × ${fmt(js, 2)}`),
        P('C', L('Feed tap above the shorting bar, to start', 'Точка питания над перемычкой, для начала', 'Точка живлення над перемичкою, для початку'), c, `λ/${fmt(l / c, 0)}`),
        P('D', L('Spacing between the elements, centre to centre, about', 'Расстояние между осями элементов, около', 'Відстань між осями елементів, близько'), s, s > l / 80 ? '3 × d' : 'λ/80'),
      ] };
    }
    default: return { l, main: 0, parts: [
      P('S', T(L(`Coax segments, ${n} pieces, braid end to braid end`, `Секции кабеля, ${n} шт., от края оплётки до края оплётки`, `Секції кабелю, ${n} шт., від краю обплетення до краю обплетення`)), 0.5 * l * vf, 'λ/2 × VF'),
      P('T', L('Top whip (centre conductor or wire)', 'Верхний штырь (центральная жила или провод)', 'Верхній штир (центральна жила або дріт)'), 0.25 * l * k, 'λ/4 × k'),
      P('B', L('Radials at the bottom, 4 pieces', 'Противовесы внизу, 4 шт.', 'Противаги внизу, 4 шт.'), 0.25 * l, 'λ/4'),
      P('Σ', L('Overall height without radials', 'Общая высота без противовесов', 'Загальна висота без противаг'), n * 0.5 * l * vf + 0.25 * l * k, 'n·S + T'),
    ] };
  }
}

// Line drawings; letters match the cut list
function figure(d) {
  const lbl = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}">${esc(t)}</text>`;
  const len = id => mmT(d.parts.find(p => p.id === id).len);
  let g;
  if (S.t === 'gp') g = `<line class="el" x1="160" y1="24" x2="160" y2="176"/>
    <line class="rad back" x1="160" y1="186" x2="118" y2="226"/><line class="rad back" x1="160" y1="186" x2="202" y2="226"/>
    <line class="rad" x1="160" y1="186" x2="62" y2="246"/><line class="rad" x1="160" y1="186" x2="258" y2="246"/>
    <line class="coax" x1="160" y1="190" x2="160" y2="292"/><circle class="feed" cx="160" cy="182" r="5"/>
    ${lbl(172, 104, 'A · ' + len('A'))}${lbl(100, 206, 'B', 'end')}${lbl(250, 270, len('B'), 'end')}`;
  else if (S.t === 'dipole') g = `<line class="el" x1="140" y1="18" x2="140" y2="140"/><line class="el" x1="140" y1="154" x2="140" y2="276"/>
    <polyline class="coax" points="146,147 230,147 230,292"/><circle class="feed" cx="140" cy="147" r="5"/>
    ${lbl(154, 80, 'A · ' + len('A'))}${lbl(154, 218, 'A')}${lbl(240, 200, T(L('choke', 'дроссель', 'дросель')))}<rect class="choke" x="222" y="172" width="16" height="40" rx="3"/>`;
  else if (S.t === 'jpole') g = `<line class="el" x1="130" y1="16" x2="130" y2="272"/><line class="el" x1="180" y1="186" x2="180" y2="272"/><line class="el" x1="130" y1="272" x2="180" y2="272"/>
    <circle class="feed" cx="130" cy="250" r="5"/><circle class="feed" cx="180" cy="250" r="5"/><polyline class="coax" points="186,250 250,250 250,294"/>
    <line class="dim" x1="105" y1="16" x2="105" y2="272"/><line class="dim" x1="200" y1="186" x2="200" y2="272"/>
    ${lbl(98, 140, 'A', 'end')}${lbl(98, 158, len('A'), 'end')}${lbl(208, 214, 'B · ' + len('B'))}${lbl(150, 290, 'D', 'middle')}${lbl(118, 254, 'C', 'end')}`;
  else {
    const n = S.seg, top = 58, bottom = 222, h = (bottom - top) / n;
    let segs = '';
    for (let i = 0; i < n; i++) {
      const y1 = top + i * h + 2, y2 = top + (i + 1) * h - 2, x = i % 2 ? 166 : 154;
      segs += `<line class="seg" x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>`;
      if (i) segs += `<line class="cross" x1="154" y1="${y1 - 4}" x2="166" y2="${y1}"/><line class="cross" x1="166" y1="${y1 - 4}" x2="154" y2="${y1}"/>`;
    }
    g = `<line class="el" x1="${n % 2 ? 166 : 154}" y1="14" x2="${n % 2 ? 166 : 154}" y2="${top - 2}"/>${segs}
      <line class="rad" x1="160" y1="226" x2="70" y2="262"/><line class="rad" x1="160" y1="226" x2="250" y2="262"/>
      <line class="coax" x1="160" y1="230" x2="160" y2="294"/><circle class="feed" cx="160" cy="226" r="5"/>
      ${lbl(180, 36, 'T · ' + len('T'))}${lbl(182, top + h / 2 + 4, 'S · ' + len('S'))}${lbl(182, top + h * 1.5 + 4, '× ' + n)}${lbl(96, 238, 'B', 'end')}`;
  }
  return `<svg viewBox="0 0 320 300" role="img" aria-label="${esc(T(TYPES[S.t].name))}">${g}</svg>`;
}

function regionsAt(f) { return regionsAll().filter(r => f >= r.a && f <= r.b).map(r => r.code); }

// What became of an old link's k: the diameter that gives it, or the nearest one the field takes
function oldKNote(l) {
  if (oldK == null) return '';
  const ko = fmt(oldK, 3), dm = `${fmt(S.d, Math.round(S.d * 100) % 10 ? 2 : 1)} ${T(L('mm', 'мм', 'мм'))}`;
  if (Math.abs(kFor(l, S.d) - oldK) < 0.0005) return ' · ' + T(L(`the link's k = ${ko} is now a ${dm} conductor`, `k = ${ko} из ссылки теперь задан проводником ${dm}`, `k = ${ko} з посилання тепер задано провідником ${dm}`));
  return ' · ' + T(S.d <= 0.2
    ? L(`the link's k = ${ko} needs a conductor thinner than ${dm}, the thinnest this takes`, `для k = ${ko} из ссылки нужен проводник тоньше ${dm}, а тоньше здесь нельзя`, `для k = ${ko} з посилання потрібен провідник тонший за ${dm}, а тонший тут не можна`)
    : L(`the link's k = ${ko} needs a conductor thicker than ${dm}, the thickest at this frequency`, `для k = ${ko} из ссылки нужен проводник толще ${dm}, а толще на этой частоте нельзя`, `для k = ${ko} з посилання потрібен провідник товщий за ${dm}, а товщий на цій частоті не можна`));
}

function render() {
  const d = design();
  const rs = regionsAt(S.f);
  $('#fnote').textContent = `λ = ${mmT(d.l)}` + (rs.length ? ' · ' + T(L(`inside ${rs.join(', ')}`, `входит в ${rs.join(', ')}`, `входить у ${rs.join(', ')}`)) : ' · ' + T(L('not inside any Meshtastic region', 'не входит ни в один регион Meshtastic', 'не входить у жоден регіон Meshtastic')));
  $('#cocoOpts').hidden = S.t !== 'coco';
  const kf = fmt(kFor(d.l, dia()), 3), fm = fmt(S.f, 3), thick = mmT(dia());
  $('#knote').textContent = T(S.d > dia()
    ? L(`k = ${kf} at ${fm} MHz, taken for ${thick}: the formula holds up to λ/20`, `k = ${kf} на частоте ${fm} МГц, взят для ${thick}: формула годится до λ/20`, `k = ${kf} на частоті ${fm} МГц, узято для ${thick}: формула придатна до λ/20`)
    : L(`k = ${kf} at ${fm} MHz`, `k = ${kf} на частоте ${fm} МГц`, `k = ${kf} на частоті ${fm} МГц`)) + oldKNote(d.l);
  $('#fnote').hidden = BAD.has('f'); $('#knote').hidden = BAD.has('d'); // they would show the old value
  const used = [['f', `${fm} ${MHZ()}`], ['d', mmT(dia())], ...(S.t === 'coco' ? [['vf', `VF ${fmt(S.vf, 2)}`], ['seg', T(L(`${S.seg} segments`, `число секций ${S.seg}`, `кількість секцій ${S.seg}`))]] : [])]
    .filter(([id]) => BAD.has(id)).map(u => u[1]).join(', ');
  $('#stale').innerHTML = used ? callout('bad', T(L(`<b>Not for what you typed.</b> A marked field is out of range, so the cut list is still for the last good values: ${used}.`, `<b>Не для введённых значений.</b> Отмеченное поле вне диапазона, поэтому размеры пока даны для последних верных значений: ${used}.`, `<b>Не для введених значень.</b> Позначене поле поза діапазоном, тому розміри поки що для останніх правильних значень: ${used}.`))) : '';
  const m = d.parts[d.main];
  $('#resH').textContent = T(L(`Cut list for ${fmt(S.f, 3)} MHz`, `Размеры для ${fmt(S.f, 3)} МГц`, `Розміри для ${fmt(S.f, 3)} МГц`));
  $('#lenBig').innerHTML = `${fmt(m.len, m.len < 100 ? 1 : 0)}<small>${T(L('mm', 'мм', 'мм'))}</small>`;
  $('#lenLbl').textContent = `${m.id} · ${T(m.what)}`;
  $('#fig').innerHTML = figure(d);
  const heads = [L('Part', 'Деталь', 'Деталь'), L('What', 'Что', 'Що'), L('Length', 'Длина', 'Довжина'), L('Formula', 'Формула', 'Формула')];
  $('#cut').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i === 2 ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${d.parts.map(p =>
    `<tr><td data-label="${esc(T(heads[0]))}"><b>${esc(p.id)}</b></td><td data-label="${esc(T(heads[1]))}">${esc(T(p.what))}</td><td data-label="${esc(T(heads[2]))}" class="num"><b>${mmT(p.len)}</b></td><td data-label="${esc(T(heads[3]))}" class="mono">${esc(p.how)}</td></tr>`).join('')}</tbody>`;
  const q = mmT(d.l / 4);
  const jS = S.t === 'jpole' ? d.parts.find(p => p.id === 'D').len : 0, jMax = JTAP[JTAP.length - 1][0] * d.l;
  const jWide = jS > jMax, jdm = mmT(dia()), jsm = mmT(jS), jtop = mmT(jMax); // J-pole spacing past Cebik's models
  const notes = {
    gp: [callout('', T(L('<b>Why the radials slope down.</b> With flat radials the feed impedance is about 36 Ω; sloping them 30–45° brings it close to the 50 Ω of the radio and the cable. Radials are not critical, so they are left at a full quarter wave, a little longer than the radiator.', '<b>Почему противовесы наклонены.</b> С горизонтальными противовесами сопротивление в точке питания около 36 Ом; наклон на 30–45° приближает его к 50 Ом радио и кабеля. Противовесы некритичны, поэтому они полные λ/4, чуть длиннее штыря.', '<b>Чому противаги нахилені.</b> З горизонтальними противагами опір у точці живлення близько 36 Ом; нахил на 30–45° наближає його до 50 Ом радіо й кабелю. Противаги некритичні, тому вони повні λ/4, трохи довші за штир.')))],
    dipole: [callout('warn', T(L(`<b>Stop the cable from radiating.</b> Lead the coax away at a right angle for at least a quarter wave (${q}) and put a choke at the feed point: a few turns of the coax or a few ferrite beads. Without it the cable becomes part of the antenna and the SWR changes when you touch it.`, `<b>Не дайте кабелю излучать.</b> Отведите кабель под прямым углом хотя бы на четверть волны (${q}) и поставьте дроссель у точки питания: несколько витков кабеля или ферритовые кольца. Без этого кабель становится частью антенны, и КСВ меняется, если его тронуть.`, `<b>Не дайте кабелю випромінювати.</b> Відведіть кабель під прямим кутом хоча б на чверть хвилі (${q}) і поставте дросель біля точки живлення: кілька витків кабелю або феритові кільця. Без цього кабель стає частиною антени, і КСХ змінюється, якщо його торкнутися.`))),
      callout('', T(L('A dipole has about 73 Ω at the feed point in free space, an SWR near 1.5 on 50 Ω cable. That costs under 0.2 dB.', 'В свободном пространстве у диполя около 73 Ом в точке питания, то есть КСВ около 1,5 на кабеле 50 Ом. Это меньше 0,2 дБ потерь.', 'У вільному просторі диполь має близько 73 Ом у точці живлення, тобто КСХ близько 1,5 на кабелі 50 Ом. Це менше ніж 0,2 дБ втрат.')))],
    jpole: [callout('', T(L("<b>Tune it with the feed tap.</b> Slide the two feed connections up or down together until the SWR is lowest; the spacing is not critical. C is the height at which L. B. Cebik's models of the classic J-pole give 50 Ω at this spacing: the wider the spacing, the higher the tap. The shorting bar puts the whole antenna at DC ground, which helps with static on a mast.", '<b>Настройка — точкой питания.</b> Двигайте оба подключения кабеля вверх или вниз вместе, пока КСВ не станет минимальным; расстояние между элементами некритично. C — высота, на которой модели классической J-pole из статей L. B. Cebik дают 50 Ом при таком расстоянии: чем больше расстояние, тем выше точка питания. Перемычка заземляет всю антенну по постоянному току, что полезно против статики на мачте.', '<b>Налаштування — точкою живлення.</b> Пересувайте обидва підключення кабелю разом угору чи вниз, доки КСХ не стане мінімальним; відстань між елементами некритична. C — висота, на якій моделі класичної J-pole зі статей L. B. Cebik дають 50 Ом за такої відстані: що більша відстань, то вища точка живлення. Перемичка заземлює всю антену за постійним струмом, що корисно проти статики на щоглі.'))),
      ...(jWide ? [callout('warn', T(L(`<b>Wider than the models.</b> With ${jdm} elements the spacing is ${jsm} centre to centre, and the models the starting tap comes from go up to about λ/20 (${jtop}). Start the tap at C and move it up until the SWR is lowest. A thinner conductor lets the elements sit closer.`, `<b>Шире, чем в моделях.</b> С элементами диаметром ${jdm} расстояние между осями ${jsm}, а модели, из которых взята начальная точка питания, доходят только примерно до λ/20 (${jtop}). Начните с C и поднимайте точку питания, пока КСВ не станет минимальным. С более тонким проводником элементы можно поставить ближе.`, `<b>Ширше, ніж у моделях.</b> З елементами ${jdm} відстань між осями ${jsm}, а моделі, з яких узято початкову точку живлення, доходять лише приблизно до λ/20 (${jtop}). Почніть із C й піднімайте точку живлення, доки КСХ не стане мінімальним. З тоншим провідником елементи можна поставити ближче.`)))] : []),
      callout('warn', T(L(`Put a choke on the coax just below the feed point. J-poles are known for feeding current back down the cable.`, `Поставьте дроссель на кабель сразу под точкой питания. J-pole известна тем, что гонит ток по оплётке кабеля.`, `Поставте дросель на кабель одразу під точкою живлення. J-pole відома тим, що жене струм по обплетенню кабелю.`))),
      callout('', T(L(`<b>Why B is not shortened like the radiator.</b> B and the bottom quarter of A form a shorted quarter-wave of air-spaced transmission line. Their currents run in opposite directions, so this part hardly radiates, and the conductor thickness does not shorten it the way it shortens the half-wave above. Waves on an air line travel at nearly the speed of light; the open end of B is a little longer electrically than it is physically, so B is λ/4 × ${fmt(JSTUB_VF, 2)}. If you make the stub from twin-lead or ladder line, use that line's velocity factor instead.`, `<b>Почему B не укорачивается, как излучатель.</b> B и нижняя четверть A образуют короткозамкнутый четвертьволновый отрезок воздушной линии передачи. Токи в них текут навстречу друг другу, поэтому эта часть почти не излучает, и толщина проводника не укорачивает её так, как полуволну над ней. Волна в воздушной линии идёт почти со скоростью света; открытый конец B электрически чуть длиннее, чем физически, поэтому B — это λ/4 × ${fmt(JSTUB_VF, 2)}. Если делаете шлейф из ленточного кабеля или «лесенки», берите коэффициент укорочения этой линии.`, `<b>Чому B не вкорочується, як випромінювач.</b> B і нижня чверть A утворюють закорочений чвертьхвильовий відрізок повітряної лінії передачі. Струми в них течуть назустріч один одному, тому ця частина майже не випромінює, і товщина провідника не вкорочує її так, як півхвилю над нею. Хвиля в повітряній лінії йде майже зі швидкістю світла; відкритий кінець B електрично трохи довший, ніж фізично, тому B — це λ/4 × ${fmt(JSTUB_VF, 2)}. Якщо робите шлейф зі стрічкового кабелю або «драбинки», беріть коефіцієнт укорочення цієї лінії.`)))],
    coco: [callout('warn', T(L(`<b>The hardest of these to get right.</b> Cut all ${S.seg} segments to exactly the same length and cross centre conductor and braid at every joint. The velocity factor sets every segment, so a 2% error in it moves the resonance about 2%. Expect to tune.`, `<b>Самая капризная из четырёх.</b> Все секции, ${S.seg} шт., должны быть строго одной длины, а на каждом стыке центральная жила соединяется с оплёткой соседней секции. Коэффициент укорочения задаёт каждую секцию, поэтому ошибка в нём на 2% сдвигает резонанс примерно на 2%. Готовьтесь к настройке.`, `<b>Найвибагливіша з чотирьох.</b> Усі секції, ${S.seg} шт., мають бути строго однакової довжини, а на кожному стику центральна жила з’єднується з обплетенням сусідньої секції. Коефіцієнт укорочення задає кожну секцію, тому помилка в ньому на 2% зсуває резонанс приблизно на 2%. Готуйтеся до налаштування.`))),
      callout('warn', T(L(`<b>Choke the feed.</b> Right under the radials, put a few ferrite beads on the feed cable or wind it into several turns. Without a choke, current runs down the outside of the feed cable, the cable becomes part of the antenna and the beam tilts up.`, `<b>Поставьте дроссель на фидер.</b> Сразу под противовесами наденьте на кабель питания несколько ферритовых колец или сверните его в несколько витков. Без дросселя ток течёт по внешней стороне оплётки фидера, кабель становится частью антенны, и диаграмма задирается вверх.`, `<b>Поставте дросель на фідер.</b> Одразу під противагами надіньте на кабель живлення кілька феритових кілець або згорніть його в кілька витків. Без дроселя струм тече зовнішнім боком обплетення фідера, кабель стає частиною антени, і діаграма задирається вгору.`))),
      callout('', T(L(`<b>Less gain than the textbook figure.</b> The ideal figure assumes every segment carries a half-wave of current in phase with the others, but the segments are half-waves only inside the coax. The current that radiates runs on the outside of the braid, where waves travel at nearly the speed of light, so out there each segment is only about ${fmt(180 * S.vf, 0)}° long instead of 180°: the segments sit closer together than λ/2, and their currents are uneven and not quite in phase. Real coaxial collinears give clearly less than the ideal, so take any gain figure for one as an upper limit.`, `<b>Усиление меньше книжного.</b> Идеальная цифра считается так, будто каждая секция несёт полуволну тока в фазе с остальными, но полуволнами секции являются только внутри кабеля. Излучает ток на внешней стороне оплётки, а там волна идёт почти со скоростью света, поэтому снаружи каждая секция — всего около ${fmt(180 * S.vf, 0)}° вместо 180°: секции стоят чаще, чем через λ/2, а токи в них неравномерны и не вполне синфазны. Реальный коаксиальный коллинеар даёт заметно меньше идеала, так что любую цифру усиления для него считайте верхним пределом.`, `<b>Підсилення менше за книжкове.</b> Ідеальна цифра рахується так, ніби кожна секція несе півхвилю струму у фазі з рештою, але півхвилями секції є лише всередині кабелю. Випромінює струм на зовнішньому боці обплетення, а там хвиля йде майже зі швидкістю світла, тому зовні кожна секція — лише близько ${fmt(180 * S.vf, 0)}° замість 180°: секції стоять частіше, ніж через λ/2, а струми в них нерівномірні й не зовсім синфазні. Реальний коаксіальний колінеар дає помітно менше за ідеал, тож будь-яку цифру підсилення для нього вважайте верхньою межею.`))),
      callout('', T(L(`With this cable each segment is ${mmT(d.parts[0].len)}. Short segments mean the joints themselves are a large part of the length, so keep them tight and identical.`, `С этим кабелем каждая секция ${mmT(d.parts[0].len)}. Чем короче секции, тем большую долю длины занимают сами стыки, поэтому делайте их плотными и одинаковыми.`, `З цим кабелем кожна секція завдовжки ${mmT(d.parts[0].len)}. Що коротші секції, то більшу частку довжини займають самі стики, тому робіть їх щільними й однаковими.`)))],
  }[S.t];
  $('#notes').innerHTML = notes.join('');
  renderSwr(); renderWhip(); renderWaves();
  save();
}

const SWR_LIM = { sw: L('SWR is 1 or more.', 'КСВ не бывает меньше 1.', 'КСХ не буває меншим за 1.'), rl: L('Return loss is more than 0 dB.', 'Обратные потери больше 0 дБ.', 'Зворотні втрати більші за 0 дБ.'), rp: L('Reflected power is from 0 to under 100%.', 'Отражённая мощность — от 0 до менее чем 100%.', 'Відбита потужність — від 0 до менш ніж 100%.') };
function swrFrom(src) {
  const raw = $({ sw: '#sw', rl: '#rl', rp: '#rp' }[src]).value, v = +raw;
  let g = NaN;
  if (raw !== '' && isFinite(v)) {
    if (src === 'sw') g = v >= 1 ? (v - 1) / (v + 1) : NaN;
    if (src === 'rl') g = v >= 0 ? 10 ** (-v / 20) : NaN;
    if (src === 'rp') g = v >= 0 && v < 100 ? Math.sqrt(v / 100) : NaN;
  }
  if (!isFinite(g) || g >= 1) { mark(src, T(SWR_LIM[src])); renderSwr(src); return; }
  ['sw', 'rl', 'rp'].forEach(id => mark(id, null)); // a good reading replaces all three
  swr = (1 + g) / (1 - g);
  renderSwr(src);
}
function renderSwr(src) {
  const g = (swr - 1) / (swr + 1);
  const rl = g > 0 ? -20 * Math.log10(g) : Infinity;
  const refl = g * g * 100;
  if (src !== 'sw' && !BAD.has('sw')) $('#sw').value = +swr.toFixed(2);
  if (src !== 'rl' && !BAD.has('rl')) $('#rl').value = isFinite(rl) ? +rl.toFixed(1) : '';
  if (src !== 'rp' && !BAD.has('rp')) $('#rp').value = +refl.toFixed(1);
  // Read through a cable, the reflection has passed the cable twice: at the antenna the return loss is the
  // measured one less twice the cable loss A, so Γ there is Γ × 10^(A/10). The power the antenna takes in is
  // (1 − Γ²) of what reaches it, and the cable lets 10^(−A/10) of the forward power through.
  const c = COAX.find(x => x.name === swc), A = c ? coaxLoss(c, S.f) * swl / 100 : 0;
  const ga = g * 10 ** (A / 10), sa = (1 + ga) / (1 - ga), ml = -10 * Math.log10(1 - ga * ga);
  const dB = T(L('dB', 'дБ', 'дБ')), len = `${fmt(swl, swl % 1 ? 1 : 0)} ${T(L('m', 'м', 'м'))}`, A1 = `${fmt(A, 2)} ${dB}`, A2 = `${fmt(2 * A, 2)} ${dB}`, fm = fmt(S.f, 3);
  const cabLoss = [L('Cable loss, each way', 'Потери в кабеле, в одну сторону', 'Втрати в кабелі, в один бік'), A1];
  const atAnt = L('SWR at the antenna', 'КСВ у антенны', 'КСХ біля антени'), sm = fmt(swr, 2), meter = T(L(`${sm} at the meter`, `на приборе ${sm}`, `на приладі ${sm}`));
  const used = [...(['sw', 'rl', 'rp'].some(id => BAD.has(id)) ? [T(L(`SWR ${sm}`, `КСВ ${sm}`, `КСХ ${sm}`))] : []), ...(BAD.has('swl') ? [T(L(`${len} of cable`, `${len} кабеля`, `${len} кабелю`))] : [])].join(', ');
  $('#swrStale').innerHTML = used ? callout('bad', T(L(`<b>Not for what you typed.</b> A marked field is out of range, so the figures below are still for ${used}.`, `<b>Не для введённых значений.</b> Отмеченное поле вне диапазона, поэтому цифры ниже пока для ${used}.`, `<b>Не для введених значень.</b> Позначене поле поза діапазоном, тому цифри нижче поки що для ${used}.`))) : '';
  const st = !A ? [[L('Reflection coefficient Γ', 'Коэффициент отражения Γ', 'Коефіцієнт відбиття Γ'), fmt(g, 3)], [L('Mismatch loss', 'Потери рассогласования', 'Втрати неузгодженості'), `${fmt(ml, 2)} ${dB}`], [L('Power reaching the antenna', 'Доходит до антенны', 'Доходить до антени'), `${fmt(100 - refl, 1)}%`]]
    : ga >= 1 ? [[atAnt, `— <small>${meter}</small>`], cabLoss]
    : [[atAnt, `${fmt(sa, 2)} <small>${meter}</small>`], cabLoss, [L('Mismatch loss at the antenna', 'Потери рассогласования у антенны', 'Втрати неузгодженості біля антени'), `${fmt(ml, 2)} ${dB}`], [L('Power reaching the antenna', 'Доходит до антенны', 'Доходить до антени'), `${fmt((1 - ga * ga) * 10 ** (-A / 10) * 100, 1)}%`]];
  $('#swrOut').innerHTML = st.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');
  if (ga >= 1) {
    $('#swrNote').innerHTML = callout('bad', T(L(`<b>This reading does not fit the cable.</b> Through ${len} of ${swc} (${A1} each way at ${fm} MHz) the meter would read a return loss of at least ${A2} even with an open or shorted antenna, and it reads ${fmt(rl, 1)} ${dB}. The reflection comes from nearer the meter: a connector, an adapter or a damaged cable. Or the cable is shorter or better than set here.`, `<b>Показание не сходится с кабелем.</b> Через ${len} кабеля ${swc} (${A1} в одну сторону на ${fm} МГц) прибор показал бы обратные потери не меньше ${A2} даже при обрыве или замыкании антенны, а он показывает ${fmt(rl, 1)} ${dB}. Значит, отражение возникает ближе к прибору: разъём, переходник или повреждённый кабель. Или кабель короче либо лучше, чем указано здесь.`, `<b>Показання не сходиться з кабелем.</b> Через ${len} кабелю ${swc} (${A1} в один бік на ${fm} МГц) прилад показав би зворотні втрати щонайменше ${A2} навіть за обриву чи замикання антени, а він показує ${fmt(rl, 1)} ${dB}. Отже, відбиття виникає ближче до приладу: роз’єм, перехідник або пошкоджений кабель. Або кабель коротший чи кращий, ніж вказано тут.`)));
    return;
  }
  const lost = A ? T(L(`${fmt(ml, 2)} ${dB} to the mismatch and ${A1} in the cable`, `${fmt(ml, 2)} ${dB} на рассогласовании и ${A1} в кабеле`, `${fmt(ml, 2)} ${dB} на неузгодженості та ${A1} у кабелі`)) : `${fmt(ml, 2)} ${dB}`;
  // Twice the cable loss hides the reflection. Past 10 dB a meter that is off by 0.05 is far off at the antenna,
  // and a reading near 1 cannot tell a good antenna from a poor one.
  const atA = s => { const x = (s - 1) / (s + 1) * 10 ** (A / 10); return x < 1 ? (1 + x) / (1 - x) : Infinity; };
  const blind = 2 * A > 10, lo = fmt(atA(Math.max(1, swr - 0.05)), 2), hi = atA(swr + 0.05), pm = `±${fmt(0.05, 2)}`;
  if (blind && swr < 1.05) {
    const one = T(isFinite(hi) ? L(`one with SWR ${fmt(hi, 2)}`, `антенна с КСВ ${fmt(hi, 2)}`, `антена з КСХ ${fmt(hi, 2)}`) : L('an open or shorted one', 'обрыв или замыкание', 'обрив або замикання'));
    $('#swrNote').innerHTML = callout('warn', T(L(`<b>The meter cannot tell the antenna's match through this cable.</b> ${len} of ${swc} hides ${A2} of the reflection at ${fm} MHz: a perfect antenna and ${one} both read about ${sm}. Measure at the antenna end.`,
      `<b>Через этот кабель прибор не видит согласования антенны.</b> ${len} кабеля ${swc} прячут ${A2} отражения на ${fm} МГц: идеальная антенна и ${one} покажут на приборе около ${sm}. Меряйте у антенны.`,
      `<b>Крізь цей кабель прилад не бачить узгодження антени.</b> ${len} кабелю ${swc} ховають ${A2} відбиття на ${fm} МГц: ідеальна антена і ${one} покажуть на приладі близько ${sm}. Міряйте біля антени.`)));
    return;
  }
  if (blind && !isFinite(hi)) {
    $('#swrNote').innerHTML = callout('warn', T(L(`<b>The meter cannot tell the antenna's match through this cable.</b> ${len} of ${swc} hides ${A2} of the reflection at ${fm} MHz, so a reading of ${sm} that is off by ${pm} means anything from SWR ${lo} to an open or a short at the antenna. Measure at the antenna end.`,
      `<b>Через этот кабель прибор не видит согласования антенны.</b> ${len} кабеля ${swc} прячут ${A2} отражения на ${fm} МГц, поэтому показание ${sm} с ошибкой ${pm} означает у антенны что угодно от КСВ ${lo} до обрыва или замыкания. Меряйте у антенны.`,
      `<b>Крізь цей кабель прилад не бачить узгодження антени.</b> ${len} кабелю ${swc} ховають ${A2} відбиття на ${fm} МГц, тому показання ${sm} з похибкою ${pm} означає біля антени будь-що від КСХ ${lo} до обриву чи замикання. Міряйте біля антени.`)));
    return;
  }
  const range = T(isFinite(hi) ? L(`SWR ${lo} to ${fmt(hi, 2)}`, `КСВ от ${lo} до ${fmt(hi, 2)}`, `КСХ від ${lo} до ${fmt(hi, 2)}`) : L(`anything from SWR ${lo} to an open or a short`, `что угодно от КСВ ${lo} до обрыва или замыкания`, `будь-що від КСХ ${lo} до обриву чи замикання`));
  const cableNote = blind ? callout('warn', T(L(`<b>Through this cable the reading says little.</b> ${len} of ${swc} hides ${A2} of the reflection at ${fm} MHz, so a meter that is off by ${pm} means ${range} at the antenna. Measure at the antenna end.`,
    `<b>Через этот кабель показание мало что значит.</b> ${len} кабеля ${swc} прячут ${A2} отражения на ${fm} МГц, поэтому ошибка прибора на ${pm} означает у антенны ${range}. Меряйте у антенны.`,
    `<b>Крізь цей кабель показання мало що означає.</b> ${len} кабелю ${swc} ховають ${A2} відбиття на ${fm} МГц, тому похибка приладу на ${pm} означає біля антени ${range}. Міряйте біля антени.`)))
    : A ? callout('', T(L(`<b>The cable flatters the reading.</b> ${len} of ${swc} loses ${A1} each way at ${fm} MHz, so the return loss at the meter is ${A2} higher than at the antenna: the meter reads SWR ${sm}, the antenna has ${fmt(sa, 2)}. Measure at the antenna end when you can.`, `<b>Кабель приукрашивает показания.</b> ${len} кабеля ${swc} теряют ${A1} в одну сторону на ${fm} МГц, поэтому обратные потери на приборе на ${A2} больше, чем у антенны: прибор показывает КСВ ${sm}, а у антенны ${fmt(sa, 2)}. Если можете, меряйте у антенны.`, `<b>Кабель прикрашає показання.</b> ${len} кабелю ${swc} втрачають ${A1} в один бік на ${fm} МГц, тому зворотні втрати на приладі на ${A2} більші, ніж біля антени: прилад показує КСХ ${sm}, а біля антени ${fmt(sa, 2)}. Якщо можете, міряйте біля антени.`))) : '';
  $('#swrNote').innerHTML = (sa <= 1.5 ? callout('ok', T(L(`<b>Good match.</b> You lose ${lost}.`, `<b>Хорошее согласование.</b> Потери ${lost}.`, `<b>Добре узгодження.</b> Втрати ${lost}.`)))
    : sa <= 2 ? callout('ok', T(L(`<b>Fine for LoRa.</b> You lose ${lost}; fixing it gains little.`, `<b>Для LoRa нормально.</b> Потери ${lost}; исправлять почти нечего.`, `<b>Для LoRa нормально.</b> Втрати ${lost}; виправляти майже нічого.`)))
    : sa <= 3 ? callout('warn', T(L(`<b>Worth fixing.</b> You lose ${lost}. The antenna is probably cut for another frequency or detuned by metal nearby.`, `<b>Стоит исправить.</b> Потери ${lost}. Скорее всего, антенна рассчитана на другую частоту или её расстраивает металл рядом.`, `<b>Варто виправити.</b> Втрати ${lost}. Найімовірніше, антену розраховано на іншу частоту або її розстроює метал поруч.`)))
    : callout('bad', T(L(`<b>Poor match.</b> You lose ${lost}, and much of the power goes back into the radio. Check the connector (SMA or RP-SMA), the antenna's band and the cable.`, `<b>Плохое согласование.</b> Потери ${lost}, и значительная часть мощности возвращается в радио. Проверьте разъём (SMA или RP-SMA), диапазон антенны и кабель.`, `<b>Погане узгодження.</b> Втрати ${lost}, і значна частина потужності повертається в радіо. Перевірте роз’єм (SMA чи RP-SMA), діапазон антени й кабель.`))))
    + cableNote;
}

function renderWhip() {
  const heads = [L('If it is a…', 'Если это…', 'Якщо це…'), L('It resonates near', 'Резонанс около', 'Резонанс близько'), L('Band', 'Диапазон', 'Діапазон')];
  const kinds = [[0.25, L('quarter-wave whip', 'четвертьволновый штырь', 'чвертьхвильовий штир')], [0.5, L('half-wave whip', 'полуволновый штырь', 'півхвильовий штир')], [0.625, L('5/8-wave whip with a base coil', 'штырь 5/8 с катушкой у основания', 'штир 5/8 з котушкою біля основи')]];
  const wmm = `${fmt(wl, wl % 1 ? 1 : 0)} ${T(L('mm', 'мм', 'мм'))}`;
  $('#whipStale').innerHTML = BAD.has('wl') ? callout('bad', T(L(`<b>Not for what you typed.</b> The length is out of range, so the table is still for ${wmm}.`, `<b>Не для введённого значения.</b> Длина вне диапазона, поэтому таблица пока для ${wmm}.`, `<b>Не для введеного значення.</b> Довжина поза діапазоном, тому таблиця поки що для ${wmm}.`))) : '';
  const rows = kinds.map(([fr, name]) => {
    let k = 0.95; // k depends on λ, which is what we are after: a few rounds settle it
    for (let i = 0; i < 5; i++) k = kFor(wl / (fr * k), dia());
    const f = fr * C * 1000 * k / wl;
    // The ±7% windows overlap (433 and 470–510, 868 and 915), so take the band with the smallest offset
    let b = null, off = Infinity;
    for (const band of BANDS) {
      const o = (f < band[0] ? f / band[0] - 1 : f > band[1] ? f / band[1] - 1 : 0) * 100;
      if (Math.abs(o) < 7 && Math.abs(o) < Math.abs(off)) { b = band; off = o; }
    }
    off = b ? Math.round(off) : 0;
    return { html: `<tr${b ? ' class="pick"' : ''}><td data-label="${esc(T(heads[0]))}">${esc(T(name))}</td><td data-label="${esc(T(heads[1]))}" class="num">${fmt(f, f < 1000 ? 0 : 0)} ${MHZ()}</td><td data-label="${esc(T(heads[2]))}">${b ? `<b>${esc(T(b[2]))}</b>${off ? ` <span class="fine">(${off > 0 ? '+' : ''}${fmt(off, 0)}%)</span>` : ''}` : '—'}</td></tr>`, b };
  });
  $('#whipOut').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i === 1 ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${rows.map(r => r.html).join('')}</tbody>`;
}

function renderWaves() {
  const heads = [L('Region', 'Регион', 'Регіон'), L('Frequency', 'Частота', 'Частота'), 'λ', 'λ/4', 'λ/2', '5/8 λ'];
  const seen = new Map();
  for (const code of WAVE_REGIONS) {
    const f = +defaultFreq(code).toFixed(4);
    seen.set(f, [...(seen.get(f) || []), code]);
  }
  $('#waves').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(typeof h === 'string' ? h : T(h))}</th>`).join('')}</tr></thead><tbody>${[...seen].sort((a, b) => a[0] - b[0]).map(([f, codes]) => {
    const l = C / f * 1000;
    const cells = [codes.join(', '), `${fmt(f, 3)} ${MHZ()}`, mmT(l), mmT(l / 4), mmT(l / 2), mmT(l * 0.625)];
    return `<tr${Math.abs(f - S.f) < 0.0005 ? ' class="pick"' : ''}>${cells.map((c, i) => `<td data-label="${esc(typeof heads[i] === 'string' ? heads[i] : T(heads[i]))}"${i ? ' class="num"' : ''}>${i ? c : `<b>${esc(c)}</b>`}</td>`).join('')}</tr>`;
  }).join('')}</tbody>`;
}

function buildForm() {
  $('#f').value = S.f;
  $('#region').innerHTML = `<option value="">${esc(T(L('— my own frequency —', '— своя частота —', '— власна частота —')))}</option>` + regionsAll().map(r =>
    `<option value="${r.code}"${r.code === S.reg ? ' selected' : ''}>${r.code} — ${fmt(defaultFreq(r.code), 3)} ${MHZ()}${r.tag ? ` · ${esc(T(r.tag))}` : ''}</option>`).join('');
  $('#types').innerHTML = Object.entries(TYPES).map(([k, t]) => `<button type="button" class="opt" role="radio" data-t="${k}" aria-checked="${k === S.t}" tabindex="${k === S.t ? 0 : -1}"><b>${esc(T(t.name))}</b><small>${esc(T(t.note))}</small></button>`).join('');
  $('#d').value = S.d;
  $('#cable').innerHTML = Object.entries(CABLES).map(([k, [vf, name]]) => `<option value="${esc(k)}"${k === S.cab ? ' selected' : ''}>${esc(T(name))}${vf ? ` · VF ${fmt(vf, 2)}` : ''}</option>`).join('');
  $('#vf').value = S.vf; $('#seg').value = S.seg;
  $('#wl').value = wl;
  $('#swc').innerHTML = `<option value="">${esc(T(L('none: measured at the antenna', 'нет: измерено у антенны', 'немає: виміряно біля антени')))}</option>` + COAX.map(c => `<option value="${esc(c.name)}"${c.name === swc ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  $('#swl').value = swl;
  ['f', 'vf', 'seg', 'wl', 'swl', 'sw', 'rl', 'rp'].forEach(id => mark(id, null));
  take('d'); // a diameter kept from before can be too thick for the frequency
}

function save() {
  const p = new URLSearchParams();
  p.set('f', S.f); if (S.reg) p.set('r', S.reg); p.set('t', S.t);
  if (dia() !== DEFAULTS.d) p.set('d', dia());
  if (S.t === 'coco') { p.set('c', S.cab); p.set('vf', S.vf); p.set('n', S.seg); }
  history.replaceState(null, '', '#' + p.toString());
}

$('#form').addEventListener('submit', e => e.preventDefault());
const takeD = () => { const v = take('d'); if (v != null) S.d = v; }; // its limit moves with the frequency
$('#form').addEventListener('input', e => {
  const id = e.target.id;
  oldK = null;
  if (!['f', 'd', 'vf', 'seg'].includes(id)) return;
  const v = take(id);
  if (v != null && id === 'f') { S.f = v; S.reg = ''; $('#region').value = ''; takeD(); }
  if (v != null && id === 'd') S.d = v;
  if (v != null && id === 'vf') { S.vf = v; S.cab = 'custom'; $('#cable').value = 'custom'; }
  if (v != null && id === 'seg') S.seg = Math.round(v);
  render();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  oldK = null;
  if (t.id === 'region' && t.value) { S.reg = t.value; S.f = +defaultFreq(t.value).toFixed(3); $('#f').value = S.f; mark('f', null); takeD(); render(); }
  if (t.id === 'cable') { S.cab = t.value; if (CABLES[t.value][0]) { S.vf = CABLES[t.value][0]; $('#vf').value = S.vf; mark('vf', null); } render(); }
});
$('#types').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  S.t = b.dataset.t;
  $$('#types .opt').forEach(o => { o.setAttribute('aria-checked', String(o === b)); o.tabIndex = o === b ? 0 : -1; });
  render();
});
$('#types').addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
  const opts = $$('#types .opt'), i = opts.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const n = opts[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length];
  n.focus(); n.click();
});
$('#reset').addEventListener('click', () => { Object.assign(S, DEFAULTS); oldK = null; buildForm(); render(); });
['sw', 'rl', 'rp'].forEach(id => $('#' + id).addEventListener('input', () => swrFrom(id)));
$('#swc').addEventListener('change', e => { swc = e.target.value; renderSwr(); });
$('#swl').addEventListener('input', () => { const v = take('swl'); if (v != null) swl = v; renderSwr(); });
$('#wl').addEventListener('input', () => { const v = take('wl'); if (v != null) wl = v; renderWhip(); });
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

RH.applyDict(D);
buildForm();
render();

}
