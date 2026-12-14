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

// Antenna calculator page
const { T, $, $$, esc, fmt } = RH;
const C = 299.792458; // metres x MHz
const D = {
  setH: L('Your antenna', 'Ваша антенна', 'Ваша антена'),
  freq: L('Frequency, MHz', 'Частота, МГц', 'Частота, МГц'),
  fromRegion: L('Or take the default channel of a region', 'Или взять канал по умолчанию для региона', 'Або взяти канал за замовчуванням для регіону'),
  type: L('Antenna', 'Антенна', 'Антена'),
  k: L('Shortening factor for wire and tube', 'Коэффициент укорочения для провода и трубки', 'Коефіцієнт укорочення для дроту й трубки'),
  kHint: L('A conductor of real thickness resonates a little shorter than the ideal length. 0.95 is a common start for 1–3 mm wire at 433–915 MHz; thicker tube needs less. Cut a little long and trim while you watch the SWR.', 'Проводник реальной толщины резонирует чуть короче идеальной длины. 0,95 — обычное начало для провода 1–3 мм на 433–915 МГц; для толстой трубки меньше. Режьте с запасом и подрезайте, глядя на КСВ.', 'Провідник реальної товщини резонує на трохи меншій довжині, ніж ідеальна. 0,95 — звичне початкове значення для дроту 1–3 мм на 433–915 МГц; для товстої трубки менше. Ріжте із запасом і підрізайте, стежачи за КСХ.'),
  cable: L('Coax for the segments', 'Кабель для секций', 'Кабель для секцій'),
  vf: L('Velocity factor', 'Коэффициент укорочения кабеля', 'Коефіцієнт укорочення кабелю'),
  vfHint: L("From the cable's datasheet. Foam cables vary from batch to batch, so measure it if you can.", 'Из паспорта кабеля. У вспененного диэлектрика он гуляет от партии к партии, так что лучше измерить.', 'З паспорта кабелю. У кабелів зі спіненим діелектриком він гуляє від партії до партії, тож краще виміряти.'),
  seg: L('Number of segments', 'Число секций', 'Кількість секцій'),
  reset: L('Reset to defaults', 'Сбросить', 'Скинути'),
  swrH: L('SWR in plain numbers', 'КСВ простыми словами', 'КСХ простими словами'),
  swrHint: L('Type any one of the three readings; the others follow. A NanoVNA shows SWR and return loss directly.', 'Введите любое из трёх значений, остальные посчитаются. NanoVNA показывает КСВ и обратные потери напрямую.', 'Введіть будь-яке з трьох значень, решта порахується сама. NanoVNA показує КСХ і зворотні втрати напряму.'),
  swrIn: L('SWR', 'КСВ', 'КСХ'), rlIn: L('Return loss, dB', 'Обратные потери, дБ', 'Зворотні втрати, дБ'), reflIn: L('Reflected power, %', 'Отражённая мощность, %', 'Відбита потужність, %'),
  whipH: L('Which band is this whip for?', 'На какой диапазон эта антенна?', 'На який діапазон ця антена?'),
  whipHint: L('Measure the straight radiating part, from the connector or feed point to the tip. Whips with a coil or a spring inside are electrically longer than they look, so this only works for straight wire and rod.', 'Измерьте прямую излучающую часть от разъёма или точки питания до кончика. Антенны с катушкой или пружиной внутри электрически длиннее, чем выглядят, поэтому способ подходит только для прямого провода или штыря.', 'Виміряйте пряму випромінювальну частину від роз’єму або точки живлення до кінчика. Антени з котушкою чи пружиною всередині електрично довші, ніж здаються, тому спосіб годиться лише для прямого дроту або штиря.'),
  whipIn: L('Length, mm', 'Длина, мм', 'Довжина, мм'),
  tabH: L('Wavelengths on Meshtastic default channels', 'Длины волн на каналах Meshtastic по умолчанию', 'Довжини хвиль на каналах Meshtastic за замовчуванням'),
  tabHint: L('Ideal free-space lengths, before any shortening factor.', 'Идеальные длины в свободном пространстве, без коэффициента укорочения.', 'Ідеальні довжини у вільному просторі, без коефіцієнта укорочення.'),
  ab1h: L('How it is calculated', 'Как считается', 'Як обчислюється'),
  ab1: L("Wavelength is the speed of light divided by the frequency: λ = 299.792458 / f(MHz) metres. Elements made of wire or tube are the ideal fraction of λ times the shortening factor. Coax segments are electrical half-waves, so their length is λ/2 times the cable's velocity factor. SWR, return loss and mismatch loss follow from the reflection coefficient Γ = (SWR − 1) / (SWR + 1).", 'Длина волны — скорость света, делённая на частоту: λ = 299,792458 / f(МГц) метров. Элементы из провода или трубки — идеальная доля λ, умноженная на коэффициент укорочения. Секции из коаксиала — электрические полуволны, поэтому их длина — λ/2, умноженная на коэффициент укорочения кабеля. КСВ, обратные потери и потери рассогласования выводятся из коэффициента отражения Γ = (КСВ − 1) / (КСВ + 1).', 'Довжина хвилі — швидкість світла, поділена на частоту: λ = 299,792458 / f(МГц) метрів. Елементи з дроту чи трубки — ідеальна частка λ, помножена на коефіцієнт укорочення. Секції з коаксіалу — електричні півхвилі, тому їхня довжина — λ/2, помножена на коефіцієнт укорочення кабелю. КСХ, зворотні втрати й втрати неузгодженості виводяться з коефіцієнта відбиття Γ = (КСХ − 1) / (КСХ + 1).'),
  ab2h: L('Before you cut', 'Прежде чем резать', 'Перш ніж різати'),
  ab2: L("Every result here is a starting length. Nearby metal, the mast, the enclosure and the cable all detune an antenna. Build it a few percent long, put it where it will live and trim it with an SWR meter or NanoVNA. Never transmit without an antenna attached: it can damage the radio's output stage.", 'Любой результат здесь — стартовая длина. Металл рядом, мачта, корпус и кабель расстраивают антенну. Сделайте её на несколько процентов длиннее, поставьте на место и подрежьте по КСВ-метру или NanoVNA. Никогда не включайте передачу без антенны: можно сжечь выходной каскад радио.', 'Будь-який результат тут — початкова довжина. Метал поруч, щогла, корпус і кабель розстроюють антену. Зробіть її на кілька відсотків довшою, поставте на місце й підріжте за КСХ-метром або NanoVNA. Ніколи не вмикайте передавання без антени: можна спалити вихідний каскад радіо.'),
};

const TYPES = {
  gp: { name: L('Ground plane', 'GP (штырь с противовесами)', 'GP (штир із противагами)'), note: L('Quarter-wave vertical, four radials', 'Четвертьволновый штырь, 4 противовеса', 'Чвертьхвильовий штир, 4 противаги') },
  dipole: { name: L('Dipole', 'Диполь', 'Диполь'), note: L('Half-wave, two equal halves', 'Полуволновый, две равные половины', 'Півхвильовий, дві рівні половини') },
  jpole: { name: L('J-pole', 'J-pole', 'J-pole'), note: L('Half-wave fed by a quarter-wave stub', 'Полуволна с четвертьволновым шлейфом', 'Півхвиля з чвертьхвильовим шлейфом') },
  coco: { name: L('Coaxial collinear', 'Коаксиальный коллинеар', 'Коаксіальний колінеар'), note: L('Stacked coax half-waves, more gain', 'Полуволны из коаксиала, больше усиление', 'Півхвилі з коаксіалу, більше підсилення') },
};
const CABLES = Object.fromEntries([...COAX.map(c => [c.name, [c.vf, c.name]]), ['custom', [null, L('Other: type the velocity factor', 'Другой: введите коэффициент', 'Інший: введіть коефіцієнт')]]]);
const BANDS = [[144, 148, L('2 m', '2 м', '2 м')], [220, 225, L('1.25 m', '1,25 м', '1,25 м')], [430, 440, L('433 MHz', '433 МГц', '433 МГц')], [470, 510, L('470–510 MHz', '470–510 МГц', '470–510 МГц')], [863, 870, L('868 MHz', '868 МГц', '868 МГц')], [902, 928, L('915 MHz', '915 МГц', '915 МГц')], [2400, 2483.5, L('2.4 GHz', '2,4 ГГц', '2,4 ГГц')]];
const WAVE_REGIONS = ['EU_433', 'UA_433', 'EU_866', 'EU_868', 'RU', 'KZ_863', 'IN', 'US', 'ANZ', 'JP', 'KR', 'CN', 'LORA_24', 'ITU1_2M', 'ITU1_70CM'];

const defaultFreq = code => radioPlan({ fw: '28', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' }).freq;
const defRegion = DEFAULT_REGION;
const DEFAULTS = { f: +defaultFreq(defRegion).toFixed(3), reg: defRegion, t: 'gp', k: 0.95, cab: 'RG-58', vf: 0.66, seg: 4 };
const S = { ...DEFAULTS };
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  Object.assign(S, DEFAULTS);
  const num = (k, lo, hi) => { const v = +q.get(k); return q.has(k) && q.get(k) !== '' && isFinite(v) && v >= lo && v <= hi ? v : null; };
  if (num('f', 100, 2500) != null) { S.f = num('f', 100, 2500); S.reg = REGION[q.get('r')] ? q.get('r') : ''; }
  if (TYPES[q.get('t')]) S.t = q.get('t');
  if (num('k', 0.85, 1) != null) S.k = num('k', 0.85, 1);
  if (CABLES[q.get('c')]) S.cab = q.get('c');
  if (num('vf', 0.5, 1) != null) S.vf = num('vf', 0.5, 1);
  if (num('n', 2, 12) != null) S.seg = Math.round(num('n', 2, 12));
}
readHash();
let wl = 82, swr = 1.5;

const mmT = v => `${fmt(v, v < 100 ? 1 : 0)} ${T(L('mm', 'мм', 'мм'))}`;
const MHZ = () => T(L('MHz', 'МГц', 'МГц'));
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;

function design() {
  const l = C / S.f * 1000; // wavelength, mm
  const k = S.k, vf = S.vf, n = S.seg;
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
    case 'jpole': return { l, main: 0, parts: [
      P('A', L('Long element', 'Длинный элемент', 'Довгий елемент'), 0.75 * l * k, '3λ/4 × k'),
      P('B', L('Short element (matching stub)', 'Короткий элемент (согласующий шлейф)', 'Короткий елемент (узгоджувальний шлейф)'), 0.25 * l * k, 'λ/4 × k'),
      P('C', L('Feed tap above the shorting bar, to start', 'Точка питания над перемычкой, для начала', 'Точка живлення над перемичкою, для початку'), 0.025 * l, 'λ/40'),
      P('D', L('Spacing between the elements, about', 'Расстояние между элементами, около', 'Відстань між елементами, близько'), l / 80, 'λ/80'),
    ] };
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

function regionsAt(f) { return regionsFor('28').filter(r => f >= r.a && f <= r.b).map(r => r.code); }

function render() {
  const d = design();
  const rs = regionsAt(S.f);
  $('#fnote').textContent = `λ = ${mmT(d.l)}` + (rs.length ? ' · ' + T(L(`inside ${rs.join(', ')}`, `входит в ${rs.join(', ')}`, `входить у ${rs.join(', ')}`)) : ' · ' + T(L('not inside any Meshtastic region', 'не входит ни в один регион Meshtastic', 'не входить у жоден регіон Meshtastic')));
  $('#cocoOpts').hidden = S.t !== 'coco';
  const m = d.parts[d.main];
  $('#resH').textContent = T(L(`Cut list for ${fmt(S.f, 3)} MHz`, `Размеры для ${fmt(S.f, 3)} МГц`, `Розміри для ${fmt(S.f, 3)} МГц`));
  $('#lenBig').innerHTML = `${fmt(m.len, m.len < 100 ? 1 : 0)}<small>${T(L('mm', 'мм', 'мм'))}</small>`;
  $('#lenLbl').textContent = `${m.id} · ${T(m.what)}`;
  $('#fig').innerHTML = figure(d);
  const heads = [L('Part', 'Деталь', 'Деталь'), L('What', 'Что', 'Що'), L('Length', 'Длина', 'Довжина'), L('Formula', 'Формула', 'Формула')];
  $('#cut').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i === 2 ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${d.parts.map(p =>
    `<tr><td data-label="${esc(T(heads[0]))}"><b>${esc(p.id)}</b></td><td data-label="${esc(T(heads[1]))}">${esc(T(p.what))}</td><td data-label="${esc(T(heads[2]))}" class="num"><b>${mmT(p.len)}</b></td><td data-label="${esc(T(heads[3]))}" class="mono">${esc(p.how)}</td></tr>`).join('')}</tbody>`;
  const q = mmT(d.l / 4);
  const notes = {
    gp: [callout('', T(L('<b>Why the radials slope down.</b> With flat radials the feed impedance is about 36 Ω; sloping them 30–45° brings it close to the 50 Ω of the radio and the cable. Radials are not critical, so they are left at a full quarter wave, a little longer than the radiator.', '<b>Почему противовесы наклонены.</b> С горизонтальными противовесами сопротивление в точке питания около 36 Ом; наклон на 30–45° приближает его к 50 Ом радио и кабеля. Противовесы некритичны, поэтому они полные λ/4, чуть длиннее штыря.', '<b>Чому противаги нахилені.</b> З горизонтальними противагами опір у точці живлення близько 36 Ом; нахил на 30–45° наближає його до 50 Ом радіо й кабелю. Противаги некритичні, тому вони повні λ/4, трохи довші за штир.')))],
    dipole: [callout('warn', T(L(`<b>Stop the cable from radiating.</b> Lead the coax away at a right angle for at least a quarter wave (${q}) and put a choke at the feed point: a few turns of the coax or a few ferrite beads. Without it the cable becomes part of the antenna and the SWR changes when you touch it.`, `<b>Не дайте кабелю излучать.</b> Отведите кабель под прямым углом хотя бы на четверть волны (${q}) и поставьте дроссель у точки питания: несколько витков кабеля или ферритовые кольца. Без этого кабель становится частью антенны, и КСВ меняется, если его тронуть.`, `<b>Не дайте кабелю випромінювати.</b> Відведіть кабель під прямим кутом хоча б на чверть хвилі (${q}) і поставте дросель біля точки живлення: кілька витків кабелю або феритові кільця. Без цього кабель стає частиною антени, і КСХ змінюється, якщо його торкнутися.`))),
      callout('', T(L('A dipole has about 73 Ω at the feed point in free space, an SWR near 1.5 on 50 Ω cable. That costs under 0.2 dB.', 'В свободном пространстве у диполя около 73 Ом в точке питания, то есть КСВ около 1,5 на кабеле 50 Ом. Это меньше 0,2 дБ потерь.', 'У вільному просторі диполь має близько 73 Ом у точці живлення, тобто КСХ близько 1,5 на кабелі 50 Ом. Це менше ніж 0,2 дБ втрат.')))],
    jpole: [callout('', T(L('<b>Tune it with the feed tap.</b> Slide the two feed connections up or down together until the SWR is lowest; the spacing is not critical. The shorting bar puts the whole antenna at DC ground, which helps with static on a mast.', '<b>Настройка — точкой питания.</b> Двигайте оба подключения кабеля вверх или вниз вместе, пока КСВ не станет минимальным; расстояние между элементами некритично. Перемычка заземляет всю антенну по постоянному току, что полезно против статики на мачте.', '<b>Налаштування — точкою живлення.</b> Пересувайте обидва підключення кабелю разом угору чи вниз, доки КСХ не стане мінімальним; відстань між елементами некритична. Перемичка заземлює всю антену за постійним струмом, що корисно проти статики на щоглі.'))),
      callout('warn', T(L(`Put a choke on the coax just below the feed point. J-poles are known for feeding current back down the cable.`, `Поставьте дроссель на кабель сразу под точкой питания. J-pole известна тем, что гонит ток по оплётке кабеля.`, `Поставте дросель на кабель одразу під точкою живлення. J-pole відома тим, що жене струм по обплетенню кабелю.`)))],
    coco: [callout('warn', T(L(`<b>The hardest of these to get right.</b> Cut all ${S.seg} segments to exactly the same length and cross centre conductor and braid at every joint. The velocity factor sets every segment, so a 2% error in it moves the resonance about 2%. Expect to tune, and treat the gain numbers you see online with caution.`, `<b>Самая капризная из четырёх.</b> Все ${S.seg} секций должны быть строго одной длины, а на каждом стыке центральная жила соединяется с оплёткой соседней секции. Коэффициент укорочения задаёт каждую секцию, поэтому ошибка в нём на 2% сдвигает резонанс примерно на 2%. Готовьтесь к настройке и не верьте слепо цифрам усиления из интернета.`, `<b>Найвибагливіша з чотирьох.</b> Усі секції, ${S.seg} шт., мають бути строго однакової довжини, а на кожному стику центральна жила з’єднується з обплетенням сусідньої секції. Коефіцієнт укорочення задає кожну секцію, тому помилка в ньому на 2% зсуває резонанс приблизно на 2%. Готуйтеся до налаштування й не вірте наосліп цифрам підсилення з інтернету.`))),
      callout('', T(L(`With this cable each segment is ${mmT(d.parts[0].len)}. Short segments mean the joints themselves are a large part of the length, so keep them tight and identical.`, `С этим кабелем каждая секция ${mmT(d.parts[0].len)}. Чем короче секции, тем большую долю длины занимают сами стыки, поэтому делайте их плотными и одинаковыми.`, `З цим кабелем кожна секція завдовжки ${mmT(d.parts[0].len)}. Що коротші секції, то більшу частку довжини займають самі стики, тому робіть їх щільними й однаковими.`)))],
  }[S.t];
  $('#notes').innerHTML = notes.join('');
  renderSwr(); renderWhip(); renderWaves();
  save();
}

function swrFrom(src) {
  const v = +$({ sw: '#sw', rl: '#rl', rp: '#rp' }[src]).value;
  if (!isFinite(v) || $({ sw: '#sw', rl: '#rl', rp: '#rp' }[src]).value === '') return;
  let g;
  if (src === 'sw') g = v >= 1 ? (v - 1) / (v + 1) : NaN;
  if (src === 'rl') g = v >= 0 ? 10 ** (-v / 20) : NaN;
  if (src === 'rp') g = v >= 0 && v < 100 ? Math.sqrt(v / 100) : NaN;
  if (!isFinite(g) || g >= 1) return;
  swr = (1 + g) / (1 - g);
  renderSwr(src);
}
function renderSwr(src) {
  const g = (swr - 1) / (swr + 1);
  const rl = g > 0 ? -20 * Math.log10(g) : Infinity;
  const refl = g * g * 100, ml = -10 * Math.log10(1 - g * g);
  if (src !== 'sw') $('#sw').value = +swr.toFixed(2);
  if (src !== 'rl') $('#rl').value = isFinite(rl) ? +rl.toFixed(1) : '';
  if (src !== 'rp') $('#rp').value = +refl.toFixed(1);
  const st = [[L('Reflection coefficient Γ', 'Коэффициент отражения Γ', 'Коефіцієнт відбиття Γ'), fmt(g, 3)], [L('Mismatch loss', 'Потери рассогласования', 'Втрати неузгодженості'), `${fmt(ml, 2)} ${T(L('dB', 'дБ', 'дБ'))}`], [L('Power reaching the antenna', 'Доходит до антенны', 'Доходить до антени'), `${fmt(100 - refl, 1)}%`]];
  $('#swrOut').innerHTML = st.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');
  const lost = `${fmt(ml, 2)} ${T(L('dB', 'дБ', 'дБ'))}`;
  $('#swrNote').innerHTML = swr <= 1.5 ? callout('ok', T(L(`<b>Good match.</b> You lose ${lost}.`, `<b>Хорошее согласование.</b> Потери ${lost}.`, `<b>Добре узгодження.</b> Втрати ${lost}.`)))
    : swr <= 2 ? callout('ok', T(L(`<b>Fine for LoRa.</b> You lose ${lost}; fixing it gains little.`, `<b>Для LoRa нормально.</b> Потери ${lost}; исправлять почти нечего.`, `<b>Для LoRa нормально.</b> Втрати ${lost}; виправляти майже нічого.`)))
    : swr <= 3 ? callout('warn', T(L(`<b>Worth fixing.</b> You lose ${lost}. The antenna is probably cut for another frequency or detuned by metal nearby.`, `<b>Стоит исправить.</b> Потери ${lost}. Скорее всего, антенна рассчитана на другую частоту или её расстраивает металл рядом.`, `<b>Варто виправити.</b> Втрати ${lost}. Найімовірніше, антену розраховано на іншу частоту або її розстроює метал поруч.`)))
    : callout('bad', T(L(`<b>Poor match.</b> You lose ${lost}, and much of the power goes back into the radio. Check the connector (SMA or RP-SMA), the antenna's band and the cable.`, `<b>Плохое согласование.</b> Потери ${lost}, и большая часть мощности возвращается в радио. Проверьте разъём (SMA или RP-SMA), диапазон антенны и кабель.`, `<b>Погане узгодження.</b> Втрати ${lost}, і значна частина потужності повертається в радіо. Перевірте роз’єм (SMA чи RP-SMA), діапазон антени й кабель.`)));
}

function renderWhip() {
  const heads = [L('If it is a…', 'Если это…', 'Якщо це…'), L('It resonates near', 'Резонанс около', 'Резонанс близько'), L('Band', 'Диапазон', 'Діапазон')];
  const kinds = [[0.25, L('quarter-wave whip', 'четвертьволновый штырь', 'чвертьхвильовий штир')], [0.5, L('half-wave whip', 'полуволновый штырь', 'півхвильовий штир')], [0.625, L('5/8-wave whip with a base coil', 'штырь 5/8 с катушкой у основания', 'штир 5/8 з котушкою біля основи')]];
  const rows = kinds.map(([fr, name]) => {
    const f = fr * C * 1000 * S.k / wl;
    const b = BANDS.find(([a, z]) => f > a * 0.93 && f < z * 1.07);
    const off = b ? (f < b[0] ? (f / b[0] - 1) * 100 : f > b[1] ? (f / b[1] - 1) * 100 : 0) : null;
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
  $('#region').innerHTML = `<option value="">${esc(T(L('— my own frequency —', '— своя частота —', '— власна частота —')))}</option>` + regionsFor('28').map(r =>
    `<option value="${r.code}"${r.code === S.reg ? ' selected' : ''}>${r.code} — ${fmt(defaultFreq(r.code), 3)} ${MHZ()}</option>`).join('');
  $('#types').innerHTML = Object.entries(TYPES).map(([k, t]) => `<button type="button" class="opt" role="radio" data-t="${k}" aria-checked="${k === S.t}"><b>${esc(T(t.name))}</b><small>${esc(T(t.note))}</small></button>`).join('');
  $('#k').value = S.k;
  $('#cable').innerHTML = Object.entries(CABLES).map(([k, [vf, name]]) => `<option value="${esc(k)}"${k === S.cab ? ' selected' : ''}>${esc(T(name))}${vf ? ` · VF ${fmt(vf, 2)}` : ''}</option>`).join('');
  $('#vf').value = S.vf; $('#seg').value = S.seg;
  $('#wl').value = wl;
}

function save() {
  const p = new URLSearchParams();
  p.set('f', S.f); if (S.reg) p.set('r', S.reg); p.set('t', S.t);
  if (S.k !== DEFAULTS.k) p.set('k', S.k);
  if (S.t === 'coco') { p.set('c', S.cab); p.set('vf', S.vf); p.set('n', S.seg); }
  history.replaceState(null, '', '#' + p.toString());
}

$('#form').addEventListener('submit', e => e.preventDefault());
$('#form').addEventListener('input', e => {
  const t = e.target, v = +t.value, ok = t.value !== '' && isFinite(v);
  if (t.id === 'f' && ok && v >= 100 && v <= 2500) { S.f = v; S.reg = ''; $('#region').value = ''; render(); }
  if (t.id === 'k' && ok && v >= 0.85 && v <= 1) { S.k = v; render(); }
  if (t.id === 'vf' && ok && v >= 0.5 && v <= 1) { S.vf = v; S.cab = 'custom'; $('#cable').value = 'custom'; render(); }
  if (t.id === 'seg' && ok && v >= 2 && v <= 12) { S.seg = Math.round(v); render(); }
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'region' && t.value) { S.reg = t.value; S.f = +defaultFreq(t.value).toFixed(3); $('#f').value = S.f; render(); }
  if (t.id === 'cable') { S.cab = t.value; if (CABLES[t.value][0]) { S.vf = CABLES[t.value][0]; $('#vf').value = S.vf; } render(); }
});
$('#types').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  S.t = b.dataset.t;
  $$('#types .opt').forEach(o => o.setAttribute('aria-checked', String(o === b)));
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
$('#reset').addEventListener('click', () => { Object.assign(S, DEFAULTS); buildForm(); render(); });
['sw', 'rl', 'rp'].forEach(id => $('#' + id).addEventListener('input', () => swrFrom(id)));
$('#wl').addEventListener('input', e => { const v = +e.target.value; if (v >= 10 && v <= 3000) { wl = v; renderWhip(); } });
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

RH.applyDict(D);
buildForm();
render();

}
