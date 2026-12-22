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

// Built-in terrain cells and open-sea cells (0 m). Written by scripts/terrain_build.py; do not edit.
const BUILTIN_CELLS = new Set(["N44E033","N44E034","N44E035","N45E028","N45E029","N45E030","N45E032","N45E033","N45E034","N45E035","N45E036","N46E028","N46E029","N46E030","N46E031","N46E032","N46E033","N46E034","N46E035","N46E036","N46E037","N46E038","N47E022","N47E023","N47E024","N47E025","N47E026","N47E028","N47E029","N47E030","N47E031","N47E032","N47E033","N47E034","N47E035","N47E036","N47E037","N47E038","N47E039","N48E022","N48E023","N48E024","N48E025","N48E026","N48E027","N48E028","N48E029","N48E030","N48E031","N48E032","N48E033","N48E034","N48E035","N48E036","N48E037","N48E038","N48E039","N48E040","N49E022","N49E023","N49E024","N49E025","N49E026","N49E027","N49E028","N49E029","N49E030","N49E031","N49E032","N49E033","N49E034","N49E035","N49E036","N49E037","N49E038","N49E039","N49E040","N50E022","N50E023","N50E024","N50E025","N50E026","N50E027","N50E028","N50E029","N50E030","N50E031","N50E032","N50E033","N50E034","N50E035","N50E036","N50E037","N50E038","N51E023","N51E024","N51E025","N51E026","N51E027","N51E028","N51E029","N51E030","N51E031","N51E032","N51E033","N51E034","N51E035","N52E024","N52E025","N52E026","N52E030","N52E031","N52E032","N52E033","N52E034"]);
const SEA_CELLS = new Set(["N44E030","N44E031","N44E032","N44E036","N45E031"]);

// Path profile page
// zlib inflate (RFC 1950 / 1951) for the terrain files: small, synchronous, no third-party code.
const inflate = (() => {
  const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  const fail = m => { throw new Error('inflate: ' + m); };

  // Canonical Huffman code: how many codes of each length, and the symbols in code order.
  function table(lengths) {
    const count = new Uint16Array(16), sym = new Uint16Array(lengths.length), offs = new Uint16Array(16);
    for (const l of lengths) count[l]++;
    count[0] = 0;
    for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
    lengths.forEach((l, i) => { if (l) sym[offs[l]++] = i; });
    return { count, sym };
  }
  const fixedLen = new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288);
  const FIXED_L = table(fixedLen), FIXED_D = table(new Uint8Array(30).fill(5));

  return function inflate(src) {
    if (src.length < 2 || (src[0] & 15) !== 8 || ((src[0] << 8) | src[1]) % 31) fail('not a zlib stream');
    if (src[1] & 32) fail('preset dictionaries are not supported');
    let pos = 2, bb = 0, bc = 0, out = new Uint8Array(Math.max(1024, src.length * 4)), op = 0;
    const bits = n => {
      while (bc < n) {
        if (pos >= src.length) fail('unexpected end of data');
        bb |= src[pos++] << bc;
        bc += 8;
      }
      const v = bb & ((1 << n) - 1);
      bb >>>= n;
      bc -= n;
      return v;
    };
    const room = n => {
      if (op + n <= out.length) return;
      const bigger = new Uint8Array(Math.max(out.length * 2, op + n));
      bigger.set(out.subarray(0, op));
      out = bigger;
    };
    const decode = t => {
      let code = 0, first = 0, index = 0;
      for (let len = 1; len < 16; len++) {
        code |= bits(1);
        const c = t.count[len];
        if (code - c < first) return t.sym[index + code - first];
        index += c;
        first = (first + c) << 1;
        code <<= 1;
      }
      return fail('bad Huffman code');
    };
    let last = 0;
    while (!last) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        bb = 0; bc = 0;
        if (pos + 4 > src.length) fail('unexpected end of data');
        const len = src[pos] | (src[pos + 1] << 8), nlen = src[pos + 2] | (src[pos + 3] << 8);
        pos += 4;
        if (len !== (~nlen & 0xffff)) fail('bad stored block length');
        if (pos + len > src.length) fail('unexpected end of data');
        room(len);
        out.set(src.subarray(pos, pos + len), op);
        op += len; pos += len;
        continue;
      }
      let lt, dt;
      if (type === 1) { lt = FIXED_L; dt = FIXED_D; }
      else if (type === 2) {
        const nlen = bits(5) + 257, ndist = bits(5) + 1, ncode = bits(4) + 4;
        const cl = new Uint8Array(19);
        for (let i = 0; i < ncode; i++) cl[ORDER[i]] = bits(3);
        const ct = table(cl), lens = new Uint8Array(nlen + ndist);
        for (let i = 0; i < nlen + ndist;) {
          const s = decode(ct);
          if (s < 16) { lens[i++] = s; continue; }
          let rep = 0, val = 0;
          if (s === 16) { if (!i) fail('repeat with no previous length'); val = lens[i - 1]; rep = 3 + bits(2); }
          else if (s === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          if (i + rep > nlen + ndist) fail('too many code lengths');
          lens.fill(val, i, i + rep);
          i += rep;
        }
        lt = table(lens.subarray(0, nlen));
        dt = table(lens.subarray(nlen));
      } else fail('invalid block type');
      for (;;) {
        let s = decode(lt);
        if (s < 256) { room(1); out[op++] = s; continue; }
        if (s === 256) break;
        s -= 257;
        if (s >= 29) fail('bad length code');
        const len = LBASE[s] + bits(LEXT[s]);
        const ds = decode(dt);
        if (ds >= 30) fail('bad distance code');
        const dist = DBASE[ds] + bits(DEXT[ds]);
        if (dist > op) fail('distance too far back');
        room(len);
        for (let k = 0; k < len; k++, op++) out[op] = out[op - dist];
      }
    }
    // Adler-32 of the output, stored big-endian right after the last block: catches damaged downloads.
    if (pos + 4 > src.length) fail('checksum missing (the data is cut short)');
    const want = ((src[pos] << 24) | (src[pos + 1] << 16) | (src[pos + 2] << 8) | src[pos + 3]) >>> 0;
    let a = 1, b = 0;
    for (let i = 0; i < op;) {
      const end = Math.min(op, i + 5552);
      for (; i < end; i++) { a += out[i]; b += a; }
      a %= 65521; b %= 65521;
    }
    if ((((b << 16) | a) >>> 0) !== want) fail('checksum mismatch (the data is damaged)');
    return out.slice(0, op);
  };
})();

// Coordinates as people paste them, Maidenhead locators, and great-circle maths on a sphere (R = 6371 km).
const EARTH_KM = 6371;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const inRange = p => p && isFinite(p.lat) && isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 ? p : null;

function fromLocator(loc) {
  const s = String(loc).trim().toUpperCase();
  if (!/^[A-R]{2}\d{2}(?:[A-X]{2}(?:\d{2})?)?$/.test(s)) return null;
  const c = i => s.charCodeAt(i) - 65, d = i => +s[i];
  let lon = c(0) * 20 - 180 + d(2) * 2, lat = c(1) * 10 - 90 + d(3);
  let w = 2, h = 1;
  if (s.length >= 6) { lon += c(4) * 5 / 60; lat += c(5) * 2.5 / 60; w = 5 / 60; h = 2.5 / 60; }
  if (s.length === 8) { lon += d(6) * 0.5 / 60; lat += d(7) * 0.25 / 60; w = 0.5 / 60; h = 0.25 / 60; }
  return { lat: lat + h / 2, lon: lon + w / 2 };
}

function toLocator(lat, lon, chars = 6) {
  let x = Math.min(Math.max(lon + 180, 0), 359.999999), y = Math.min(Math.max(lat + 90, 0), 179.999999);
  const A = n => String.fromCharCode(65 + n);
  let s = A(Math.floor(x / 20)) + A(Math.floor(y / 10));
  x %= 20; y %= 10;
  s += Math.floor(x / 2) + '' + Math.floor(y);
  x %= 2; y %= 1;
  if (chars >= 6) { s += (A(Math.floor(x * 12)) + A(Math.floor(y * 24))).toLowerCase(); x %= 1 / 12; y %= 1 / 24; }
  if (chars >= 8) s += Math.floor(x * 120) + '' + Math.floor(y * 240);
  return s;
}

// Coordinates with hemisphere letters or degree, minute and second marks.
function parseDms(s) {
  const toks = s.match(/[NSEW]|-|\d+(?:\.\d+)?|[°º'′’"″”]/g) || [];
  const before = toks.length > 0 && /[NSEW]/.test(toks[0]);
  const coords = [];
  let cur = { parts: [], marks: [], hemi: null, neg: false };
  const push = () => { if (cur.parts.length || cur.hemi) coords.push(cur); cur = { parts: [], marks: [], hemi: null, neg: false }; };
  for (const t of toks) {
    if (/[NSEW]/.test(t)) {
      if (before) { if (cur.parts.length) push(); cur.hemi = t; }
      else { cur.hemi = t; push(); }
    } else if (t === '-') {
      if (cur.parts.length) push();
      cur.neg = true;
    } else if (/\d/.test(t)) {
      const n = cur.parts.length, lastMark = cur.marks[n - 1];
      // A fraction ends a coordinate: 50.383' are the last minutes, 49.8397° the whole degrees.
      const continues = n && Number.isInteger(cur.parts[n - 1]) && (n === 1 ? lastMark === '°' : n === 2 ? lastMark === "'" || (lastMark === null && cur.marks[0] === '°') : false);
      if (n && !continues) push();
      cur.parts.push(+t);
      cur.marks.push(null);
    } else if (cur.parts.length) {
      const mark = /[°º]/.test(t) ? '°' : /['′’]/.test(t) ? "'" : '"';
      // A degree mark always opens a coordinate: in 49°50' 24°1' the 24 is not seconds.
      if (mark === '°' && cur.parts.length > 1) {
        const last = cur.parts.pop();
        cur.marks.pop();
        push();
        cur.parts.push(last);
        cur.marks.push(null);
      }
      cur.marks[cur.parts.length - 1] = mark;
    }
  }
  push();
  if (coords.length !== 2) return null;
  const val = c => {
    const [d, m = 0, sec = 0] = c.parts;
    if (c.parts.length === 0 || c.parts.length > 3 || m >= 60 || sec >= 60) return NaN;
    return (c.neg || c.hemi === 'S' || c.hemi === 'W' ? -1 : 1) * (d + m / 60 + sec / 3600);
  };
  const ns = c => c.hemi === 'N' || c.hemi === 'S', ew = c => c.hemi === 'E' || c.hemi === 'W';
  let [la, lo] = coords;
  if (ew(la) || ns(lo)) [la, lo] = [lo, la];
  if ((la.hemi && !ns(la)) || (lo.hemi && !ew(lo))) return null;
  return inRange({ lat: val(la), lon: val(lo) });
}

// Short map links (Google, Yandex) hide the coordinates behind a redirect this page will not follow.
const shortMapLink = s => /goo\.gl\/|maps\.app\b|yandex\.[a-z]+\/maps\/-\/|\bya\.cc\//i.test(String(s || ''));
// A Google directions link: its route points sit in the path or in a data blob, and its @ is only the map view.
const directionsLink = s => /\/maps\/dir\//i.test(String(s || ''));

function parseCoord(text) {
  let s = String(text || '').trim();
  if (!s) return null;
  try { s = decodeURIComponent(s); } catch (e) { /* keep as typed */ }
  s = s.replace(/\u2212/g, '-');
  const num = '(-?\\d+(?:\\.\\d+)?)';
  const geo = new RegExp('^geo:\\s*' + num + '\\s*,\\s*' + num, 'i').exec(s);
  if (geo) return inRange({ lat: +geo[1], lon: +geo[2] });
  if (/https?:|maps|yandex|google|goo\.gl/i.test(s)) {
    s = s.replace(/\+/g, ' ');   // in a query '+' is a space: q=49.8397,+24.0297
    let m = new RegExp('!3d' + num + '!4d' + num).exec(s);
    if (m) return inRange({ lat: +m[1], lon: +m[2] });
    if (/yandex/i.test(s)) {
      for (const key of ['pt', 'whatshere\\[point\\]', 'll']) {
        m = new RegExp('[?&]' + key + '=' + num + ',' + num).exec(s);
        if (m) return inRange({ lat: +m[2], lon: +m[1] });
      }
      return null;
    }
    m = new RegExp('[?&](?:q|query|ll|center|daddr|destination)=\\s*(?:loc:)?' + num + ',\\s*' + num).exec(s) || (directionsLink(s) ? null : new RegExp('@' + num + ',' + num).exec(s));
    return m ? inRange({ lat: +m[1], lon: +m[2] }) : null;
  }
  const loc = fromLocator(s);
  if (loc) return loc;
  // Labels people paste with the numbers: "Широта: 49.8397, Долгота: 24.0297", "lat 49.8397 lon 24.0297".
  s = s.replace(/(^|[\s,;])(latitude|longitude|lat|lon|lng|long|широта|долгота|довгота)\.?\s*[:=]?/gi, '$1 ');
  // Hemisphere words in Russian and Ukrainian, and single Cyrillic letters, become N S E W.
  s = s.replace(/пн\.?\s*ш\.?/gi, 'N').replace(/пд\.?\s*ш\.?/gi, 'S').replace(/сх\.?\s*д\.?/gi, 'E').replace(/зх\.?\s*д\.?/gi, 'W')
    .replace(/с\.?\s*ш\.?/gi, 'N').replace(/ю\.?\s*ш\.?/gi, 'S').replace(/в\.?\s*д\.?/gi, 'E').replace(/з\.?\s*д\.?/gi, 'W')
    .replace(/(^|[\s\d°'′"″])([СсЮюВвЗз])(?=$|[\s,;])/g, (_, a, b) => a + ({ с: 'N', ю: 'S', в: 'E', з: 'W' })[b.toLowerCase()]);
  const up = s.toUpperCase();
  if (/[A-ZА-ЯЁІЇЄҐ]/i.test(up.replace(/[NSEW]/g, ''))) return null;
  const hasMarks = /[NSEW°º'′’"″”]/.test(up);
  if (hasMarks) return parseDms(up.replace(/(\d),(\d)/g, '$1.$2'));
  let parts;
  if (s.includes(';')) parts = s.split(';').map(p => p.trim().replace(/^(-?\d+),(\d+)$/, '$1.$2'));
  else if (!s.includes('.') && (s.match(/,/g) || []).length === 1 && !/\s/.test(s)) parts = s.split(',');
  else parts = (s.includes('.') ? s : s.replace(/(\d),(\d)/g, '$1.$2')).split(/[\s,]+/);
  parts = parts.map(p => p.trim()).filter(Boolean);
  if (parts.length !== 2 || !parts.every(p => /^-?\d+(?:\.\d+)?$/.test(p))) return null;
  return inRange({ lat: +parts[0], lon: +parts[1] });
}

function gcDistance(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function bearing(a, b) {
  const p1 = rad(a.lat), p2 = rad(b.lat), dl = rad(b.lon - a.lon);
  const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

// The point a fraction f of the way along the great circle from a to b.
function gcPoint(a, b, f) {
  if (f <= 0) return { lat: a.lat, lon: a.lon };
  if (f >= 1) return { lat: b.lat, lon: b.lon };  // exact ends: rounding must not move a point across a cell edge
  const w = gcDistance(a, b) / EARTH_KM;
  if (w < 1e-12) return { lat: a.lat, lon: a.lon };
  const v = p => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const A = v(a), B = v(b), ka = Math.sin((1 - f) * w) / Math.sin(w), kb = Math.sin(f * w) / Math.sin(w);
  const [x, y, z] = A.map((c, i) => ka * c + kb * B[i]);
  return { lat: deg(Math.atan2(z, Math.hypot(x, y))), lon: deg(Math.atan2(y, x)) };
}

// Terrain cells: the hub's .bin files, Copernicus GeoTIFF tiles and SRTM .hgt files, all read into one
// Grid shape. A Grid covers one 1° cell; sample (r, c) sits at lat = north − r·dlat, lon = west + c·dlon.
const { T } = RH;

const pad = (n, w) => String(n).padStart(w, '0');
function cellName(lat, lon) {
  const la = Math.floor(lat), lo = Math.floor(lon);
  return (la >= 0 ? 'N' : 'S') + pad(Math.abs(la), 2) + (lo >= 0 ? 'E' : 'W') + pad(Math.abs(lo), 3);
}
// A user-facing reading error: message in the current language, text as an EN/RU pair for later language switches.
const fileError = (en, ru, uk) => Object.assign(new Error(T(L(en, ru, uk))), { text: L(en, ru, uk) });

// The text for any reading error: ours carry an EN/RU pair; anything else (a damaged stream, a browser limit) gets a plain one.
const fileErrorText = e => e && e.text ? e.text
  : L('This file could not be read: it may be damaged or cut short. Download it again.', 'Этот файл не удалось прочитать: возможно, он повреждён или обрезан. Скачайте его заново.', 'Цей файл не вдалося прочитати: можливо, він пошкоджений або обрізаний. Завантажте його знову.');

// Heights no terrain on Earth has (below the Dead Sea shore, above Everest) mean a damaged file. Holes (nodata, NaN) pass.
function checkHeights(h, nodata) {
  for (let i = 0; i < h.length; i++) {
    const v = h[i];
    if (v === nodata || v !== v) continue;
    if (v < -500 || v > 9000) throw fileError('The file is damaged: some heights are impossible. Download it again.', 'Файл повреждён: часть высот невозможна. Скачайте его заново.', 'Файл пошкоджений: частина висот неможлива. Завантажте його знову.');
  }
}

// h: Int16Array or Float32Array, row-major from the north; nodata: a value that marks a hole, or null.
// height(lat, lon, beyond): Copernicus tiles and the .bin cells have no south row or east column (the neighbour holds
// them), so past the last row or column beyond(lat, lon, south, east) gives the neighbour's sample there; without
// it, or when it gives null, the edge sample is held.
function makeGrid({ north, west, dlat, dlon, cols, rows, h, nodata = null }) {
  const cell = cellName(north - (rows - 1) * dlat + dlat / 2, west + dlon / 2);
  const south = Math.floor(north - (rows - 1) * dlat + dlat / 2), w0 = Math.floor(west + dlon / 2);
  function height(lat, lon, beyond) {
    if (!(lat >= south && lat <= south + 1 && lon >= w0 && lon <= w0 + 1)) return null;
    const fr = Math.min(Math.max((north - lat) / dlat, 0), rows), fc = Math.min(Math.max((lon - west) / dlon, 0), cols);
    const r0 = Math.min(Math.floor(fr), rows - 1), c0 = Math.min(Math.floor(fc), cols - 1), r1 = r0 + 1, c1 = c0 + 1;
    const wr = Math.min(fr - r0, 1), wc = Math.min(fc - c0, 1);
    let v = 0;
    for (const [r, c, w] of [[r0, c0, (1 - wr) * (1 - wc)], [r0, c1, (1 - wr) * wc], [r1, c0, wr * (1 - wc)], [r1, c1, wr * wc]]) {
      if (w <= 0) continue;
      const out = r > rows - 1 || c > cols - 1;
      let x = out && beyond ? beyond(north - r * dlat, west + c * dlon, r > rows - 1, c > cols - 1) : null;
      if (x === null || x === undefined) {
        x = h[Math.min(r, rows - 1) * cols + Math.min(c, cols - 1)];
        if (nodata !== null && x === nodata) return null;
      }
      v += w * x;
    }
    return v;
  }
  return { cell, south, west: w0, cols, rows, h, height };
}

function readTerrainBin(bytes) {
  if (bytes.length < 16 || String.fromCharCode(...bytes.subarray(0, 4)) !== 'RHT1') throw fileError('Not a terrain file.', 'Это не файл рельефа.', 'Це не файл рельєфу.');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const south = dv.getInt16(4, true), west = dv.getInt16(6, true), cols = dv.getUint16(8, true), rows = dv.getUint16(10, true);
  const raw = inflate(bytes.subarray(16));
  if (raw.length !== 2 * cols * rows) throw fileError('The terrain file is damaged.', 'Файл рельефа повреждён.', 'Файл рельєфу пошкоджений.');
  const rd = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), h = new Int16Array(cols * rows);
  for (let r = 0, i = 0; r < rows; r++) {
    let prev = 0;
    for (let c = 0; c < cols; c++, i++) { prev = ((prev + rd.getInt16(2 * i, true)) << 16) >> 16; h[i] = prev; }
  }
  return makeGrid({ north: south + 1, west, dlat: 1 / rows, dlon: 1 / cols, cols, rows, h });
}

const TIFF_TYPES = { 1: [1, 'getUint8'], 2: [1, 'getUint8'], 3: [2, 'getUint16'], 4: [4, 'getUint32'], 8: [2, 'getInt16'], 9: [4, 'getInt32'], 11: [4, 'getFloat32'], 12: [8, 'getFloat64'] };
function readGeoTiff(bytes) {
  const bad = (en, ru, uk) => fileError('Not a supported GeoTIFF: ' + en, 'Этот GeoTIFF не подходит: ' + ru, 'Цей GeoTIFF не підходить: ' + uk);
  if (bytes.length < 8) throw bad('the file is too short.', 'файл слишком короткий.', 'файл занадто короткий.');
  const le = bytes[0] === 0x49 && bytes[1] === 0x49;
  if (!le && !(bytes[0] === 0x4d && bytes[1] === 0x4d)) throw bad('not a TIFF file.', 'это не TIFF.', 'це не TIFF.');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint16(2, le) !== 42) throw bad('BigTIFF is not supported.', 'BigTIFF не поддерживается.', 'BigTIFF не підтримується.');
  const truncated = () => bad('the file is cut short (download it again).', 'файл обрезан (скачайте его заново).', 'файл обрізаний (завантажте його знову).');
  const ifd = dv.getUint32(4, le);
  if (ifd + 2 > bytes.length) throw truncated();
  const n = dv.getUint16(ifd, le);
  if (ifd + 2 + 12 * n > bytes.length) throw truncated();
  const tags = {};
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + 12 * i, tag = dv.getUint16(e, le), type = dv.getUint16(e + 2, le), count = dv.getUint32(e + 4, le);
    if (!TIFF_TYPES[type]) continue;
    const [size, get] = TIFF_TYPES[type];
    let at = e + 8;
    if (size * count > 4) at = dv.getUint32(e + 8, le);
    if (at + size * count > bytes.length) throw truncated();
    const vals = [];
    for (let k = 0; k < count; k++) vals.push(size === 1 ? dv[get](at + k) : dv[get](at + k * size, le));
    tags[tag] = type === 2 ? String.fromCharCode(...vals).replace(/\0+$/, '') : vals;
  }
  const one = (tag, dflt) => tags[tag] ? tags[tag][0] : dflt;
  if (!tags[322]) throw bad('only tiled files (such as Copernicus tiles) are supported.', 'поддерживаются только тайловые файлы (как у Copernicus).', 'підтримуються лише тайлові файли (як у Copernicus).');
  const cols = one(256), rows = one(257), bitsPer = one(258), comp = one(259, 1), pred = one(317, 1), fmt = one(339, 1);
  const tw = one(322), th = one(323), offs = tags[324], counts = tags[325];
  if (one(277, 1) !== 1) throw bad('more than one band.', 'больше одного канала.', 'більше одного каналу.');
  const float = fmt === 3 && bitsPer === 32, int16 = fmt === 2 && bitsPer === 16;
  if (!float && !int16) throw bad('heights must be float32 or int16.', 'высоты должны быть float32 или int16.', 'висоти мають бути float32 або int16.');
  if (![1, 8, 32946].includes(comp)) throw bad('unsupported compression.', 'неподдерживаемое сжатие.', 'непідтримуване стиснення.');
  if (![1, 2, 3].includes(pred) || (pred === 3 && !float) || (pred === 2 && !int16)) throw bad('unsupported predictor.', 'неподдерживаемый предиктор.', 'непідтримуваний предиктор.');
  const scale = tags[33550], tie = tags[33922];
  if (!scale || !tie || tie.length < 6) throw bad('no georeferencing.', 'нет географической привязки.', 'немає географічної прив’язки.');
  const across = Math.ceil(cols / tw), down = Math.ceil(rows / th);
  if (!offs || !counts || offs.length < across * down || counts.length < across * down) throw truncated();
  const keys = tags[34735] || [];
  let rasterType = 1;
  for (let k = 4; k + 3 < keys.length; k += 4) if (keys[k] === 1025 && keys[k + 1] === 0) rasterType = keys[k + 3];
  const dlon = scale[0], dlat = scale[1];
  let west = tie[3] - tie[0] * dlon, north = tie[4] + tie[1] * dlat;
  if (rasterType !== 2) { west += dlon / 2; north -= dlat / 2; }  // PixelIsArea: samples sit at pixel centres
  const size = float ? 4 : 2, rowBytes = tw * size, h = float ? new Float32Array(cols * rows) : new Int16Array(cols * rows);
  const four = new DataView(new ArrayBuffer(4));
  for (let t = 0; t < across * down; t++) {
    if (offs[t] + counts[t] > bytes.length) throw truncated();
    let raw = bytes.subarray(offs[t], offs[t] + counts[t]);
    if (comp !== 1) raw = inflate(raw);
    if (raw.length < rowBytes * th) throw truncated();
    const ty = Math.floor(t / across), tx = t % across;
    for (let y = 0; y < th; y++) {
      const r = ty * th + y;
      if (r >= rows) break;
      const row = raw.slice(y * rowBytes, (y + 1) * rowBytes), rv = new DataView(row.buffer);
      if (pred === 3) for (let j = 1; j < row.length; j++) row[j] = (row[j] + row[j - 1]) & 255;
      let prev = 0;
      for (let x = 0; x < tw; x++) {
        const c = tx * tw + x;
        if (c >= cols) break;
        let v;
        if (pred === 3) { for (let k = 0; k < 4; k++) four.setUint8(k, row[k * tw + x]); v = four.getFloat32(0, false); }
        else if (float) v = rv.getFloat32(x * 4, le);
        else { v = rv.getInt16(x * 2, le); if (pred === 2) { v = ((prev + v) << 16) >> 16; prev = v; } }
        h[r * cols + c] = v;
      }
    }
  }
  const nd = tags[42113] ? parseFloat(tags[42113]) : null, nodata = Number.isFinite(nd) ? (float ? Math.fround(nd) : nd) : null;
  checkHeights(h, nodata);
  return makeGrid({ north, west, dlat, dlon, cols, rows, h, nodata });
}

function readHgt(bytes, fileName) {
  const m = /([NS])(\d{2})([EW])(\d{3})[^/\\]*$/i.exec(fileName || '');
  const n = bytes.length === 1201 * 1201 * 2 ? 1201 : bytes.length === 3601 * 3601 * 2 ? 3601 : 0;
  if (!m || !n) throw fileError('Not an SRTM .hgt file: the name must say the cell (like N49E024.hgt) and the size must be 1201 or 3601 samples square.',
    'Это не файл SRTM .hgt: в имени должна быть клетка (например N49E024.hgt), а размер — 1201 или 3601 точка по стороне.',
    'Це не файл SRTM .hgt: у назві має бути клітинка (наприклад N49E024.hgt), а розмір — 1201 або 3601 точка по кожній стороні.');
  const south = (m[1].toUpperCase() === 'N' ? 1 : -1) * +m[2], west = (m[3].toUpperCase() === 'E' ? 1 : -1) * +m[4];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), h = new Int16Array(n * n);
  for (let i = 0; i < n * n; i++) h[i] = dv.getInt16(2 * i, false);
  checkHeights(h, -32768);
  return makeGrid({ north: south + 1, west, dlat: 1 / (n - 1), dlon: 1 / (n - 1), cols: n, rows: n, h, nodata: -32768 });
}

function readTerrainFile(fileName, bytes) {
  const head = String.fromCharCode(...bytes.subarray(0, 4));
  if (head === 'RHT1') return readTerrainBin(bytes);
  if (head === 'II*\0' || head === 'MM\0*') return readGeoTiff(bytes);
  if (/\.hgt$/i.test(fileName)) return readHgt(bytes, fileName);
  throw fileError('Unsupported file. Use a Copernicus .tif tile or an SRTM .hgt file.',
    'Этот файл не подходит. Нужен тайл Copernicus .tif или файл SRTM .hgt.',
    'Цей файл не підходить. Потрібен тайл Copernicus .tif або файл SRTM .hgt.');
}

// All the cells a profile can read: loaded grids, plus open-sea cells that count as 0 m (built-in ones,
// and cells the user marks as open sea when Copernicus has no tile for them).
function makeTerrainSet(seaCells) {
  const grids = new Map(), userSea = new Set();
  const sea = cell => seaCells.has(cell) || userSea.has(cell);
  return {
    add(grid) { grids.set(grid.cell, grid); },
    addSea(cell) { userSea.add(cell); },
    has: cell => grids.has(cell) || sea(cell),
    height(lat, lon) {
      const c = cellName(lat, lon), g = grids.get(c);
      if (!g) return sea(c) ? 0 : null;
      // Past the last row or column: the first row or column of the cell to the south, east or south-east.
      return g.height(lat, lon, (la, lo, s, e) => {
        const n = cellName(g.south + (s ? -0.5 : 0.5), g.west + (e ? 1.5 : 0.5)), g2 = grids.get(n);
        if (!g2) return sea(n) ? 0 : null;
        return g2.height(Math.min(Math.max(la, g2.south), g2.south + 1), Math.min(Math.max(lo, g2.west), g2.west + 1));
      });
    },
  };
}

// The path between two antennas over the terrain: Fresnel clearance, the diffraction loss of ITU-R P.526-16
// § 4.5 and the antenna raise that clears 60 % of the first Fresnel zone.
const EARTH_M = EARTH_KM * 1000;

// J(v), P.526 eq. (31); zero for v at or below −0.78.
const knifeEdge = v => v > -0.78 ? 6.9 + 20 * Math.log10(Math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1) : 0;

// P.526 § 4.5.1, Bullington. d: km from A, h: m above sea level, first and last under the antennas; hts, hrs: antenna
// heights above sea level (m); lambda m; ae: effective Earth radius (km).
function bullington(d, h, hts, hrs, lambda, ae) {
  const n = d.length - 1, D = d[n], up = i => h[i] + 500 * d[i] * (D - d[i]) / ae;
  let stim = -Infinity, srim = -Infinity, vmax = -Infinity;
  for (let i = 1; i < n; i++) {
    stim = Math.max(stim, (up(i) - hts) / d[i]);
    srim = Math.max(srim, (up(i) - hrs) / (D - d[i]));
    vmax = Math.max(vmax, (up(i) - (hts * (D - d[i]) + hrs * d[i]) / D) * Math.sqrt(0.002 * D / (lambda * d[i] * (D - d[i]))));
  }
  let luc = knifeEdge(vmax);
  if (stim >= (hrs - hts) / D && stim + srim > 0) {  // trans-horizon: the knife edge sits at the Bullington point
    const db = (hrs - hts + srim * D) / (stim + srim);
    luc = knifeEdge((hts + stim * db - (hts * (D - db) + hrs * db) / D) * Math.sqrt(0.002 * D / (lambda * db * (D - db))));
  }
  return luc + (1 - Math.exp(-luc / 6)) * (10 + 0.02 * D);
}

// P.526 § 3.1.1: first-term loss over a smooth sphere (d km, h m, f MHz, ae km), vertical polarisation, average land.
function sphereFirstTerm(d, h1, h2, f, ae) {
  const eps = 22, sigma = 0.003, s = (18000 * sigma / f) ** 2;
  const K = 0.36 * (ae * f) ** (-1 / 3) * ((eps - 1) ** 2 + s) ** (-1 / 4) * Math.sqrt(eps ** 2 + s);
  const beta = (1 + 1.6 * K ** 2 + 0.67 * K ** 4) / (1 + 4.5 * K ** 2 + 1.53 * K ** 4);
  const X = 2.188 * beta * f ** (1 / 3) * ae ** (-2 / 3) * d;
  const FX = X >= 1.6 ? 11 + 10 * Math.log10(X) - 17.6 * X : -20 * Math.log10(X) - 5.6488 * X ** 1.425;
  const G = h => {
    const B = beta * 9.575e-3 * beta * f ** (2 / 3) * ae ** (-1 / 3) * h;
    return Math.max(B > 2 ? 17.6 * Math.sqrt(B - 1.1) - 5 * Math.log10(B - 1.1) - 8 : 20 * Math.log10(B + 0.1 * B ** 3), 2 + 20 * Math.log10(K));
  };
  return -(FX + G(h1) + G(h2));
}

// P.526 § 3.2: spherical-Earth diffraction loss for any distance (d km, antenna heights h1, h2 m above the sphere).
function sphereLoss(d, h1, h2, f, ae) {
  const dm = d * 1000, a = ae * 1000, lambda = 299.792458 / f;
  if (dm >= Math.sqrt(2 * a) * (Math.sqrt(h1) + Math.sqrt(h2))) return sphereFirstTerm(d, h1, h2, f, ae);
  const c = (h1 - h2) / (h1 + h2), mm = dm ** 2 / (4 * a * (h1 + h2));
  const b = 2 * Math.sqrt((mm + 1) / (3 * mm)) * Math.cos(Math.PI / 3 + Math.acos(Math.min(1, Math.max(-1, 1.5 * c * Math.sqrt(3 * mm / (mm + 1) ** 3)))) / 3);
  const d1 = dm / 2 * (1 + b), d2 = dm - d1;
  const hc = ((h1 - d1 ** 2 / (2 * a)) * d2 + (h2 - d2 ** 2 / (2 * a)) * d1) / dm;
  const hreq = 0.552 * Math.sqrt(d1 * d2 * lambda / dm);
  if (hc > hreq) return 0;
  const Ah = sphereFirstTerm(d, h1, h2, f, 0.5 * (dm / (Math.sqrt(h1) + Math.sqrt(h2))) ** 2 / 1000);
  return Ah < 0 ? 0 : (1 - hc / hreq) * Ah;
}

// P.526 § 4.5.2, the complete method ("delta-Bullington"): Bullington over the real profile, minus Bullington over
// the smooth surface fitted to it, plus the spherical-Earth loss for the antenna heights above that surface.
function diffractionLoss(d, h, hts, hrs, f, ae) {
  const n = d.length - 1, D = d[n], lambda = 299.792458 / f;
  let v1 = 0, v2 = 0, hobs = -Infinity, aobt = -Infinity, aobr = -Infinity;
  for (let i = 1; i <= n; i++) {
    v1 += (d[i] - d[i - 1]) * (h[i] + h[i - 1]);
    v2 += (d[i] - d[i - 1]) * (h[i] * (2 * d[i] + d[i - 1]) + h[i - 1] * (d[i] + 2 * d[i - 1]));
  }
  for (let i = 1; i < n; i++) {
    const hobi = h[i] - (hts * (D - d[i]) + hrs * d[i]) / D;
    hobs = Math.max(hobs, hobi); aobt = Math.max(aobt, hobi / d[i]); aobr = Math.max(aobr, hobi / (D - d[i]));
  }
  let hst = (2 * v1 * D - v2) / D ** 2, hsr = (v2 - v1 * D) / D ** 2;
  if (hobs > 0) { hst -= hobs * aobt / (aobt + aobr); hsr -= hobs * aobr / (aobt + aobr); }
  const h1 = hts - Math.min(hst, h[0]), h2 = hrs - Math.min(hsr, h[n]);
  const lba = bullington(d, h, hts, hrs, lambda, ae), lbs = bullington(d, d.map(() => 0), h1, h2, lambda, ae);
  return lba + Math.max(sphereLoss(D, h1, h2, f, ae) - lbs, 0);
}

// Sample count along the profile: one every 45 m, at most 2000 intervals.
const profileSteps = D => Math.min(2000, Math.max(1, Math.ceil(D / 0.045)));
// The ground the verdict leaves out beside each antenna, km: about one step of the 90 m terrain model.
const NEAR_KM = 0.1;

// Every cell the path crosses, in path order: a sample every 45 m, plus the points profile() samples,
// which sit further apart on paths over 90 km and can land in a cell corner the 45 m walk steps over.
function cellsForPath(a, b) {
  const D = gcDistance(a, b), fine = Math.min(20000, Math.max(1, Math.ceil(D / 0.045))), n = profileSteps(D);
  const ts = [];
  for (let i = 0; i <= fine; i++) ts.push(i / fine);
  for (let i = 0; i <= n; i++) ts.push(i / n);
  ts.sort((x, y) => x - y);
  const cells = [];
  for (const t of ts) {
    const p = gcPoint(a, b, t), c = cellName(p.lat, p.lon);
    if (!cells.includes(c)) cells.push(c);
  }
  return cells;
}

// The cells to the south, east and south-east whose first row or column the profile's samples interpolate with: those
// within 1/600° of a cell's south or east edge, past its last row (1/1200°) or column (up to 1/800° in GLO-90 here).
// The page fetches the built-in ones; any other is not asked for, and the edge sample is then held.
function edgeCells(a, b) {
  const D = gcDistance(a, b), n = profileSteps(D), m = 1 / 600, out = [];
  for (let i = 0; i <= n; i++) {
    const p = gcPoint(a, b, i / n), s = Math.floor(p.lat), w = Math.floor(p.lon);
    const south = p.lat - s < m, east = w + 1 - p.lon < m;
    for (const [is, dlat, dlon] of [[south, -0.5, 0.5], [east, 0.5, 1.5], [south && east, -0.5, 1.5]]) {
      const c = cellName(s + dlat, w + dlon);
      if (is && !out.includes(c)) out.push(c);
    }
  }
  return out;
}

// p: { a, b, ha, hb (m above ground), ca, cb (trees or roofs at each end, m; optional), f (MHz), k };
// heightAt(lat, lon) -> metres of the surface model or null.
function profile(p, heightAt) {
  const D = gcDistance(p.a, p.b);
  if (!(D >= 0.1)) return { error: 'close' };
  const n = profileSteps(D), step = D / n;
  const pts = [], missing = [];
  for (let i = 0; i <= n; i++) {
    const pt = gcPoint(p.a, p.b, i / n), g = heightAt(pt.lat, pt.lon);
    if (g === null || g === undefined || !isFinite(g)) {
      const c = cellName(pt.lat, pt.lon);
      if (!missing.includes(c)) missing.push(c);
    }
    pts.push(g);
  }
  if (missing.length) return { missing };
  // The terrain is a surface model: at an end among trees or roofs the ground is their height below it.
  const ca = p.ca || 0, cb = p.cb || 0, surface = [pts[0], pts[n]];
  pts[0] -= ca; pts[n] -= cb;
  const Dm = D * 1000, fGHz = p.f / 1000;
  const HA = pts[0] + p.ha, HB = pts[n] + p.hb;
  const base = pts.map((g, i) => {
    const d = i * step, d1 = d, d2 = Math.max(D - d, 0);
    const bulge = (d1 * 1000) * (d2 * 1000) / (2 * p.k * EARTH_M);
    const r1 = 17.32 * Math.sqrt(d1 * d2 / (fGHz * D));
    return { d, g, bulge, r1 };
  });
  // The verdict leaves out the ground right beside each antenna, its own spot in the terrain model: the first 100 m
  // (a quarter of a path shorter than 400 m, so its middle still counts). The strip does not grow with the path, so a
  // bank next to a mast counts the same on a short path and a long one.
  // At an end with trees or roofs entered that ground counts, since the antenna stands below them and they block it,
  // but no higher than the surface at the antenna itself: a bank beside the mast counts no more than without trees.
  const edge = Math.min(NEAR_KM, D / 4), nearA = s => s.d < edge, nearB = s => s.d > D - edge;
  // The trees or roofs entered at an end are named when the worst point is that close, or the first sample beside it.
  const beside = Math.max(edge, 1.5 * step);
  for (const [i, s] of base.entries()) {
    if (i === 0 || i === n) continue;
    if (ca > 0 && nearA(s)) s.g = Math.min(s.g, surface[0]);
    if (cb > 0 && nearB(s)) s.g = Math.min(s.g, surface[1]);
  }
  const inside = (s, i) => i > 0 && i < n && (ca > 0 || !nearA(s)) && (cb > 0 || !nearB(s));
  const lineAt = (s, ha, hb) => ha + (hb - ha) * s.d / D;
  const minClr = (ha, hb) => base.reduce((m, s, i) => inside(s, i) ? Math.min(m, (lineAt(s, ha, hb) - s.g - s.bulge) / s.r1) : m, Infinity);
  // used: the sample counts in the verdict, the loss and the red marks of the drawing.
  const samples = base.map((s, i) => {
    const line = lineAt(s, HA, HB);
    return { ...s, line, clr: (line - s.g - s.bulge) / Math.max(s.r1, 0.01), used: inside(s, i) };
  });
  let worst = null, blocked = false;
  for (const s of samples) {
    if (!s.used) continue;
    if (s.line - s.g - s.bulge < 0) blocked = true;
    if (!worst || s.clr < worst.clr) worst = { d: s.d, clr: s.clr, over: s.g + s.bulge - s.line, near: ca > 0 && s.d < beside ? 'A' : cb > 0 && s.d > D - beside ? 'B' : '' };
  }
  // The ends where ground left out rises above the line of sight: the page says so rather than hide it.
  const hidden = ['A', 'B'].filter(e => samples.some((s, i) => i > 0 && i < n && !s.used && (e === 'A' ? nearA(s) : nearB(s)) && s.line - s.g - s.bulge < 0));
  const verdict = blocked ? 'blocked' : worst.clr < 0.6 ? 'partial' : 'clear';
  // The diffraction loss is taken over the same ground as the verdict: the two ends and the samples inside.
  const used = samples.filter((s, i) => i === 0 || i === n || s.used);
  const loss = diffractionLoss(used.map(s => s.d), used.map(s => s.g), HA, HB, p.f, p.k * EARTH_KM);
  // The extra height that clears 60 % of the zone, searched up to 200 m; clr(h) grows with h.
  const raise = clr => {
    if (clr(0) >= 0.6) return 0;
    if (clr(200) < 0.6) return null;
    let lo = 0, hi = 200;
    while (hi - lo > 0.05) { const mid = (lo + hi) / 2; if (clr(mid) >= 0.6) hi = mid; else lo = mid; }
    return Math.ceil(hi * 10) / 10;
  };
  const tilt = Dm / (2 * p.k * EARTH_M);
  // The other end sits (HB − HA) − Dm²/(2kR) above this end's horizontal plane, Dm away: the angle is the arctangent of that slope.
  const elev = [deg(Math.atan((HB - HA) / Dm - tilt)), deg(Math.atan((HA - HB) / Dm - tilt))];
  return {
    D, step, samples, verdict, loss, elev, HA, HB, edge, hidden,
    // At one end with the other unchanged, and the same at both ends: beside a low antenna only that end helps.
    raiseA: raise(h => minClr(HA + h, HB)), raiseB: raise(h => minClr(HA, HB + h)), raiseBoth: raise(h => minClr(HA + h, HB + h)),
    worst: { d: worst.d, clr: worst.clr, over: worst.over, near: worst.near },
    az: [bearing(p.a, p.b), bearing(p.b, p.a)],
    ground: [pts[0], pts[n]], surface,
    loc: [toLocator(p.a.lat, p.a.lon), toLocator(p.b.lat, p.b.lon)],
  };
}

// Page state and the address hash: the two points as typed, antenna heights, trees or roofs at each end, region,
// frequency and k.
const REGS = regionsAll().filter(r => r.b < 1000);
const DEFAULTS = {
  a: '48.1600, 24.5003',   // Hoverla summit
  b: '48.9226, 24.7108',   // Ivano-Frankivsk city hall
  ha: 10, hb: 10,
  ca: 0, cb: 0,   // trees or roofs at each end, m: the surface model is that much above the ground there
  r: DEFAULT_REGION,
  f: 0,
  k: '4/3',
};
const K_VALUES = { '4/3': 4 / 3, '1': 1, '2/3': 2 / 3 };
// Own keys only: a hash such as #k=constructor must not reach Object.prototype.
const isK = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(K_VALUES, k);
const kOf = S => isK(S.k) ? K_VALUES[S.k] : 4 / 3;
const inLim = (v, lo, hi) => v !== '' && v !== null && isFinite(+v) && +v >= lo && +v <= hi;

function readState(hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const S = { ...DEFAULTS };
  // A point in the hash is kept even when empty or unreadable, so a reload shows what was typed, not the example.
  for (const k of ['a', 'b']) if (q.has(k)) S[k] = q.get(k).slice(0, 200);
  for (const k of ['ha', 'hb']) if (inLim(q.get(k), 0.5, 500)) S[k] = +q.get(k);
  for (const k of ['ca', 'cb']) if (inLim(q.get(k), 0, 100)) S[k] = +q.get(k);
  if (REGS.some(r => r.code === q.get('r'))) S.r = q.get('r');
  if (inLim(q.get('f'), 137, 1000)) S.f = +q.get('f');
  if (isK(q.get('k'))) S.k = q.get('k');
  return S;
}

function stateHash(S) {
  const p = new URLSearchParams();
  for (const k of ['a', 'b']) {
    const c = parseCoord(S[k]);
    p.set(k, c ? c.lat.toFixed(5) + ',' + c.lon.toFixed(5) : String(S[k] || '').slice(0, 200));
  }
  p.set('ha', S.ha);
  p.set('hb', S.hb);
  for (const k of ['ca', 'cb']) if (S[k]) p.set(k, S[k]);
  p.set('r', S.r);
  if (S.f) p.set('f', S.f);
  if (S.k !== '4/3') p.set('k', S.k);
  return p.toString();
}

// The default frequency follows the stable 2.7 line, as the channel calculator does; a 2.8-only region uses 2.8.
const regionFreq = code => radioPlan({ fw: REGION[code].since ? '28' : '27', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
const freqOf = S => S.f || regionFreq(S.r);

// The link budget's hash for this path, with the diffraction loss as terrain loss (tl, dB), and this page's own hash
// as pp, so the link budget can link back to the same path (its ca and cb are cable types, not trees).
function linkBudgetHash(S, result) {
  const p = new URLSearchParams();
  p.set('r', S.r);
  p.set('f', freqOf(S).toFixed(3));
  p.set('ha', S.ha);
  p.set('hb', S.hb);
  p.set('d', result.D.toFixed(2));
  p.set('pp', stateHash(S));
  p.set('tl', Math.min(150, Math.max(0, result.loss)).toFixed(1)); // the link budget takes 0–150 dB
  return p.toString();
}

const cellsToLoad = cells => ({
  builtin: cells.filter(c => BUILTIN_CELLS.has(c)),
  upload: cells.filter(c => !BUILTIN_CELLS.has(c) && !SEA_CELLS.has(c)),
});

// Decimals for distance tick labels, so a 20 m step does not print 0.0, 0.0, 0.1.
const tickDecimals = step => step >= 1 ? 0 : step >= 0.1 ? 1 : 2;

// The page: form, terrain loading and upload, verdict, stats and the SVG cut.
const { $, $$, esc, fmt } = RH;
const LICENCE_URL = 'https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf';
const DEM_URL = 'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM';
const NE_URL = 'https://www.naturalearthdata.com/';
const MAX_KM = 500;

const D = {
  setH: L('The path', 'Трасса', 'Траса'),
  sideA: L('Point A', 'Точка A', 'Точка A'), sideB: L('Point B', 'Точка B', 'Точка B'),
  where: L('Coordinates, map link or locator', 'Координаты, ссылка на карту или локатор', 'Координати, посилання на карту або локатор'),
  height: L('Antenna height above ground, m', 'Высота антенны над землёй, м', 'Висота антени над землею, м'),
  clutter: L('Trees or roofs here, m', 'Деревья или крыши здесь, м', 'Дерева чи дахи тут, м'),
  clutterNote: L('The terrain includes trees and buildings: it is the top of the forest or the roofs, not the ground under them. If an antenna stands among them, enter their height: it is taken off the terrain at that point before the antenna height is added, and the trees or roofs beside the antenna then count as obstacles.', 'Рельеф включает деревья и здания: это верх леса или крыш, а не земля под ними. Если антенна стоит среди них, укажите их высоту: она вычитается из рельефа в этой точке до того, как добавляется высота антенны, а деревья и крыши рядом с антенной тогда считаются препятствиями.', 'Рельєф включає дерева й будівлі: це верх лісу або дахів, а не земля під ними. Якщо антена стоїть серед них, укажіть їхню висоту: її віднімають від рельєфу в цій точці, перш ніж додати висоту антени, а дерева й дахи поруч з антеною тоді вважаються перешкодами.'),
  swap: L('Swap A and B', 'Поменять A и B местами', 'Поміняти A і B місцями'),
  region: L('Region', 'Регион', 'Регіон'), freq: L('Frequency, MHz', 'Частота, МГц', 'Частота, МГц'),
  kH: L('Refraction (k-factor)', 'Рефракция (k-фактор)', 'Рефракція (k-фактор)'),
  k43: L('4/3, normal', '4/3, обычная', '4/3, звичайна'), k1: L('1, no bending', '1, без изгиба', '1, без вигину'), k23: L('2/3, worst case', '2/3, худший случай', '2/3, найгірший випадок'),
  reset: L('Reset to the example', 'Вернуть пример', 'Повернути приклад'),
  privacy: L('Coordinates stay in your browser; the part after # is never sent to a server. Built-in terrain loads from this site one 1° cell at a time, so its server logs can show which cells were opened.', 'Координаты остаются в вашем браузере: часть адреса после # никогда не отправляется на сервер. Встроенный рельеф загружается с этого сайта клетками по 1°, поэтому в журналах сервера видно, какие клетки открывались.', 'Координати залишаються у вашому браузері: частина адреси після # ніколи не надсилається на сервер. Вбудований рельєф завантажується з цього сайту клітинками по 1°, тому в журналах сервера видно, які клітинки відкривалися.'),
  resH: L('Worst Fresnel zone clearance', 'Худший просвет зоны Френеля', 'Найгірший просвіт зони Френеля'),
  toLb: L('Open in the link budget', 'Открыть в калькуляторе радиолинии', 'Відкрити в калькуляторі радіолінії'),
  terrH: L('Terrain', 'Рельеф', 'Рельєф'),
  dropT: L('Drop the files here, or choose them', 'Перетащите файлы сюда или выберите их', 'Перетягніть файли сюди або виберіть їх'),
  uploadNote: L('GLO-90 GeoTIFF tiles from the Copernicus bucket and SRTM .hgt files work. Files are read in your browser and kept until you close the page; nothing is uploaded.', 'Подходят тайлы GLO-90 GeoTIFF из хранилища Copernicus и файлы SRTM .hgt. Файлы читаются в браузере и хранятся, пока открыта страница; ничего никуда не загружается.', 'Підходять тайли GLO-90 GeoTIFF зі сховища Copernicus і файли SRTM .hgt. Файли читаються в браузері й зберігаються, поки відкрита сторінка; нічого нікуди не надсилається.'),
  cutH: L('Terrain cut and Fresnel zone', 'Разрез рельефа и зона Френеля', 'Розріз рельєфу й зона Френеля'),
  ab1h: L('How it is calculated', 'Как считается', 'Як розраховується'),
  ab1: L('The path follows the great circle between the two points on a sphere of 6371 km, sampled every 45 m (fewer samples on paths over 90 km, at most 2001). Ground height comes from the terrain model by bilinear interpolation. The Earth bulge d1·d2/(2kR) is added to the ground with the chosen k-factor. First Fresnel zone radius = 17.32·√(d1·d2 / (f·d)) m with f in GHz and d in km (ITU-R P.530); the verdict is clear when at least 60% of it stays above the ground along the path, apart from the ground right beside each antenna (the first 100 m, about one step of the 90 m terrain model, or a quarter of a path under 400 m; at an end with trees or roofs entered it counts, but no higher than the surface at the antenna), partial when the line of sight is open but less than 60% is clear, and blocked when the ground rises above the line. The diffraction loss follows the general-path method of ITU-R P.526-16 § 4.5: the Bullington construction over the real profile, minus the same over a smooth surface fitted to it, plus the spherical-Earth diffraction loss of § 3.2 for the antenna heights above that surface (vertical polarisation, average ground), all with the effective Earth radius k·6371 km. The Bullington part carries the recommendation’s correction (1 − e^(−L/6))·(10 + 0.02·d km), so a single sharp ridge costs about 10 dB more than the textbook knife edge. It counts several hills in a row and the curve of the Earth on long flat paths, and uses the same samples as the verdict. The raise is the extra height at one end, the other end unchanged, or the same extra height at both ends, that clears 60% of the zone, searched up to 200 m.',
    'Трасса идёт по дуге большого круга между точками на сфере радиусом 6371 км, шаг 45 м (на трассах длиннее 90 км реже, не больше 2001 точки). Высота земли берётся из модели рельефа билинейной интерполяцией. К земле добавляется выпуклость Земли d1·d2/(2kR) с выбранным k-фактором. Радиус первой зоны Френеля = 17,32·√(d1·d2 / (f·d)) м при f в ГГц и d в км (МСЭ-R P.530); трасса свободна, если по всему пути, кроме земли у самих антенн (первые 100 м, примерно один шаг 90-метровой модели рельефа, или четверть трассы короче 400 м; у конца с указанными деревьями или крышами она учитывается, но не выше поверхности в точке антенны), над землёй остаётся не меньше 60% зоны, частично закрыта, если прямая видимость есть, но свободно меньше 60%, и закрыта, если земля поднимается выше прямой. Дифракционные потери считаются методом для произвольной трассы из МСЭ-R P.526-16, § 4.5: построение Буллингтона по реальному профилю минус то же построение по гладкой поверхности, подогнанной к профилю, плюс потери дифракции на сферической Земле по § 3.2 для высот антенн над этой поверхностью (вертикальная поляризация, средний грунт); везде берётся эквивалентный радиус Земли k·6371 км. В часть Буллингтона входит поправка из рекомендации (1 − e^(−L/6))·(10 + 0,02·d км), поэтому один острый хребет даёт примерно на 10 дБ больше, чем учебное клиновидное препятствие. Так учитываются и несколько холмов подряд, и кривизна Земли на длинных ровных трассах; точки берутся те же, что и для вердикта. Подъём — сколько добавить к высоте антенны с одной стороны, не меняя другую, или к обеим поровну, чтобы освободить 60% зоны; ищется до 200 м.',
    'Траса йде дугою великого кола між точками на сфері радіусом 6371 км, крок 45 м (на трасах понад 90 км рідше, не більше 2001 точки). Висота землі береться з моделі рельєфу білінійною інтерполяцією. До землі додається опуклість Землі d1·d2/(2kR) з вибраним k-фактором. Радіус першої зони Френеля = 17,32·√(d1·d2 / (f·d)) м, де f — у ГГц, а d — у км (МСЕ-R P.530); траса вільна, якщо на всьому шляху, крім землі біля самих антен (перші 100 м, приблизно один крок 90-метрової моделі рельєфу, або чверть траси, коротшої за 400 м; біля кінця із зазначеними деревами чи дахами вона враховується, але не вище за поверхню в точці антени), над землею залишається щонайменше 60% зони, частково закрита, якщо пряма видимість є, але вільно менше 60%, і закрита, якщо земля піднімається вище прямої. Дифракційні втрати рахуються методом для довільної траси з МСЕ-R P.526-16, § 4.5: побудова Буллінгтона за реальним профілем мінус та сама побудова за гладкою поверхнею, підігнаною до профілю, плюс втрати дифракції на сферичній Землі за § 3.2 для висот антен над цією поверхнею (вертикальна поляризація, середній ґрунт); скрізь береться еквівалентний радіус Землі k·6371 км. До частини Буллінгтона входить поправка з рекомендації (1 − e^(−L/6))·(10 + 0,02·d км), тому один гострий хребет дає приблизно на 10 дБ більше, ніж підручниковий «гострий край». Так враховуються і кілька пагорбів поспіль, і кривина Землі на довгих рівних трасах; точки беруться ті самі, що й для вердикту. Підйом — скільки додати до висоти антени з одного боку, не змінюючи іншого, або до обох порівну, щоб звільнити 60% зони; пошук до 200 м.'),
  ab2h: L('Limits', 'Ограничения', 'Обмеження'),
  ab2: L('The terrain is a 90 m surface model, not bare ground: it includes trees and buildings. Forest canopy and large buildings are roughly in it; small buildings, single trees, masts and the exact spot of your antenna are not. Among trees or buildings the antenna height would be counted from their tops: enter their height in “Trees or roofs here” to count it from the ground. With antennas below trees at both ends, the method joins the two canopy edges into one high edge in the middle of the path, so on longer paths the loss comes out higher than it is; ITU-R P.526 and P.1812 do the same. Treat a clear verdict as necessary, not sufficient, and check the near end of the path on the spot. Water surfaces in the model can be noisy.', 'Рельеф — модель поверхности с шагом 90 м, а не голая земля: в неё входят деревья и здания. Лес и крупные здания в ней учтены примерно, а небольшие дома, отдельные деревья, мачты и точное место вашей антенны — нет. Среди деревьев или домов высота антенны отсчитывалась бы от их верхушек: укажите их высоту в поле «Деревья или крыши здесь», и она будет отсчитываться от земли. Если антенны стоят под деревьями с обеих сторон, метод сводит два края леса в один высокий край посередине трассы, поэтому на длинных трассах потери получаются завышенными; в МСЭ-R P.526 и P.1812 так же. Свободная трасса здесь — необходимое условие, а не достаточное; ближний участок трассы проверьте на месте. Над водой модель бывает шумной.', 'Рельєф — модель поверхні з кроком 90 м, а не гола земля: до неї входять дерева й будівлі. Ліс і великі будівлі в ній враховані приблизно, а невеликі будинки, окремі дерева, щогли й точне місце вашої антени — ні. Серед дерев чи будинків висота антени відраховувалася б від їхніх верхівок: укажіть їхню висоту в полі «Дерева чи дахи тут», і вона відраховуватиметься від землі. Якщо антени стоять під деревами з обох боків, метод зводить два краї лісу в один високий край посередині траси, тому на довгих трасах втрати виходять завищеними; у МСЕ-R P.526 і P.1812 так само. Вільна траса тут — необхідна умова, а не достатня; ближню ділянку траси перевірте на місці. Над водою модель буває шумною.'),
  ab3h: L('Data and sources', 'Данные и источники', 'Дані та джерела'),
  ab3: L(`Built-in terrain covers Ukraine, Crimea included, with a margin of about 10 km, from the <a href="${DEM_URL}">Copernicus GLO-90 digital surface model</a> (3 arc-seconds), used under its <a href="${LICENCE_URL}">licence</a>. Cells were chosen with the <a href="${NE_URL}">Natural Earth</a> admin-0 outline in its Ukrainian point of view. Open-sea cells with no land are taken as 0 m. The code is MIT; the terrain data is not, and anyone passing the terrain files on takes on the same notice, printed in English at the foot of this page.`,
    `Встроенный рельеф покрывает Украину, включая Крым, с запасом около 10 км; источник — <a href="${DEM_URL}">цифровая модель поверхности Copernicus GLO-90</a> (3 угловые секунды), используется по её <a href="${LICENCE_URL}">лицензии</a>. Клетки выбраны по контуру admin-0 <a href="${NE_URL}">Natural Earth</a> в варианте «с точки зрения Украины». Клетки открытого моря без суши считаются 0 м. Код — под MIT, данные рельефа — нет: кто распространяет файлы рельефа дальше, обязан сохранить ту же пометку; она приведена по-английски внизу этой страницы.`,
    `Вбудований рельєф покриває Україну, включно з Кримом, із запасом близько 10 км; джерело — <a href="${DEM_URL}">цифрова модель поверхні Copernicus GLO-90</a> (3 кутові секунди), використовується за її <a href="${LICENCE_URL}">ліцензією</a>. Клітинки вибрано за контуром admin-0 <a href="${NE_URL}">Natural Earth</a> у варіанті «з погляду України». Клітинки відкритого моря без суходолу вважаються 0 м. Код — під MIT, дані рельєфу — ні: хто поширює файли рельєфу далі, зобов’язаний зберегти ту саму позначку; її наведено англійською внизу цієї сторінки.`),
};

let S = readState(location.hash);
const TS = makeTerrainSet(SEA_CELLS);
// Number fields: limits, unit and name. A typed value outside the limits is kept out of S and listed in bad.
const MHZ = L('MHz', 'МГц', 'МГц'), M = L('m', 'м', 'м');
const FIELDS = {
  ha: [0.5, 500, M, L('Antenna height at A', 'Высота антенны в A', 'Висота антени в A')],
  hb: [0.5, 500, M, L('Antenna height at B', 'Высота антенны в B', 'Висота антени в B')],
  ca: [0, 100, M, L('Trees or roofs at A', 'Деревья или крыши в A', 'Дерева чи дахи в A')],
  cb: [0, 100, M, L('Trees or roofs at B', 'Деревья или крыши в B', 'Дерева чи дахи в B')],
  f: [137, 1000, MHZ, L('Frequency', 'Частота', 'Частота')],
};
const bad = new Set();
const loading = new Set(), failed = new Set(), fileMsgs = [];

const km = v => v >= 100 ? `${fmt(v, 0)} ${T(L('km', 'км', 'км'))}` : v >= 10 ? `${fmt(v, 1)} ${T(L('km', 'км', 'км'))}` : v >= 1 ? `${fmt(v, 2)} ${T(L('km', 'км', 'км'))}` : `${fmt(v * 1000, 0)} ${T(L('m', 'м', 'м'))}`;
const m = v => `${fmt(v, Math.abs(v) < 10 ? 1 : 0)} ${T(L('m', 'м', 'м'))}`;
const dB = v => `${fmt(v, 1)} ${T(L('dB', 'дБ', 'дБ'))}`;
const degs = (v, d = 1) => `${fmt(v, d)}°`;
// innerHTML is written only when it changes, so an unchanged list keeps its focus and is not rebuilt on every keystroke.
const shown = new Map();
const put = (sel, html) => { if (shown.get(sel) !== html) { shown.set(sel, html); $(sel).innerHTML = html; } };
// Text of the page's own HTML, for the status line.
const plain = h => h.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);
// Screen readers hear one short line, once the input has paused: the verdict and the clearance, or what is missing.
let liveText = '', liveFiles = '', liveTimer = 0;
function announce() {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const text = [liveFiles, liveText].filter(Boolean).join(' ');
    liveFiles = '';
    if ($('#live').textContent !== text) $('#live').textContent = text;
  }, 500);
}
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;
const stats = list => list.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');
const cogUrl = cell => {
  const name = `Copernicus_DSM_COG_30_${cell.slice(0, 3)}_00_${cell.slice(3)}_00_DEM`;
  return `https://copernicus-dem-90m.s3.amazonaws.com/${name}/${name}.tif`;
};

// A point in longitude, latitude order (GeoJSON, QGIS): outside the built-in area, but inside it read the other way.
// Ukraine's latitudes (44–52.4) and longitudes (22–40.2) do not overlap, so the test cannot mistake a point there.
const swappedOrder = p => !BUILTIN_CELLS.has(cellName(p.lat, p.lon)) && !SEA_CELLS.has(cellName(p.lat, p.lon)) && Math.abs(p.lon) <= 90 && BUILTIN_CELLS.has(cellName(p.lon, p.lat));

function pointNote(text, id) {
  const p = parseCoord(text);
  if (p && swappedOrder(p)) {
    const x = `${fmt(p.lon, 5)}, ${fmt(p.lat, 5)}`;
    return { p, swapped: true, html: esc(`${fmt(p.lat, 5)}, ${fmt(p.lon, 5)} · ${toLocator(p.lat, p.lon)}. ${T(L('This looks like longitude, latitude.', 'Похоже на долготу, широту.', 'Схоже на довготу, широту.'))}`)
      + ` <button type="button" class="btn btn-ghost btn-sm" data-swap="${id}">${esc(T(L(`Swap to ${x}`, `Поменять на ${x}`, `Поміняти на ${x}`)))}</button>` };
  }
  if (p) return { p, html: esc(`${fmt(p.lat, 5)}, ${fmt(p.lon, 5)} · ${toLocator(p.lat, p.lon)}`) };
  if (directionsLink(text)) return { p: null, html: esc(T(L('A directions link holds a route, not one point. Copy each point on its own from the map, or paste its coordinates.', 'Это ссылка на маршрут, а не на одну точку. Скопируйте каждую точку с карты отдельно или вставьте её координаты.', 'Посилання на маршрут містить маршрут, а не одну точку. Скопіюйте кожну точку з карти окремо або вставте її координати.'))) };
  if (shortMapLink(text)) return { p: null, html: esc(T(L('Short map links cannot be read without asking the map service. Open the link, then copy the coordinates or the full address from the browser.', 'Короткие ссылки на карту нельзя прочитать без запроса к картографическому сервису. Откройте ссылку и скопируйте координаты или полный адрес из браузера.', 'Короткі посилання на карту не можна прочитати без запиту до картографічного сервісу. Відкрийте посилання й скопіюйте координати або повну адресу з браузера.'))) };
  return { p: null, html: esc(T(L('Not recognised. Try 49.8397, 24.0297, 49°50′23″N 24°01′47″E, a Google or Yandex Maps link, or a locator such as KN29au.', 'Не распознано. Попробуйте 49.8397, 24.0297, 49°50′23″ с.ш. 24°01′47″ в.д., ссылку Google или Яндекс Карт или локатор вроде KN29au.', 'Не розпізнано. Спробуйте 49.8397, 24.0297, 49°50′23″ пн. ш. 24°01′47″ сх. д., посилання Google або Яндекс Карт чи локатор на кшталт KN29au.'))) };
}

function fetchCell(cell) {
  loading.add(cell);
  fetch(RH.asset('terrain/' + cell + '.bin'))
    .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer(); })
    .then(buf => { const g = readTerrainBin(new Uint8Array(buf)); if (g.cell !== cell) throw new Error('wrong cell'); TS.add(g); })
    .catch(() => failed.add(cell))
    .finally(() => { loading.delete(cell); update(false); });
}

function readFiles(list) {
  const files = [...list];
  if (!files.length) return;
  Promise.all(files.map(f => f.arrayBuffer().then(buf => {
    const g = readTerrainFile(f.name, new Uint8Array(buf));
    TS.add(g);
    failed.delete(g.cell);
    return ['ok', L(`${f.name}: cell ${g.cell} loaded.`, `${f.name}: клетка ${g.cell} загружена.`, `${f.name}: клітинку ${g.cell} завантажено.`)];
  }).catch(e => { const x = fileErrorText(e); return ['bad', L(`${f.name}: ${x.en}`, `${f.name}: ${x.ru}`, `${f.name}: ${x.uk}`)]; })))
    .then(msgs => { fileMsgs.splice(0, fileMsgs.length, ...msgs); liveFiles = msgs.map(([, msg]) => T(msg)).join(' '); update(); });
}

function clearResult(big, verdictHtml) {
  put('#clr', big);
  put('#verdict', verdictHtml);
  liveText = plain(verdictHtml);
  put('#stats', '');
  $('#lbWrap').hidden = true;
  put('#profile', '');
  $('#cutHint').textContent = '';
}

// upload: cells to add a file for. holes: those cells are loaded but have holes on the path, so the file picker stays
// for a replacement and there is no open-sea button (it cannot fill holes in a loaded file).
// upload null: there is no path to draw (a point missing, too close or too far), so no "all loaded" line.
function terrainPanel(upload, holes = false) {
  const path = upload !== null, st = [];
  upload = upload || [];
  if (loading.size) st.push(`<p class="hint">${esc(T(L(`Loading terrain: ${loading.size} ${loading.size === 1 ? 'cell' : 'cells'}…`, `Загрузка рельефа: клеток — ${loading.size}…`, `Завантаження рельєфу: клітинок — ${loading.size}…`)))}</p>`);
  const retry = `<button type="button" class="btn btn-ghost btn-sm" data-retry>${esc(T(L('Try again', 'Попробовать ещё раз', 'Спробувати ще раз')))}</button>`;
  for (const c of [...failed].filter(c => upload.includes(c))) st.push(callout('warn', esc(T(L(`Built-in cell ${c} could not be loaded. Check your connection and try again, or add the file below.`, `Встроенную клетку ${c} не удалось загрузить. Проверьте соединение и попробуйте ещё раз или добавьте файл ниже.`, `Вбудовану клітинку ${c} не вдалося завантажити. Перевірте з’єднання й спробуйте ще раз або додайте файл нижче.`))) + ' ' + retry));
  for (const [cls, msg] of fileMsgs) st.push(callout(cls, esc(T(msg))));
  if (path && !loading.size && !upload.length) st.push(`<p class="hint">${esc(T(L('All the terrain this path needs is loaded.', 'Весь рельеф для этой трассы загружен.', 'Увесь рельєф для цієї траси завантажено.')))}</p>`);
  put('#tstatus', st.join(''));
  $('#upload').hidden = !upload.length;
  if (upload.length && holes) {
    put('#cells', `<li class="fine">${esc(T(L('These cells have holes on this path. Add another file for them:', 'В этих клетках на трассе есть пропуски. Добавьте для них другой файл:', 'У цих клітинках на трасі є пропуски. Додайте для них інший файл:')))}</li>`
      + upload.map(c => `<li><a href="${cogUrl(c)}" download>${c}</a> <span class="fine">GLO-90 GeoTIFF</span></li>`).join(''));
  } else if (upload.length) {
    const lead = upload.some(c => !failed.has(c))
      ? T(L('The path leaves the built-in area (Ukraine). Download these cells from Copernicus and add them here:', 'Трасса выходит за встроенную область (Украина). Скачайте эти клетки с Copernicus и добавьте их сюда:', 'Траса виходить за вбудовану область (Україна). Завантажте ці клітинки з Copernicus і додайте їх сюди:'))
      : T(L('Add these cells:', 'Добавьте эти клетки:', 'Додайте ці клітинки:'));
    put('#cells', `<li class="fine">${esc(lead)}</li>` + upload.map(c => `<li><a href="${cogUrl(c)}" download>${c}</a> <span class="fine">GLO-90 GeoTIFF</span> ${BUILTIN_CELLS.has(c) ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-sea="${c}">${esc(T(L('Open sea: 0 m', 'Открытое море: 0 м', 'Відкрите море: 0 м')))}</button>`}</li>`).join('')
      + `<li class="fine">${esc(T(L('A link that answers "not found" is open sea or a cell Copernicus has not released. For open water press "Open sea" and the cell counts as 0 m; for land, an SRTM .hgt file for the same cell works too.', 'Если ссылка отвечает «не найдено», это открытое море или клетка, которую Copernicus не публиковал. Для открытой воды нажмите «Открытое море», и клетка будет считаться 0 м; для суши подойдёт и файл SRTM .hgt той же клетки.', 'Якщо посилання відповідає «не знайдено», це відкрите море або клітинка, яку Copernicus не публікував. Для відкритої води натисніть «Відкрите море», і клітинка вважатиметься 0 м; для суходолу підійде й файл SRTM .hgt тієї самої клітинки.')))}</li>`);
  }
}

// Marks the fields in bad, with their limits next to them, and says the result shown is not for what was typed.
function markBad() {
  const span = id => `${fmt(FIELDS[id][0], FIELDS[id][0] % 1 ? 1 : 0)}–${fmt(FIELDS[id][1], 0)} ${T(FIELDS[id][2])}`;
  for (const id of Object.keys(FIELDS)) {
    const el = $('#' + id), msg = $('#' + id + 'Err');
    if (bad.has(id)) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    msg.hidden = !bad.has(id);
    msg.innerHTML = bad.has(id) ? `<span class="badge bad">${esc(T(L(`Allowed ${span(id)}`, `Допустимо ${span(id)}`, `Допустимо ${span(id)}`)))}</span>` : '';
  }
  if (!bad.size) return;
  const now = id => id === 'f' ? `${fmt(freqOf(S), 3)} ${T(MHZ)}` : `${fmt(S[id], S[id] % 1 ? 1 : 0)} ${T(M)}`;
  const lines = [...bad].map(id => T(L(`${T(FIELDS[id][3])} must be ${span(id)}; the result is still for ${now(id)}.`, `${T(FIELDS[id][3])}: допустимо ${span(id)}; результат пока для ${now(id)}.`, `${T(FIELDS[id][3])}: допустимо ${span(id)}; результат поки для ${now(id)}.`)));
  const warn = callout('warn', `<b>${esc(T(L('Not recalculated: a value is out of range.', 'Не пересчитано: значение вне допустимых пределов.', 'Не перераховано: значення поза допустимими межами.')))}</b> ${esc(lines.join(' '))}`);
  liveText = plain(warn);
  put('#verdict', warn + (shown.get('#verdict') || ''));
  $('#lbWrap').hidden = true;
}

// retry: built-in cells that failed to load are asked for again. Every calculation the visitor starts retries;
// the one a finished download starts does not, so a cell that keeps failing does not loop.
function update(retry = true) {
  if (retry) failed.clear();
  show();
  markBad();
  save();
  announce();
}

function show() {
  const na = pointNote(S.a, 'a'), nb = pointNote(S.b, 'b');
  for (const [id, note] of [['a', na], ['b', nb]]) {
    $('#' + id + 'Note').innerHTML = note.html;
    if (note.p) $('#' + id).removeAttribute('aria-invalid'); else $('#' + id).setAttribute('aria-invalid', 'true');
  }
  $('#fNote').textContent = T(L(`Default for ${S.r}: ${fmt(regionFreq(S.r), 3)} MHz. Type another frequency to override it.`, `По умолчанию для ${S.r}: ${fmt(regionFreq(S.r), 3)} МГц. Можно ввести другую частоту.`, `За замовчуванням для ${S.r}: ${fmt(regionFreq(S.r), 3)} МГц. Можна ввести іншу частоту.`));
  if (!na.p || !nb.p) {
    terrainPanel(null);
    const empty = [S.a, S.b].map(x => !String(x || '').trim());
    if (empty[0] && empty[1]) return clearResult('—', callout('', esc(T(L('Enter both points to see the profile.', 'Введите обе точки, чтобы увидеть профиль.', 'Введіть обидві точки, щоб побачити профіль.')))));
    const say = [['A', na, empty[0]], ['B', nb, empty[1]]].filter(([, x]) => !x.p).map(([e, , none]) => T(none
      ? L(`Enter point ${e} to see the profile.`, `Введите точку ${e}, чтобы увидеть профиль.`, `Введіть точку ${e}, щоб побачити профіль.`)
      : L(`Point ${e} is not recognised; see the note under the field.`, `Точка ${e} не распознана; см. подсказку под полем.`, `Точку ${e} не розпізнано; див. підказку під полем.`)));
    return clearResult('—', callout('', esc(say.join(' '))));
  }
  // A point that looks swapped is said first, instead of a distance or a list of cells to download for it.
  const odd = [['A', na], ['B', nb]].filter(([, x]) => x.swapped).map(([e]) => callout('warn', esc(T(L(`Point ${e} looks like longitude, latitude: the other way round it is in Ukraine. The button under the field swaps the numbers.`, `Похоже, у точки ${e} сначала долгота, потом широта: в обратном порядке она оказывается в Украине. Кнопка под полем поменяет числа местами.`, `Точка ${e} схожа на довготу, широту: у зворотному порядку вона в Україні. Кнопка під полем поміняє числа місцями.`))))).join('') || null;
  const dist = gcDistance(na.p, nb.p);
  if (dist < 0.1) { terrainPanel(null); return clearResult('—', callout('warn', esc(T(L('The two points are less than 100 m apart. Move one of them.', 'Точки ближе 100 м друг к другу. Сдвиньте одну из них.', 'Точки ближче ніж 100 м одна від одної. Пересуньте одну з них.'))))); }
  if (dist > MAX_KM) { terrainPanel(null); return clearResult('—', odd || callout('warn', esc(T(L(`The points are ${km(dist)} apart. This tool draws paths up to ${MAX_KM} km; LoRa links that long need mountain tops at both ends.`, `Между точками ${km(dist)}. Профиль строится для трасс до ${MAX_KM} км; такие длинные линии LoRa бывают только между вершинами гор.`, `Між точками ${km(dist)}. Профіль будується для трас до ${MAX_KM} км; такі довгі лінії LoRa бувають лише між вершинами гір.`))))); }
  const need = cellsForPath(na.p, nb.p).filter(c => !TS.has(c));
  const { builtin, upload } = cellsToLoad(need);
  // Built-in neighbours for the strips past a cell's last row or column: fetched, but never asked for as path cells.
  const edge = edgeCells(na.p, nb.p).filter(c => BUILTIN_CELLS.has(c) && !TS.has(c) && !need.includes(c));
  for (const c of [...builtin, ...edge]) if (!loading.has(c) && !failed.has(c)) fetchCell(c);
  const missingUpload = [...builtin.filter(c => failed.has(c)), ...upload];
  terrainPanel(missingUpload);
  if (loading.size) return clearResult('…', `<p class="hint">${esc(T(L('Loading terrain…', 'Загрузка рельефа…', 'Завантаження рельєфу…')))}</p>`);
  if (missingUpload.length) return clearResult('—', odd || callout('warn', esc(T(L(`No terrain yet for ${missingUpload.join(', ')}. Add the ${missingUpload.length === 1 ? 'file' : 'files'} in the Terrain box to draw the profile.`, `Пока нет рельефа для ${missingUpload.join(', ')}. Добавьте ${missingUpload.length === 1 ? 'файл' : 'файлы'} в блоке «Рельеф», чтобы построить профиль.`, `Поки немає рельєфу для ${missingUpload.join(', ')}. Додайте ${missingUpload.length === 1 ? 'файл' : 'файли'} у блоці «Рельєф», щоб побудувати профіль.`)))));
  const r = profile({ a: na.p, b: nb.p, ha: S.ha, hb: S.hb, ca: S.ca, cb: S.cb, f: freqOf(S), k: kOf(S) }, (lat, lon) => TS.height(lat, lon));
  if (r.missing) { terrainPanel(r.missing, true); return clearResult('—', callout('warn', esc(T(L(`The terrain has holes on this path (cells ${r.missing.join(', ')}). Try another file for ${r.missing.length === 1 ? 'that cell' : 'those cells'}.`, `В рельефе на этой трассе есть пропуски (клетки ${r.missing.join(', ')}). Попробуйте другой файл для ${r.missing.length === 1 ? 'этой клетки' : 'этих клеток'}.`, `У рельєфі на цій трасі є пропуски (клітинки ${r.missing.join(', ')}). Спробуйте інший файл для ${r.missing.length === 1 ? 'цієї клітинки' : 'цих клітинок'}.`))))); }
  if (r.error) return clearResult('—', '');
  render(r);
}

function raiseText(r) {
  const a = r.raiseA, b = r.raiseB, both = r.raiseBoth;
  // Beside a low antenna only that end helps: with both ends low neither raise alone works, but raising both does.
  if (a === null && b === null) {
    if (both !== null) return T(L(`Raising one antenna alone, even by 200 m, does not clear 60% of the zone; raising both antennas by ${m(both)} does.`, `Подъём одной антенны даже на 200 м не освобождает 60% зоны, а подъём обеих антенн на ${m(both)} — освобождает.`, `Підйом однієї антени навіть на 200 м не звільняє 60% зони, а підйом обох антен на ${m(both)} — звільняє.`));
    return T(L('Raising one antenna or both by up to 200 m does not clear 60% of the zone; look for a relay on high ground between the points.', 'Подъём одной антенны или обеих даже на 200 м не освобождает 60% зоны; ищите место для ретранслятора на возвышенности между точками.', 'Підйом однієї антени чи обох навіть на 200 м не звільняє 60% зони; шукайте місце для ретранслятора на підвищенні між точками.'));
  }
  const parts = [];
  if (a !== null) parts.push(T(L(`A by ${m(a)}`, `A на ${m(a)}`, `антени A на ${m(a)}`)));
  if (b !== null) parts.push(T(L(`B by ${m(b)}`, `B на ${m(b)}`, `антени B на ${m(b)}`)));
  // Raising both is offered too when it takes less than half of what one end alone needs.
  if (both !== null && both <= 0.5 * Math.min(...[a, b].filter(x => x !== null))) parts.push(T(L(`both antennas by ${m(both)}`, `обеих антенн на ${m(both)}`, `обох антен на ${m(both)}`)));
  const or = T(L('or', 'или', 'або'));
  const list = parts.length > 2 ? `${parts.slice(0, -1).join(', ')} ${or} ${parts[parts.length - 1]}` : parts.join(` ${or} `);
  return T(L(`Raising ${list} clears 60% of the zone.`, `Подъём ${list} освобождает 60% зоны.`, `Підйом ${list} звільняє 60% зони.`));
}

function render(r) {
  // A cut zone is under 60% by definition: 59.5–59.99% must not round up to the threshold itself.
  const raw = Math.max(-999, Math.min(999, r.worst.clr * 100)), pct = r.verdict === 'partial' ? Math.min(Math.round(raw), 59) : raw;
  const clrText = `${pct < 0 ? '−' : ''}${fmt(Math.abs(pct), 0)}`;
  put('#clr', `${clrText}<small>%</small>`);
  const at = km(r.worst.d);
  const loss = r.loss >= 0.05 ? T(L(` The diffraction loss on this path is about ${dB(r.loss)} (ITU-R P.526).`, ` Дифракционные потери на трассе — около ${dB(r.loss)} (МСЭ-R P.526).`, ` Дифракційні втрати на трасі — близько ${dB(r.loss)} (МСЕ-R P.526).`)) : '';
  // Ground left out beside an antenna that rises above the line: a slope or trees the user may need to enter.
  const hidden = r.hidden.map(e => ' ' + T(L(`Within ${km(r.edge)} of ${e} the terrain model rises above the line of sight. That strip is left out as the antenna’s own spot; if the antenna really stands below it (trees, roofs, a slope), the path is blocked there.`, `В пределах ${km(r.edge)} от ${e} модель рельефа поднимается выше прямой видимости. Эта полоса не учитывается как место самой антенны; если антенна действительно стоит ниже неё (деревья, крыши, склон), трасса там закрыта.`, `У межах ${km(r.edge)} від ${e} модель рельєфу піднімається вище прямої видимості. Ця смуга не враховується як місце самої антени; якщо антена справді стоїть нижче за неї (дерева, дахи, схил), траса там закрита.`))).join('');
  const v = r.verdict === 'clear'
    ? callout('ok', T(L('<b>Clear line of sight.</b> At least 60% of the first Fresnel zone stays above the terrain along the whole path.', '<b>Прямая видимость, трасса свободна.</b> На всём пути над рельефом остаётся не меньше 60% первой зоны Френеля.', '<b>Пряма видимість, траса вільна.</b> На всьому шляху над рельєфом залишається щонайменше 60% першої зони Френеля.')) + loss + hidden)
    : r.verdict === 'partial'
      ? callout('warn', T(L(`<b>Line of sight, but the Fresnel zone is cut.</b> At ${at} from A only ${fmt(pct, 0)}% of the zone is clear.`, `<b>Прямая видимость есть, но зона Френеля перекрыта.</b> В ${at} от A свободно только ${fmt(pct, 0)}% зоны.`, `<b>Пряма видимість є, але зону Френеля перекрито.</b> За ${at} від A вільно лише ${fmt(pct, 0)}% зони.`)) + loss + ' ' + raiseText(r) + hidden)
      : r.worst.near ? callout('bad', T(L(`<b>The trees or roofs at ${r.worst.near} block the line of sight.</b> Beside the antenna they stand ${m(r.worst.over)} above the straight line to the other end.`, `<b>Деревья или крыши у ${r.worst.near} закрывают прямую видимость.</b> Рядом с антенной они поднимаются на ${m(r.worst.over)} выше прямой на другой конец.`, `<b>Дерева чи дахи біля ${r.worst.near} закривають пряму видимість.</b> Поруч з антеною вони піднімаються на ${m(r.worst.over)} вище прямої на інший кінець.`)) + loss + ' ' + raiseText(r) + hidden)
      : callout('bad', T(L(`<b>The terrain blocks the line of sight.</b> At ${at} from A the ground, with the curve of the Earth, rises ${m(r.worst.over)} above the straight line.`, `<b>Рельеф закрывает прямую видимость.</b> В ${at} от A земля вместе с кривизной Земли поднимается на ${m(r.worst.over)} выше прямой.`, `<b>Рельєф закриває пряму видимість.</b> За ${at} від A земля разом із кривизною Землі піднімається на ${m(r.worst.over)} вище прямої.`)) + loss + ' ' + raiseText(r) + hidden);
  const caveat = callout('', T(L('From a 90 m surface model that includes trees and buildings: forest canopy and large buildings are roughly in it; small buildings, masts and the exact spot of your antenna are not. If an antenna stands among trees or buildings, enter their height in “Trees or roofs here”.', 'По модели поверхности с шагом 90 м, в которую входят деревья и здания: лес и крупные здания в ней примерно учтены, а небольшие дома, мачты и точное место вашей антенны — нет. Если антенна стоит среди деревьев или домов, укажите их высоту в поле «Деревья или крыши здесь».', 'За моделлю поверхні з кроком 90 м, до якої входять дерева й будівлі: ліс і великі будівлі в ній приблизно враховані, а невеликі будинки, щогли й точне місце вашої антени — ні. Якщо антена стоїть серед дерев чи будинків, укажіть їхню висоту в полі «Дерева чи дахи тут».')));
  put('#verdict', v + caveat);
  liveText = `${T(D.resH)}: ${clrText}%. ${plain((/<b[^>]*>(.*?)<\/b>/.exec(v) || [])[1] || '')}`;
  put('#stats', stats([
    [L('Distance', 'Расстояние', 'Відстань'), km(r.D)],
    [L('Azimuth A → B · B → A', 'Азимут A → B · B → A', 'Азимути A → B · B → A'), `${degs(r.az[0])} · ${degs(r.az[1])}`],
    [L('Elevation angle at A · at B', 'Угол места в A · в B', 'Кут місця в A · у B'), `${degs(r.elev[0], 2)} · ${degs(r.elev[1], 2)}`],
    [L('Ground at A · at B', 'Земля в A · в B', 'Земля в A · у B'), [0, 1].map(i => m(r.ground[i]) + (r.ground[i] !== r.surface[i] ? ` (${esc(T(L('surface', 'поверхность', 'поверхня')))} ${m(r.surface[i])})` : '')).join(' · ')],
    [L('Locators', 'Локаторы', 'Локатори'), `${r.loc[0]} · ${r.loc[1]}`],
    [L('Worst point', 'Худшая точка', 'Найгірша точка'), `${at} ${esc(T(L('from A', 'от A', 'від A')))}`],
    [L('Diffraction loss (ITU-R P.526)', 'Дифракционные потери (МСЭ-R P.526)', 'Дифракційні втрати (МСЕ-R P.526)'), r.loss >= 0.05 ? dB(r.loss) : esc(T(L('none', 'нет', 'немає')))],
    [L('Raise to clear 60%: A · B · both', 'Подъём для 60%: A · B · обеих', 'Підйом для 60%: A · B · обох'), [r.raiseA, r.raiseB, r.raiseBoth].map(x => x === null ? esc(T(L('over 200 m', 'больше 200 м', 'понад 200 м'))) : x === 0 ? esc(T(L('not needed', 'не нужен', 'не потрібен'))) : '+' + m(x)).join(' · ')],
  ]));
  $('#lb').href = '../lora-link-budget/#' + linkBudgetHash(S, r);
  $('#lbWrap').hidden = false;
  drawCut(r);
}

// "в N раз" / "у N разів": the word that goes with the number as shown, d decimals; a fraction takes "раза".
// English does not use it (×N).
function timesWord(v, d) {
  if (d > 0) return L('', 'раза', 'раза');
  const n = Math.round(v), t = n % 10, h = n % 100;
  if (t === 1 && h !== 11) return L('', 'раз', 'раз');
  if (t >= 2 && t <= 4 && (h < 12 || h > 14)) return L('', 'раза', 'рази');
  return L('', 'раз', 'разів');
}

function niceStep(span, target) {
  const raw = span / target, p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map(s => s * p).find(s => s >= raw);
}

function drawCut(r) {
  const s = r.samples, n = s.length - 1;
  const terr = s.map(p => p.g + p.bulge);
  const lo = Math.min(...terr, ...s.map(p => p.line - p.r1)), hi = Math.max(...terr, ...s.map(p => p.line + p.r1));
  const pad = Math.max(5, (hi - lo) * 0.06), bot = lo - pad, top = hi + pad;
  const W0 = 64, W1 = 980, H0 = 18, H1 = 262;
  const X = d => W0 + d / r.D * (W1 - W0), Y = h => H1 - (h - bot) / (top - bot) * (H1 - H0);
  const xy = (d, h) => `${X(d).toFixed(1)},${Y(h).toFixed(1)}`;
  const ground = [xy(0, bot), ...s.map((p, i) => xy(p.d, terr[i])), xy(r.D, bot)].join(' ');
  const zone = [...s.map(p => xy(p.d, p.line + p.r1)), ...s.slice().reverse().map(p => xy(p.d, p.line - p.r1))].join(' ');
  const sixty = s.map(p => xy(p.d, p.line - 0.6 * p.r1)).join(' ');
  // Ground inside the 60% zone, drawn over the terrain edge in runs: only the samples the verdict counts.
  const runs = [];
  let cur = null;
  s.forEach((p, i) => {
    const inside = p.used && terr[i] > p.line - 0.6 * p.r1;
    if (inside) { if (!cur) runs.push(cur = []); cur.push(xy(p.d, terr[i])); } else cur = null;
  });
  const hits = runs.map(run => `<polyline class="hit" points="${run.length > 1 ? run.join(' ') : run[0] + ' ' + run[0]}"/>`).join('');
  const dStep = niceStep(r.D, 6), hStep = niceStep(top - bot, 4);
  let ticks = '';
  for (let d = 0; d <= r.D + 1e-9; d += dStep) ticks += `<line class="grid" x1="${X(d).toFixed(1)}" y1="${H0}" x2="${X(d).toFixed(1)}" y2="${H1}"/><text class="tick" x="${X(d).toFixed(1)}" y="${H1 + 16}" text-anchor="middle">${esc(fmt(d, tickDecimals(dStep)))}</text>`;
  for (let h = Math.ceil(bot / hStep) * hStep; h <= top; h += hStep) ticks += `<text class="tick" x="${W0 - 6}" y="${(Y(h) + 4).toFixed(1)}" text-anchor="end">${esc(fmt(h, 0))}</text>`;
  const w = s.reduce((a, p) => (p.d === r.worst.d ? p : a), s[1]);
  const hA = r.HA, hB = r.HB;
  const label = T(L(`Terrain cut from A to B, ${km(r.D)}`, `Разрез рельефа от A до B, ${km(r.D)}`, `Розріз рельєфу від A до B, ${km(r.D)}`));
  put('#profile', `<svg viewBox="0 0 1000 300" role="img" aria-label="${esc(label)}">
    ${ticks}
    <polygon class="zone${r.verdict === 'clear' ? '' : ' bad'}" points="${zone}"/><polyline class="sixty" points="${sixty}"/>
    <polygon class="ground" points="${ground}"/>${hits}
    <line class="los" x1="${X(0)}" y1="${Y(hA).toFixed(1)}" x2="${X(r.D)}" y2="${Y(hB).toFixed(1)}"/>
    <line class="mast" x1="${X(0)}" y1="${Y(terr[0]).toFixed(1)}" x2="${X(0)}" y2="${Y(hA).toFixed(1)}"/><line class="mast" x1="${X(r.D)}" y1="${Y(terr[n]).toFixed(1)}" x2="${X(r.D)}" y2="${Y(hB).toFixed(1)}"/>
    <circle class="node" cx="${X(0)}" cy="${Y(hA).toFixed(1)}" r="6"/><circle class="node" cx="${X(r.D)}" cy="${Y(hB).toFixed(1)}" r="6"/>
    <circle class="worst" cx="${X(w.d).toFixed(1)}" cy="${Y(terr[s.indexOf(w)]).toFixed(1)}" r="5"/>
    <text x="${X(0) + 10}" y="${(Y(hA) - 10).toFixed(1)}">A</text><text x="${X(r.D) - 10}" y="${(Y(hB) - 10).toFixed(1)}" text-anchor="end">B</text>
    <text class="tick" x="${W1}" y="${H1 + 34}" text-anchor="end">${esc(T(L('km from A', 'км от A', 'км від A')))}</text><text class="tick" x="${W0 - 6}" y="${H0 - 4}" text-anchor="end">${esc(T(L('m', 'м', 'м')))}</text>
  </svg>`);
  const ex = ((H1 - H0) / (top - bot)) / ((W1 - W0) / (r.D * 1000)), exd = ex < 10 ? 1 : 0, x = `${fmt(ex, exd)} ${T(timesWord(ex, exd))}`;
  $('#cutHint').textContent = T(L(
    `Heights above sea level with the Earth bulge for k = ${S.k} added to the ground; the vertical scale is ×${fmt(ex, exd)} the horizontal one. Shaded: the first Fresnel zone at ${fmt(freqOf(S), 3)} MHz; dashed: 60% of it, the part that should stay clear; red: ground inside it; dot: the worst point.`,
    `Высоты над уровнем моря, к земле добавлена выпуклость Земли при k = ${S.k}; вертикальный масштаб в ${x} крупнее горизонтального. Заливка — первая зона Френеля на ${fmt(freqOf(S), 3)} МГц; пунктир — её 60%, которые должны быть свободны; красным — земля внутри них; точка — худшее место.`,
    `Висоти над рівнем моря, до землі додано опуклість Землі за k = ${S.k}; вертикальний масштаб у ${x} більший за горизонтальний. Заливка — перша зона Френеля на ${fmt(freqOf(S), 3)} МГц; пунктир — її 60%, які мають бути вільними; червоним — земля всередині них; точка — найгірше місце.`));
}

function buildForm() {
  $('#region').innerHTML = REGS.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('');
  $('#a').value = S.a; $('#b').value = S.b;
  $('#ha').value = S.ha; $('#hb').value = S.hb;
  $('#ca').value = S.ca || ''; $('#cb').value = S.cb || '';
  $('#f').value = +freqOf(S).toFixed(3);
  $$('#k input').forEach(i => { i.checked = i.value === S.k; });
  bad.clear();
}

// Browsers refuse replaceState when a page calls it too often (WebKit: more than 100 times in 10 s, as when an arrow
// key is held on a number field). The address is written after the result, and a refusal is tried again a second later.
let saveRetry = 0;
function save() {
  clearTimeout(saveRetry);
  try { history.replaceState(null, '', '#' + stateHash(S)); } catch (e) { saveRetry = setTimeout(save, 1000); }
}

let typing = 0;
$('#form').addEventListener('submit', e => e.preventDefault());
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'a' || t.id === 'b') { S[t.id] = t.value; clearTimeout(typing); typing = setTimeout(update, 350); return; }
  const lim = FIELDS[t.id];
  if (!lim) return;
  const v = (t.id === 'ca' || t.id === 'cb') && t.value === '' ? 0 : t.value;   // no trees or roofs: 0
  if (inLim(v, lim[0], lim[1])) { bad.delete(t.id); S[t.id] = +v; } else bad.add(t.id);
  update();
});
// The swap button under a point read as longitude, latitude.
$('#form').addEventListener('click', e => {
  const id = e.target && e.target.dataset && e.target.dataset.swap, p = id && parseCoord(S[id]);
  if (!p) return;
  S[id] = `${p.lon}, ${p.lat}`;
  $('#' + id).value = S[id];
  update();
  $('#' + id).focus();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'region') { S.r = t.value; S.f = 0; $('#f').value = +freqOf(S).toFixed(3); bad.delete('f'); }
  else if (t.name === 'k') S.k = t.value;
  else return;
  update();
});
$('#swap').addEventListener('click', () => { S = { ...S, a: S.b, b: S.a, ha: S.hb, hb: S.ha, ca: S.cb, cb: S.ca }; buildForm(); update(); });
$('#reset').addEventListener('click', () => { S = { ...DEFAULTS }; buildForm(); update(); });
$('#files').addEventListener('change', e => { readFiles(e.target.files); e.target.value = ''; });
const drop = $('#drop');
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', () => drop.classList.remove('over'));
// Files dropped anywhere are read, not opened by the browser; dragged text (a map link, coordinates) drops as usual.
const hasFiles = e => !!e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', e => { const f = e.dataTransfer && e.dataTransfer.files; if (f && f.length) { e.preventDefault(); readFiles(f); } });
// Open sea and Try again rebuild the list they sit in: the keyboard focus goes on to the next cell's button, or to the
// terrain status when none is left, not back to the top of the page.
$('#tstatus').addEventListener('click', e => {
  if (!(e.target && e.target.dataset && e.target.dataset.retry !== undefined)) return;
  update();
  ($$('#tstatus [data-retry]')[0] || $('#tstatus')).focus();
});
$('#cells').addEventListener('click', e => {
  const c = e.target && e.target.dataset && e.target.dataset.sea;
  if (!c) return;
  const i = $$('#cells [data-sea]').findIndex(b => b.dataset.sea === c);
  TS.addSea(c);
  update();
  const left = $$('#cells [data-sea]');
  (left[Math.max(i, 0)] || left[left.length - 1] || $('#tstatus')).focus();
});
addEventListener('hashchange', () => { S = readState(location.hash); buildForm(); update(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); update(); });

RH.applyDict(D);
buildForm();
update();

}
