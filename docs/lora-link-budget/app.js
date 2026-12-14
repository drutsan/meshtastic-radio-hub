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

// code, enum, start, end, duty %, power dBm, profile, default preset, override slot, wide LoRa, label, flags
const R = (code, n, a, b, duty, pow, prof, def, slot, label, x = {}) => ({ code, n, a, b, duty, pow, prof, def, slot, label, ...x });
const REGIONS = [
  R('EU_868', 3, 869.4, 869.65, 10, 27, 'EU868', 'LONG_FAST', 0, L('Ukraine, EU, UK and most of Europe', 'Украина, ЕС, Великобритания и большая часть Европы', 'Україна, ЄС, Велика Британія й більша частина Європи')),
  R('EU_433', 2, 433, 434, 10, 10, 'STD', 'LONG_FAST', 0, L('Europe, 433 MHz meshes', 'Европа, сети на 433 МГц', 'Європа, мережі на 433 МГц')),
  R('RU', 9, 868.7, 869.2, 100, 20, 'STD', 'LONG_FAST', 0, L('Russia', 'Россия', 'Росія')),
  R('UA_433', 14, 433, 434.7, 10, 10, 'STD', 'LONG_FAST', 0, L('Ukraine, 433 MHz', 'Украина, 433 МГц', 'Україна, 433 МГц')),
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
  R('SG_923', 18, 917, 925, 100, 20, 'STD', 'LONG_FAST', 0, L('Singapore', 'Сингапур', 'Сингапур')),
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
// The hub's default: Ukraine. Firmware 2.8 puts Ukraine's 868 MHz nodes on EU_868 (UA_868 was removed).
const DEFAULT_REGION = 'EU_868';
const REGION = Object.fromEntries(REGIONS.map(r => [r.code, r]));
const REGION_BY_N = Object.fromEntries(REGIONS.map(r => [r.n, r]));
// Codes a channel link can carry that are not in the table above
const OLD_REGIONS = { 0: 'UNSET', 30: 'EU_874', 31: 'EU_917' };

// Bandwidth codes used by custom LoRa settings (MeshRadio.h bwCodeToKHz)
const BW_CODES = { 8: 7.8, 10: 10.4, 16: 15.6, 21: 20.8, 31: 31.25, 42: 41.7, 62: 62.5, 200: 203.125, 400: 406.25, 800: 812.5, 1600: 1625 };
const bwCodeToKHz = c => BW_CODES[c] ?? c;

function presetParams(key, region) {
  const p = PRESETS[key];
  if (!p) return null;
  const [bw, sf, cr] = p.p;
  return { bw: region && region.wide && p.wide ? p.wide : bw, sf, cr };
}
const regionPresets = (r, fw) => fw === '27' ? STD.filter(k => !PRESETS[k].since) : PROFILES[r.prof][0];
const regionsFor = fw => REGIONS.filter(r => fw === '27' ? !r.since : !r.only27);

// djb2 over the UTF-8 bytes, as RadioInterface.cpp hash()
function djb2(str) {
  let h = 5381;
  for (const c of new TextEncoder().encode(str)) h = (Math.imul(h, 33) + c) >>> 0;
  return h;
}

// Frequency slots, same arithmetic as the firmware, in 32-bit floats like the C code.
// 2.8+: RadioInterface::frequencySlotCount / resolveFrequencySlot / applyModemConfig.
// 2.7:  numChannels = floor(span / bw), slot = (channel_num ? channel_num - 1 : hash) % numChannels.
// cfg: { fw: '28'|'27', region, usePreset, preset, bw, sf, cr, channelNum, overrideFreq, offset, name }
const f32 = Math.fround;
function radioPlan(cfg) {
  const r = REGION[cfg.region];
  const v27 = cfg.fw === '27';
  const [, spacing, padding] = v27 ? [null, 0, 0] : PROFILES[r.prof];
  let params = cfg.usePreset ? presetParams(cfg.preset, r) : { bw: cfg.bw, sf: cfg.sf, cr: cfg.cr };
  let bwClamped = false;
  const span = f32(f32(r.b) - f32(r.a));
  const edges = f32(spacing + padding * 2);
  if (!v27 && !cfg.usePreset && span < edges + params.bw / 1000) {
    params = { ...params, bw: presetParams(r.def, r).bw };
    bwClamped = true;
  }
  const width = f32(edges + f32(params.bw / 1000));
  const count = v27 ? Math.floor(f32(span / width)) : Math.round(f32(f32(span + spacing) / width));
  const presetName = cfg.usePreset ? PRESETS[cfg.preset].name : 'Custom';
  const name = cfg.name || presetName;
  let slot, how;
  const pinnedBad = !v27 && cfg.channelNum > count;
  if (!count) { slot = 1; how = 'none'; }
  else if (v27) {
    slot = ((cfg.channelNum ? cfg.channelNum - 1 : djb2(name)) % count) + 1;
    how = cfg.channelNum ? 'pinned' : cfg.name ? 'name' : 'preset';
  } else if (cfg.channelNum > 0 && cfg.channelNum <= count) { slot = cfg.channelNum; how = 'pinned'; }
  else if (r.slot > 0 && r.slot <= count) { slot = r.slot; how = 'region'; }
  else { slot = (djb2(name) % count) + 1; how = cfg.name ? 'name' : 'preset'; }
  const centre = r.a + params.bw / 2000 + padding + (slot - 1) * width;
  const freq = (cfg.overrideFreq > 0 ? cfg.overrideFreq : centre) + (cfg.offset || 0);
  // Upper edge of the top slot's occupied bandwidth past the band end, in MHz (round() can add a slot that sticks out)
  const overhang = count ? Math.max(0, r.a + padding + (count - 1) * width + params.bw / 1000 - r.b) : 0;
  return { r, params, bwClamped, width, count, slot, how, pinnedBad, name, presetName, freq, centre, padding, spacing, overridden: cfg.overrideFreq > 0, overhang };
}

// Time on air: RadioInterface::computeTimeOnAirMsec (explicit header, CRC on, LDRO above 16 ms symbols)
function airtime(plBytes, { bw, sf, cr }, wide = false) {
  const preamble = wide ? 12 : 16;
  const tSym = (2 ** sf) / (bw * 1000);
  const ldro = tSym > 16e-3;
  const tPre = (preamble + 4.25) * tSym;
  const nPay = 8 + Math.max(Math.ceil((8 * plBytes - 4 * sf + 28 + 16) / (4 * (sf - 2 * (ldro ? 1 : 0)))) * cr, 0);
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

// Link budget page
const { T, $, $$, esc, fmt } = RH;
const D = {
  setH: L('The link', 'Радиолиния', 'Радіолінія'),
  region: L('Region', 'Регион', 'Регіон'), preset: L('Preset', 'Пресет', 'Пресет'), freq: L('Frequency, MHz', 'Частота, МГц', 'Частота, МГц'),
  chip: L('Radio chip', 'Радиочип', 'Радіочип'), sensIn: L('Receiver sensitivity, dBm', 'Чувствительность приёмника, дБм', 'Чутливість приймача, дБм'),
  tx: L('Transmit power, dBm', 'Мощность передатчика, дБм', 'Потужність передавача, дБм'),
  sideA: L('Node A', 'Узел A', 'Вузол A'), sideB: L('Node B', 'Узел B', 'Вузол B'),
  gain: L('Antenna gain, dBi', 'Усиление антенны, дБи', 'Підсилення антени, дБі'), height: L('Height above ground, m', 'Высота над землёй, м', 'Висота над землею, м'),
  cable: L('Cable', 'Кабель', 'Кабель'), len: L('Cable length, m', 'Длина кабеля, м', 'Довжина кабелю, м'), conn: L('Connector pairs', 'Пар разъёмов', 'Пар роз’ємів'),
  dist: L('Distance between them, km', 'Расстояние между ними, км', 'Відстань між ними, км'),
  reset: L('Reset to defaults', 'Сбросить', 'Скинути'),
  rangeH: L('Range', 'Дальность', 'Дальність'),
  pathH: L('Path and Fresnel zone', 'Трасса и зона Френеля', 'Траса й зона Френеля'),
  terrLink: L('Check a real path over terrain in the path profile', 'Проверить реальную трассу по рельефу в профиле трассы', 'Перевірити реальну трасу за рельєфом у профілі траси'),
  pathHint: L('Flat ground with the curve of the Earth (k = 4/3), not real terrain. Heights are stretched so you can see the zone; the shaded shape is the first Fresnel zone and the dashed line is 60% of it, the part that should stay clear.', 'Ровная земля с учётом кривизны Земли (k = 4/3), без реального рельефа. Высоты растянуты, чтобы зону было видно; заливка — первая зона Френеля, пунктир — её 60%, которые должны быть свободны.', 'Рівна земля з урахуванням кривини Землі (k = 4/3), без реального рельєфу. Висоти розтягнуто, щоб зону було видно; заливка — перша зона Френеля, пунктир — її 60%, які мають лишатися вільними.'),
  cmpHint: L('Same antennas, cables and distance. Each step to a slower preset buys about 2.5 dB of margin and costs more time on air.', 'Те же антенны, кабели и расстояние. Каждый шаг к более медленному пресету даёт около 2,5 дБ запаса и стоит больше времени в эфире.', 'Ті самі антени, кабелі й відстань. Кожен крок до повільнішого пресету дає близько 2,5 дБ запасу й коштує більше часу в ефірі.'),
  coaxHint: L('Loss of common coax at the frequency above. Thin cable eats range fast: every 6 dB lost halves the free-space distance.', 'Потери распространённых кабелей на частоте выше. Тонкий кабель быстро съедает дальность: каждые потерянные 6 дБ вдвое сокращают дальность в свободном пространстве.', 'Втрати поширених кабелів на вказаній вище частоті. Тонкий кабель швидко з’їдає дальність: кожні втрачені 6 дБ удвічі скорочують дальність у вільному просторі.'),
  ab1h: L('How it is calculated', 'Как считается', 'Як обчислюється'),
  ab1: L('Link budget = transmit power + both antenna gains − cable and connector losses − receiver sensitivity. Free-space path loss = 32.45 + 20·log10(km) + 20·log10(MHz). Radio horizon = 4.12·(√h1 + √h2) km with heights in metres (ITU-R P.526, k = 4/3). First Fresnel zone radius = 17.32·√(d1·d2 / (f·d)) m with f in GHz and d in km (ITU-R P.530); keep at least 60% of it clear. Free space is the best case: trees, buildings and hills add tens of decibels, so use a terrain tool for real paths.', 'Энергетика линии = мощность передатчика + усиление обеих антенн − потери в кабелях и разъёмах − чувствительность приёмника. Потери в свободном пространстве = 32,45 + 20·lg(км) + 20·lg(МГц). Радиогоризонт = 4,12·(√h1 + √h2) км при высотах в метрах (МСЭ-R P.526, k = 4/3). Радиус первой зоны Френеля = 17,32·√(d1·d2 / (f·d)) м при f в ГГц и d в км (МСЭ-R P.530); свободными должны быть хотя бы 60%. Свободное пространство — лучший случай: деревья, дома и холмы добавляют десятки децибел, поэтому для реальных трасс нужен расчёт по рельефу.', 'Енергетика лінії = потужність передавача + підсилення обох антен − втрати в кабелях і роз’ємах − чутливість приймача. Втрати у вільному просторі = 32,45 + 20·lg(км) + 20·lg(МГц). Радіогоризонт = 4,12·(√h1 + √h2) км для висот у метрах (МСЕ-R P.526, k = 4/3). Радіус першої зони Френеля = 17,32·√(d1·d2 / (f·d)) м для f у ГГц і d у км (МСЕ-R P.530); вільними мають бути щонайменше 60%. Вільний простір — найкращий випадок: дерева, будинки й пагорби додають десятки децибел, тому для реальних трас потрібен розрахунок за рельєфом.'),
  ab2h: L('Sources', 'Источники', 'Джерела'),
  ab2: L('Sensitivity: Semtech SX1261/2 datasheet Rev 2.1 (SF7 and SF12 points, boosted receive gain, which Meshtastic turns on by default in NodeDB.cpp), SX1276 datasheet Rev 4 (863–1020 MHz table), LR1110 Rev 1.3 and LR1121 Rev 2.0; between the published points the figure is interpolated at 2.5 dB per spreading factor. Cable: Times Microwave LMR datasheets, Belden RG tables, typical reference figures for РК cables. Connectors: 0.15 dB per mated pair, the N-type maximum (Amphenol RF); SMA is lower, a U.FL pair up to 0.24 dB (TE).', 'Чувствительность: даташит Semtech SX1261/2 Rev 2.1 (точки SF7 и SF12, усиленное усиление приёма, которое Meshtastic включает по умолчанию в NodeDB.cpp), даташит SX1276 Rev 4 (таблица 863–1020 МГц), LR1110 Rev 1.3 и LR1121 Rev 2.0; между опубликованными точками значение интерполируется по 2,5 дБ на шаг SF. Кабели: даташиты Times Microwave LMR, таблицы Belden для RG, типовые справочные значения для РК. Разъёмы: 0,15 дБ на пару — максимум для N (Amphenol RF); у SMA меньше, у пары U.FL до 0,24 дБ (TE).', 'Чутливість: даташит Semtech SX1261/2 Rev 2.1 (точки SF7 і SF12, підвищене підсилення приймача, яке Meshtastic вмикає за замовчуванням у NodeDB.cpp), даташит SX1276 Rev 4 (таблиця 863–1020 МГц), LR1110 Rev 1.3 і LR1121 Rev 2.0; між опублікованими точками значення інтерполюється по 2,5 дБ на крок SF. Кабелі: даташити Times Microwave LMR, таблиці Belden для RG, типові довідкові значення для РК. Роз’єми: 0,15 дБ на пару — максимум для N (Amphenol RF); у SMA менше, у пари U.FL до 0,24 дБ (TE).'),
};

// Receiver sensitivity, dBm. [SF7, SF12] per bandwidth from the datasheets, or a full SF table for SX1276.
const CHIPS = {
  sx126x: { name: L('SX1262 / SX1268, boosted receive gain (Meshtastic default)', 'SX1262 / SX1268, усиленный приём (по умолчанию в Meshtastic)', 'SX1262 / SX1268, посилене приймання (за замовчуванням у Meshtastic)'), tab: { 10.4: [-134, -148], 125: [-124, -137], 250: [-121, -134], 500: [-117, -129] }, off: 0 },
  sx126x_ps: { name: L('SX1262 / SX1268, power-saving receive gain', 'SX1262 / SX1268, экономичный режим приёма', 'SX1262 / SX1268, економний режим приймання'), tab: { 10.4: [-134, -148], 125: [-124, -137], 250: [-121, -134], 500: [-117, -129] }, off: 4 },
  sx127x: { name: L('SX1276 / SX1278 (older boards, RFM95, Ra-01)', 'SX1276 / SX1278 (старые платы, RFM95, Ra-01)', 'SX1276 / SX1278 (старі плати, RFM95, Ra-01)'), full: {
    62.5: [-121, -126, -129, -132, -135, -137, -139], 125: [-118, -123, -126, -129, -132, -133, -136],
    250: [-115, -120, -123, -125, -128, -130, -133], 500: [-111, -116, -119, -122, -125, -128, -130] } },
  lr11xx: { name: L('LR1110 / LR1121, boosted receive gain', 'LR1110 / LR1121, усиленный приём', 'LR1110 / LR1121, посилене приймання'), tab: { 62.5: [-130, -144], 125: [-127, -141], 250: [-124, -138], 500: [-121, -134] }, off: 0 },
  custom: { name: L('Other: type the sensitivity', 'Другой: ввести чувствительность', 'Інший: ввести чутливість') },
};
function sensitivity(chip, bw, sf) {
  const c = CHIPS[chip];
  const src = c.full || c.tab;
  const bws = Object.keys(src).map(Number);
  const b0 = bws.reduce((a, b) => Math.abs(Math.log(b / bw)) < Math.abs(Math.log(a / bw)) ? b : a);
  let v;
  if (c.full) { const row = src[b0]; v = sf >= 6 ? row[Math.min(sf, 12) - 6] : row[0] + 2.5 * (6 - sf); }
  else { const [a7, a12] = src[b0]; v = sf >= 7 ? a7 + (a12 - a7) * (Math.min(sf, 12) - 7) / 5 : a7 + 2.5 * (7 - sf); }
  return v + 10 * Math.log10(bw / b0) + (c.off || 0);
}
const CONN_DB = 0.15;
const fspl = (km, f) => 32.45 + 20 * Math.log10(km) + 20 * Math.log10(f);
const fsRange = (budget, f) => 10 ** ((budget - 32.45 - 20 * Math.log10(f)) / 20);
const horizon = (h1, h2) => 4.12 * (Math.sqrt(h1) + Math.sqrt(h2));
const bulge = (d1, d2) => d1 * d2 / (12.742 * 4 / 3);
const fresnel = (d1, d2, f) => 17.32 * Math.sqrt(d1 * d2 / ((f / 1000) * (d1 + d2)));

const REGS = regionsFor('28').filter(r => r.b < 1000);
const regDefault = code => radioPlan({ fw: '28', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' });
const defRegion = DEFAULT_REGION;
const DEFAULTS = { r: defRegion, p: '', f: 0, chip: 'sx126x', sens: -130, tx: 22, ga: 2, gb: 2, ha: 2, hb: 10, ca: '', cb: '', la: 0, lb: 0, na: 0, nb: 0, d: 5, tl: null };
const S = { ...DEFAULTS };
function fixDefaults() {
  const r = REGION[S.r];
  if (!regionPresets(r, '28').includes(S.p)) S.p = r.def;
  if (!S.f) S.f = +regDefault(S.r).freq.toFixed(3);
}
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  Object.assign(S, DEFAULTS);
  if (REGS.some(r => r.code === q.get('r'))) S.r = q.get('r');
  if (PRESETS[q.get('p')]) S.p = q.get('p');
  if (CHIPS[q.get('chip')]) S.chip = q.get('chip');
  for (const k of ['ca', 'cb']) if (q.has(k) && (q.get(k) === '' || COAX.some(c => c.name === q.get(k)))) S[k] = q.get(k);
  const lim = { f: [137, 1000], sens: [-160, -80], tx: [0, 36], ga: [-10, 20], gb: [-10, 20], ha: [0.5, 500], hb: [0.5, 500], la: [0, 200], lb: [0, 200], na: [0, 10], nb: [0, 10], d: [0.05, 500] };
  for (const [k, [lo, hi]] of Object.entries(lim)) { const v = +q.get(k); if (q.has(k) && q.get(k) !== '' && isFinite(v) && v >= lo && v <= hi) S[k] = v; }
  // Terrain loss handed over by the path profile (dB); it only holds for the distance, heights and frequency it came with.
  const tl = q.get('tl');
  if (tl !== null && tl !== '' && isFinite(+tl) && +tl >= 0 && +tl <= 60) S.tl = +tl;
  if (!q.has('tx')) S.tx = Math.min(REGION[S.r].pow, 22);
  fixDefaults();
}
readHash();

const dB = v => `${fmt(v, 1)} ${T(L('dB', 'дБ', 'дБ'))}`;
const dBm = v => `${fmt(v, 1)} ${T(L('dBm', 'дБм', 'дБм'))}`;
const km = v => v >= 100 ? `${fmt(v, 0)} ${T(L('km', 'км', 'км'))}` : v >= 10 ? `${fmt(v, 1)} ${T(L('km', 'км', 'км'))}` : v >= 1 ? `${fmt(v, 2)} ${T(L('km', 'км', 'км'))}` : `${fmt(v * 1000, 0)} ${T(L('m', 'м', 'м'))}`;
const m = v => `${fmt(v, v < 10 ? 1 : 0)} ${T(L('m', 'м', 'м'))}`;
const mW = dbm => { const w = 10 ** (dbm / 10); return w >= 1000 ? `${fmt(w / 1000, 2)} ${T(L('W', 'Вт', 'Вт'))}` : `${fmt(w, w < 10 ? 1 : 0)} ${T(L('mW', 'мВт', 'мВт'))}`; };
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;
const stats = list => list.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');

function sideLoss(cable, len, pairs) {
  const c = COAX.find(x => x.name === cable);
  return (c ? coaxLoss(c, S.f) * len / 100 : 0) + pairs * CONN_DB;
}
function calc(presetKey = S.p) {
  const pp = presetParams(presetKey, REGION[S.r]);
  const sens = S.chip === 'custom' ? S.sens : sensitivity(S.chip, pp.bw, pp.sf);
  const lossA = sideLoss(S.ca, S.la, S.na), lossB = sideLoss(S.cb, S.lb, S.nb);
  const eirp = S.tx + S.ga - lossA;
  const budget = eirp + S.gb - lossB - sens;
  const pl = fspl(S.d, S.f) + (S.tl ?? 0);
  return { pp, sens, lossA, lossB, eirp, budget, pl, margin: budget - pl, fs0: fsRange(budget, S.f), fs10: fsRange(budget - 10, S.f) };
}

function render() {
  const c = calc(), reg = REGION[S.r];
  $('#sensNote').textContent = T(L(`${PRESETS[S.p].name}: ${fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0)} kHz, SF${c.pp.sf} → sensitivity ${fmt(c.sens, 1)} dBm`, `${PRESETS[S.p].name}: ${fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0)} кГц, SF${c.pp.sf} → чувствительность ${fmt(c.sens, 1)} дБм`, `${PRESETS[S.p].name}: ${fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0)} кГц, SF${c.pp.sf} → чутливість ${fmt(c.sens, 1)} дБм`));
  $('#customSens').hidden = S.chip !== 'custom';
  $('#txNote').textContent = T(L(`Firmware cap in ${reg.code}: ${reg.pow} dBm. Most SX1262 boards top out at 22 dBm; boards with an extra amplifier go higher.`, `Предел прошивки в ${reg.code}: ${reg.pow} дБм. Большинство плат на SX1262 выдают максимум 22 дБм; платы с дополнительным усилителем — больше.`, `Обмеження прошивки в ${reg.code}: ${reg.pow} дБм. Більшість плат на SX1262 видають максимум 22 дБм; плати з додатковим підсилювачем — більше.`));
  // Margin
  $('#marginH').textContent = S.tl !== null ? T(L(`Margin at ${km(S.d)}, terrain included`, `Запас на ${km(S.d)} с учётом рельефа`, `Запас на ${km(S.d)} з урахуванням рельєфу`))
    : T(L(`Margin at ${km(S.d)}, free space`, `Запас на ${km(S.d)}, свободное пространство`, `Запас на ${km(S.d)}, вільний простір`));
  $('#margin').innerHTML = `${c.margin > 0 ? '+' : ''}${fmt(c.margin, 1)}<small>${T(L('dB', 'дБ', 'дБ'))}</small>`;
  const terr = S.tl !== null;
  const v = terr && c.margin < 20 ? (
    c.margin >= 10 ? ['ok', L('<b>Good margin, terrain included.</b> Trees, walls or buildings near the antennas can still eat some of it.', '<b>Хороший запас с учётом рельефа.</b> Деревья, стены или дома возле антенн ещё могут съесть его часть.', '<b>Добрий запас з урахуванням рельєфу.</b> Дерева, стіни чи будинки біля антен ще можуть з’їсти його частину.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin, terrain included.</b> Fading, trees or buildings near the antennas will drop packets.', '<b>Запас мал даже с учётом рельефа.</b> Замирания, деревья или дома возле антенн будут терять пакеты.', '<b>Запас малий навіть з урахуванням рельєфу.</b> Через завмирання, дерева чи будинки біля антен губитимуться пакети.')]
    : ['bad', L(`<b>Out of reach over this terrain.</b> The terrain costs ${dB(S.tl)} here. Raise an antenna (the path profile shows how much), put a relay on high ground, or use more antenna gain or a slower preset.`, `<b>Не достаёт через этот рельеф.</b> Рельеф отнимает здесь ${dB(S.tl)}. Поднимите антенну (профиль трассы покажет, насколько), поставьте ретранслятор на возвышенности или возьмите антенны с большим усилением или более медленный пресет.`, `<b>Через цей рельєф не дістає.</b> Рельєф забирає тут ${dB(S.tl)}. Підніміть антену (профіль траси покаже, наскільки), поставте ретранслятор на височині або візьміть антени з більшим підсиленням чи повільніший пресет.`)])
    : c.margin >= 20 ? ['ok', L('<b>Plenty of margin.</b> Enough to ride through fading, rain and some foliage on this path.', '<b>Запас большой.</b> Хватит, чтобы пережить замирания, дождь и немного листвы на трассе.', '<b>Запас великий.</b> Вистачить, щоб пережити завмирання, дощ і трохи листя на трасі.')]
    : c.margin >= 10 ? ['ok', L('<b>Good on a clear line of sight.</b> Trees, walls or a hill in the path can still eat this margin.', '<b>Хорошо при прямой видимости.</b> Деревья, стены или холм на трассе могут съесть этот запас.', '<b>Добре за прямої видимості.</b> Дерева, стіни чи пагорб на трасі можуть з’їсти цей запас.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin.</b> It should work on a perfectly clear path, but fading and obstacles will drop packets.', '<b>Запас мал.</b> На идеально чистой трассе должно работать, но замирания и препятствия будут терять пакеты.', '<b>Запас малий.</b> На ідеально чистій трасі має працювати, але через завмирання й перешкоди губитимуться пакети.')]
    : ['bad', L('<b>Out of reach even in free space.</b> Use higher antennas with more gain, shorter or thicker cable, or a slower preset.', '<b>Не достаёт даже в свободном пространстве.</b> Поднимите антенны и возьмите с большим усилением, укоротите или утолстите кабель, или выберите более медленный пресет.', '<b>Не дістає навіть у вільному просторі.</b> Підніміть антени й поставте з більшим підсиленням, укоротіть кабель або візьміть товщий, або виберіть повільніший пресет.')];
  const pi = pathInfo();
  $('#verdict').innerHTML = callout(v[0], T(v[1])) + (S.tl === null && c.margin >= 0 && (pi.worst < 0.6 || S.d > horizon(S.ha, S.hb))
    ? callout('warn', T(L('This assumes a clear path. Here the antennas are too low for the distance, so expect much less: see the path below.', 'Это при свободной трассе. Здесь антенны слишком низко для такого расстояния, так что реальный запас будет намного меньше: см. трассу ниже.', 'Це для вільної траси. Тут антени надто низько для такої відстані, тож реальний запас буде значно менший: див. трасу нижче.'))) : '');
  $('#bstats').innerHTML = stats([
    [L('Link budget', 'Энергетика линии', 'Енергетика лінії'), dB(c.budget)],
    [L('Path loss at this distance', 'Потери на трассе', 'Втрати на трасі'), dB(c.pl)],
    ...(S.tl !== null ? [[L('Terrain, from the path profile', 'Рельеф, из профиля трассы', 'Рельєф, з профілю траси'), dB(S.tl)]] : []),
    [L('Sensitivity', 'Чувствительность', 'Чутливість'), dBm(c.sens)],
    [L('EIRP of node A', 'ЭИИМ узла A', 'ЕІВП вузла A'), `${dBm(c.eirp)} · ${mW(c.eirp)}`],
    [L('ERP of node A', 'ЭИМ узла A', 'ЕВП вузла A'), `${dBm(c.eirp - 2.15)} · ${mW(c.eirp - 2.15)}`],
    [L('Cable and connectors', 'Кабели и разъёмы', 'Кабелі й роз’єми'), `A ${dB(c.lossA)} · B ${dB(c.lossB)}`],
  ]);
  // Range
  const hz = horizon(S.ha, S.hb);
  const flat = S.tl === null;
  const lim = flat ? Math.min(hz, c.fs10) : c.fs10;
  $('#range').innerHTML = `${km(lim).replace(/ (\S+)$/, '<small>$1</small>')}`;
  $('#rangeLbl').textContent = flat && hz < c.fs10 ? T(L('Limited by the radio horizon for these antenna heights.', 'Ограничено радиогоризонтом для этих высот антенн.', 'Обмежено радіогоризонтом для цих висот антен.')) : T(L('Free-space range with 10 dB in reserve.', 'Дальность в свободном пространстве с запасом 10 дБ.', 'Дальність у вільному просторі із запасом 10 дБ.'));
  $('#rstats').innerHTML = stats([
    ...(flat ? [[L('Radio horizon', 'Радиогоризонт', 'Радіогоризонт'), km(hz)]] : []),
    [L('Free space, 10 dB reserve', 'Своб. пространство, запас 10 дБ', 'Вільний простір, запас 10 дБ'), km(c.fs10)],
    [L('Free space, no reserve', 'Своб. пространство, без запаса', 'Вільний простір, без запасу'), km(c.fs0)],
  ]);
  const rn = [];
  if (!flat) rn.push(callout('ok', T(L('<b>Your path was checked over real terrain</b> in the path profile, so the flat-ground radio horizon does not apply to it.', '<b>Ваша трасса проверена по реальному рельефу</b> в профиле трассы, поэтому радиогоризонт над ровной землёй к ней не относится.', '<b>Вашу трасу перевірено за реальним рельєфом</b> у профілі траси, тож радіогоризонт над рівною землею її не стосується.'))));
  if (flat && c.fs10 > hz) rn.push(callout('', T(L(`<b>The Earth gets in the way first.</b> On a clear path the signal could reach ${km(c.fs10)}, but from ${m(S.ha)} and ${m(S.hb)} the two antennas lose sight of each other after ${km(hz)}. Height matters more than power: raising the lower antenna is the cheapest upgrade.`, `<b>Раньше мешает Земля.</b> На чистой трассе сигнал дошёл бы на ${km(c.fs10)}, но с высот ${m(S.ha)} и ${m(S.hb)} антенны теряют друг друга из виду через ${km(hz)}. Высота важнее мощности: поднять нижнюю антенну — самое дешёвое улучшение.`, `<b>Спершу заважає Земля.</b> На чистій трасі сигнал дійшов би на ${km(c.fs10)}, але з висот ${m(S.ha)} і ${m(S.hb)} антени втрачають одна одну з поля зору через ${km(hz)}. Висота важливіша за потужність: підняти нижню антену — найдешевше покращення.`))));
  rn.push(callout('warn', T(L('Free space is the best case. In a town or forest, expect a few kilometres between handhelds at street level; mountain tops and tall masts make the long records.', 'Свободное пространство — лучший случай. В городе или лесу между носимыми узлами на уровне улицы ждите несколько километров; рекорды дальности ставят с вершин гор и высоких мачт.', 'Вільний простір — найкращий випадок. У місті чи лісі між портативними вузлами на рівні вулиці розраховуйте на кілька кілометрів; рекорди дальності ставлять із вершин гір і високих щогл.'))));
  $('#rnotes').innerHTML = rn.join('');
  renderPath();
  renderCmp();
  renderCoax();
  save();
}

function pathInfo() {
  let worst = Infinity;
  for (let i = 1; i < 60; i++) {
    const x = S.d * i / 60;
    worst = Math.min(worst, (S.ha + (S.hb - S.ha) * i / 60 - bulge(x, S.d - x)) / fresnel(x, S.d - x, S.f));
  }
  return { worst };
}
function renderPath() {
  const d = S.d, f = S.f, h1 = S.ha, h2 = S.hb;
  const N = 60, pts = [];
  let worst = { r: Infinity, x: d / 2 };
  for (let i = 0; i <= N; i++) {
    const x = d * i / N, g = bulge(x, d - x), los = h1 + (h2 - h1) * i / N, F = fresnel(x, d - x, f);
    pts.push({ x, g, los, F });
    if (i > 0 && i < N) { const r = (los - g) / F; if (r < worst.r) worst = { r, x }; }
  }
  const bm = bulge(d / 2, d / 2), F1 = fresnel(d / 2, d / 2, f);
  const need = bm + 0.6 * F1;
  const top = Math.max(h1, h2, ...pts.map(p => p.los + p.F)) * 1.12;
  const bot = Math.min(0, ...pts.map(p => p.los - p.F));
  const X = x => 40 + x / d * 920, Y = h => 230 - (h - bot) / (top - bot) * 210;
  const poly = a => a.map(p => `${X(p.x).toFixed(1)},${Y(p.h).toFixed(1)}`).join(' ');
  const ground = poly([{ x: 0, h: bot }, ...pts.map(p => ({ x: p.x, h: p.g })), { x: d, h: bot }]);
  const zone = poly([...pts.map(p => ({ x: p.x, h: p.los + p.F })), ...pts.slice().reverse().map(p => ({ x: p.x, h: p.los - p.F }))]);
  const sixty = poly(pts.map(p => ({ x: p.x, h: p.los - 0.6 * p.F })));
  const blocked = worst.r < 0.6;
  $('#profile').innerHTML = `<svg viewBox="0 0 1000 250" role="img" aria-label="${esc(T(L('Path profile', 'Профиль трассы', 'Профіль траси')))}">
    <polygon class="zone${blocked ? ' bad' : ''}" points="${zone}"/><polyline class="sixty" points="${sixty}"/>
    <polygon class="ground" points="${ground}"/>
    <line class="los" x1="${X(0)}" y1="${Y(h1)}" x2="${X(d)}" y2="${Y(h2)}"/>
    <line class="mast" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(h1)}"/><line class="mast" x1="${X(d)}" y1="${Y(0)}" x2="${X(d)}" y2="${Y(h2)}"/>
    <circle class="node" cx="${X(0)}" cy="${Y(h1)}" r="6"/><circle class="node" cx="${X(d)}" cy="${Y(h2)}" r="6"/>
    <text x="${X(0) + 12}" y="${Y(h1) - 8}">A · ${esc(m(h1))}</text><text x="${X(d) - 12}" y="${Y(h2) - 8}" text-anchor="end">B · ${esc(m(h2))}</text>
    <text x="500" y="246" text-anchor="middle">${esc(km(d))}</text></svg>`;
  $('#pstats').innerHTML = stats([
    [L('Fresnel radius at midpoint', 'Радиус зоны Френеля посередине', 'Радіус зони Френеля посередині'), m(F1)],
    [L('60% of it', '60% от него', '60% від нього'), m(0.6 * F1)],
    [L('Earth bulge at midpoint', 'Выпуклость Земли посередине', 'Опуклість Землі посередині'), m(bm)],
    [L('Worst clearance', 'Худший просвет', 'Найгірший просвіт'), worst.r >= 1 ? T(L('full zone clear', 'зона свободна полностью', 'зона повністю вільна')) : `${fmt(Math.max(worst.r, -9.99) * 100, 0)}% ${T(L('of the zone', 'зоны', 'зони'))}`],
  ]);
  $('#pathHint').textContent = T(S.tl === null ? D.pathHint : L('Flat ground with the curve of the Earth (k = 4/3). The path profile drew this path over the real ground; this picture is only the flat-ground reference.', 'Ровная земля с учётом кривизны Земли (k = 4/3). Профиль трассы построил эту трассу по реальному рельефу; эта картинка — только сравнение с ровной землёй.', 'Рівна земля з урахуванням кривини Землі (k = 4/3). Профіль траси побудував цю трасу за реальним рельєфом; ця картинка — лише порівняння з рівною землею.'));
  if (S.tl !== null) {
    const link = `<a href="../lora-path-profile/">${esc(T(L('path profile', 'профиле трассы', 'профілі траси')))}</a>`;
    $('#pnotes').innerHTML = S.tl > 0
      ? callout('warn', T(L(`<b>Terrain checked in the ${link}.</b> Its knife-edge estimate, ${dB(S.tl)}, is in the path loss above. Change the distance, a height or the frequency here and it no longer applies.`, `<b>Рельеф проверен в ${link}.</b> Оценка потерь на препятствии, ${dB(S.tl)}, уже входит в потери на трассе выше. Если изменить здесь расстояние, высоту или частоту, она перестаёт действовать.`, `<b>Рельєф перевірено в ${link}.</b> Оцінка втрат на перешкоді, ${dB(S.tl)}, уже входить у втрати на трасі вище. Якщо змінити тут відстань, висоту чи частоту, вона перестає діяти.`)))
      : callout('ok', T(L(`<b>Terrain checked in the ${link}.</b> No obstacle loss over the real ground for these heights, so the flat-ground warnings do not apply.`, `<b>Рельеф проверен в ${link}.</b> Для этих высот препятствия на реальном рельефе не добавляют потерь, так что предупреждения для ровной земли не нужны.`, `<b>Рельєф перевірено в ${link}.</b> Для цих висот перешкоди на реальному рельєфі не додають втрат, тож попередження для рівної землі не потрібні.`)));
    return;
  }
  const pn = [];
  if (S.d > horizon(h1, h2)) pn.push(callout('bad', T(L(`<b>Beyond the radio horizon.</b> At ${km(d)} the Earth itself blocks the straight path between ${m(h1)} and ${m(h2)}.`, `<b>За радиогоризонтом.</b> На ${km(d)} прямую трассу между ${m(h1)} и ${m(h2)} закрывает сама Земля.`, `<b>За радіогоризонтом.</b> На ${km(d)} пряму трасу між ${m(h1)} і ${m(h2)} закриває сама Земля.`))));
  if (blocked) pn.push(callout('warn', T(L(`<b>The Fresnel zone touches the ground.</b> Even over flat land the signal loses several decibels. Antennas at about ${m(need)} or more at both ends keep 60% of the zone clear over this distance.`, `<b>Зона Френеля касается земли.</b> Даже над ровной местностью сигнал теряет несколько децибел. Антенны на высоте около ${m(need)} и выше с обеих сторон оставят свободными 60% зоны на этом расстоянии.`, `<b>Зона Френеля торкається землі.</b> Навіть над рівною місцевістю сигнал втрачає кілька децибел. Антени на висоті близько ${m(need)} і вище з обох боків залишать вільними 60% зони на цій відстані.`))));
  else pn.push(callout('ok', T(L(`<b>Clear over flat ground.</b> At least 60% of the first Fresnel zone stays above the ground. Real obstacles — roofs, trees, hills — must also stay below the dashed line.`, `<b>Над ровной землёй трасса свободна.</b> Не меньше 60% первой зоны Френеля остаётся над землёй. Реальные препятствия — крыши, деревья, холмы — тоже должны быть ниже пунктира.`, `<b>Над рівною землею траса вільна.</b> Щонайменше 60% першої зони Френеля лишається над землею. Реальні перешкоди — дахи, дерева, пагорби — теж мають бути під пунктиром.`))));
  $('#pnotes').innerHTML = pn.join('');
}

function renderCmp() {
  const reg = REGION[S.r];
  $('#cmpH').textContent = T(L(`Presets in ${reg.code}`, `Пресеты в ${reg.code}`, `Пресети в ${reg.code}`));
  const heads = [L('Preset', 'Пресет', 'Пресет'), L('Sensitivity', 'Чувствительность', 'Чутливість'), L('Link budget', 'Энергетика', 'Енергетика'), L(`Margin at ${km(S.d)}`, `Запас на ${km(S.d)}`, `Запас на відстані ${km(S.d)}`), L('Free space, 10 dB reserve', 'Своб. простр., запас 10 дБ', 'Вільний простір, запас 10 дБ')];
  const rows = regionPresets(reg, '28').map(k => {
    const c = calc(k);
    const cells = [`<b>${PRESETS[k].name}</b>`, dBm(c.sens), dB(c.budget), `<span class="${c.margin < 0 ? 'neg' : c.margin < 10 ? 'thin' : ''}">${c.margin > 0 ? '+' : ''}${dB(c.margin)}</span>`, km(c.fs10)];
    return `<tr${k === S.p ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  });
  $('#cmp').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
}

function renderCoax() {
  $('#coaxH').textContent = T(L(`Cable loss at ${fmt(S.f, 1)} MHz`, `Потери в кабеле на ${fmt(S.f, 1)} МГц`, `Втрати в кабелі на ${fmt(S.f, 1)} МГц`));
  const heads = [L('Cable', 'Кабель', 'Кабель'), L('Per 1 m', 'На 1 м', 'На 1 метр'), L('Per 10 m', 'На 10 м', 'На 10 метрів'), L('Velocity factor', 'Коэфф. укорочения', 'Коеф. укорочення')];
  $('#coax').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${COAX.map(c => {
    const a = coaxLoss(c, S.f) / 100;
    const cells = [`<b>${esc(c.name)}</b>${c.note === 'typ' ? ` <span class="fine">${esc(T(L('typical', 'типовое', 'типове')))}</span>` : ''}`, dB(a), dB(a * 10), fmt(c.vf, 2)];
    return `<tr${c.name === S.ca || c.name === S.cb ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  }).join('')}</tbody>`;
}

function buildForm() {
  const reg = REGION[S.r];
  $('#region').innerHTML = REGS.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('');
  $('#preset').innerHTML = regionPresets(reg, '28').map(k => `<option value="${k}"${k === S.p ? ' selected' : ''}>${PRESETS[k].name}</option>`).join('');
  $('#chip').innerHTML = Object.entries(CHIPS).map(([k, c]) => `<option value="${k}"${k === S.chip ? ' selected' : ''}>${esc(T(c.name))}</option>`).join('');
  const cab = sel => `<option value=""${sel === '' ? ' selected' : ''}>${esc(T(L('none', 'нет', 'немає')))}</option>` + COAX.map(c => `<option${c.name === sel ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  $('#ca').innerHTML = cab(S.ca); $('#cb').innerHTML = cab(S.cb);
  for (const k of ['f', 'sens', 'tx', 'ga', 'gb', 'ha', 'hb', 'la', 'lb', 'na', 'nb', 'd']) $('#' + k).value = S[k];
}

function save() {
  const p = new URLSearchParams();
  for (const k of ['r', 'p', 'f', 'chip', 'tx', 'ga', 'gb', 'ha', 'hb', 'd']) p.set(k, S[k]);
  if (S.chip === 'custom') p.set('sens', S.sens);
  for (const k of ['ca', 'cb', 'la', 'lb', 'na', 'nb']) if (S[k]) p.set(k, S[k]);
  if (S.tl !== null) p.set('tl', S.tl);
  history.replaceState(null, '', '#' + p.toString());
}

const NUMS = { f: [137, 1000], sens: [-160, -80], tx: [0, 36], ga: [-10, 20], gb: [-10, 20], ha: [0.5, 500], hb: [0.5, 500], la: [0, 200], lb: [0, 200], na: [0, 10], nb: [0, 10], d: [0.05, 500] };
$('#form').addEventListener('submit', e => e.preventDefault());
$('#form').addEventListener('input', e => {
  const t = e.target, lim = NUMS[t.id];
  if (!lim) return;
  const v = +t.value;
  if (t.value === '' || !isFinite(v) || v < lim[0] || v > lim[1]) return;
  S[t.id] = (t.id === 'na' || t.id === 'nb') ? Math.round(v) : v;
  if (['d', 'ha', 'hb', 'f'].includes(t.id)) S.tl = null;
  render();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'region') { S.r = t.value; S.p = ''; S.f = 0; S.tl = null; S.tx = Math.min(REGION[S.r].pow, S.tx); fixDefaults(); buildForm(); }
  else if (t.id === 'preset') S.p = t.value;
  else if (t.id === 'chip') S.chip = t.value;
  else if (t.id === 'ca' || t.id === 'cb') { S[t.id] = t.value; const l = t.id === 'ca' ? 'la' : 'lb'; if (t.value && !S[l]) { S[l] = 5; $('#' + l).value = 5; } }
  else return;
  render();
});
$('#reset').addEventListener('click', () => { Object.assign(S, DEFAULTS); S.tx = Math.min(REGION[S.r].pow, 22); fixDefaults(); buildForm(); render(); });
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

RH.applyDict(D);
buildForm();
render();

}
