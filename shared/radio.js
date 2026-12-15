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
