// Link budget page
const { T, $, $$, esc, fmt } = RH;
const D = {
  setH: L('The link', 'Радиолиния', 'Радіолінія'),
  region: L('Region', 'Регион', 'Регіон'), preset: L('Preset', 'Пресет', 'Пресет'), freq: L('Frequency, MHz', 'Частота, МГц', 'Частота, МГц'),
  chip: L('Radio chip', 'Радиочип', 'Радіочип'), sensIn: L('Receiver sensitivity, dBm', 'Чувствительность приёмника, дБм', 'Чутливість приймача, дБм'),
  tx: L('Transmit power, dBm', 'Мощность передатчика, дБм', 'Потужність передавача, дБм'),
  ham: L('Licensed (ham) operator: no region power cap', 'Лицензированный радиолюбитель: без предела мощности региона', 'Ліцензований радіоаматор: без обмеження потужності регіону'),
  sideA: L('Node A', 'Узел A', 'Вузол A'), sideB: L('Node B', 'Узел B', 'Вузол B'),
  gain: L('Antenna gain, dBi', 'Усиление антенны, дБи', 'Підсилення антени, дБі'), height: L('Height above ground, m', 'Высота над землёй, м', 'Висота над землею, м'),
  cable: L('Cable', 'Кабель', 'Кабель'), len: L('Cable length, m', 'Длина кабеля, м', 'Довжина кабелю, м'), conn: L('Connector pairs', 'Пар разъёмов', 'Пар роз’ємів'),
  dist: L('Distance between them, km', 'Расстояние между ними, км', 'Відстань між ними, км'),
  reset: L('Reset to defaults', 'Сбросить', 'Скинути'),
  rangeH: L('Range', 'Дальность', 'Дальність'),
  pathH: L('Path and Fresnel zone', 'Трасса и зона Френеля', 'Траса й зона Френеля'),
  terrLink: L('Check a real path over terrain in the path profile', 'Проверить реальную трассу по рельефу в профиле трассы', 'Перевірити реальну трасу за рельєфом у профілі траси'),
  pathHint: L('Flat ground with the curve of the Earth (k = 4/3), not real terrain. Heights are stretched so you can see the zone; the shaded shape is the first Fresnel zone and the dashed line is 60% of it, the part that should stay clear.', 'Ровная земля с учётом кривизны Земли (k = 4/3), без реального рельефа. Высоты растянуты, чтобы зону было видно; заливка — первая зона Френеля, пунктир — её 60%, которые должны быть свободны.', 'Рівна земля з урахуванням кривини Землі (k = 4/3), без реального рельєфу. Висоти розтягнуто, щоб зону було видно; заливка — перша зона Френеля, пунктир — її 60%, які мають лишатися вільними.'),
  // Headings that render() completes with the distance, the region and the frequency.
  marginH: L('Margin', 'Запас', 'Запас'),
  cmpH: L('Presets compared', 'Сравнение пресетов', 'Порівняння пресетів'),
  coaxH: L('Cable loss', 'Потери в кабеле', 'Втрати в кабелі'),
  cmpHint: L('Same antennas, cables and distance. Each step to a slower preset buys about 2.5 dB of margin and costs more time on air.', 'Те же антенны, кабели и расстояние. Каждый шаг к более медленному пресету даёт около 2,5 дБ запаса и стоит больше времени в эфире.', 'Ті самі антени, кабелі й відстань. Кожен крок до повільнішого пресету дає близько 2,5 дБ запасу й коштує більше часу в ефірі.'),
  coaxHint: L('Loss of common coax at the frequency above. Thin cable eats range fast: every 6 dB lost halves the free-space distance.', 'Потери распространённых кабелей на указанной выше частоте. Тонкий кабель быстро съедает дальность: каждые потерянные 6 дБ вдвое сокращают дальность в свободном пространстве.', 'Втрати поширених кабелів на вказаній вище частоті. Тонкий кабель швидко з’їдає дальність: кожні втрачені 6 дБ удвічі скорочують дальність у вільному просторі.'),
  ab1h: L('How it is calculated', 'Как считается', 'Як обчислюється'),
  ab1: L('Link budget = transmit power + both antenna gains − cable and connector losses − receiver sensitivity. Free-space path loss = 32.45 + 20·log10(km) + 20·log10(MHz). Radio horizon = 4.12·(√h1 + √h2) km with heights in metres (ITU-R P.526, k = 4/3). First Fresnel zone radius = 17.32·√(d1·d2 / (f·d)) m with f in GHz and d in km (ITU-R P.530); keep at least 60% of it clear. Free space is the best case: trees, buildings and hills add tens of decibels, so use a terrain tool for real paths.', 'Энергетика линии = мощность передатчика + усиление обеих антенн − потери в кабелях и разъёмах − чувствительность приёмника. Потери в свободном пространстве = 32,45 + 20·lg(км) + 20·lg(МГц). Радиогоризонт = 4,12·(√h1 + √h2) км при высотах в метрах (МСЭ-R P.526, k = 4/3). Радиус первой зоны Френеля = 17,32·√(d1·d2 / (f·d)) м при f в ГГц и d в км (МСЭ-R P.530); свободными должны быть хотя бы 60%. Свободное пространство — лучший случай: деревья, дома и холмы добавляют десятки децибел, поэтому для реальных трасс нужен расчёт по рельефу.', 'Енергетика лінії = потужність передавача + підсилення обох антен − втрати в кабелях і роз’ємах − чутливість приймача. Втрати у вільному просторі = 32,45 + 20·lg(км) + 20·lg(МГц). Радіогоризонт = 4,12·(√h1 + √h2) км для висот у метрах (МСЕ-R P.526, k = 4/3). Радіус першої зони Френеля = 17,32·√(d1·d2 / (f·d)) м для f у ГГц і d у км (МСЕ-R P.530); вільними мають бути щонайменше 60%. Вільний простір — найкращий випадок: дерева, будинки й пагорби додають десятки децибел, тому для реальних трас потрібен розрахунок за рельєфом.'),
  ab2h: L('Sources', 'Источники', 'Джерела'),
  ab2: L('Sensitivity: Semtech SX1261/2 datasheet Rev 2.1 (SF7 and SF12 points, boosted receive gain, which Meshtastic turns on by default in NodeDB.cpp; the SX1268 is given the same figures), LLCC68 Rev 1.1 (SF7 and the highest SF at each bandwidth), SX1276 datasheet Rev 4 (863–1020 MHz table; the SX1278 is given the same figures), LR1110 Rev 1.3, LR1121 Rev 2.0 and LR2021 Rev 2.2 (full table, 1 dB better with boosted gain); between the published points the figure is interpolated, past the last one extrapolated at 2.5 dB per spreading factor. Chip limits (bandwidths, spreading factors, frequency range): the same datasheets and RadioLib. Transmit power: as RadioInterface.cpp sets it, no higher than the region’s limit unless licensed mode is on, then no higher than the chip’s own limit (22 dBm; 20 on the SX127x, whose PA_BOOST output takes 2–17 or 20: for 18 or 19 firmware 2.8 sends 17 (RF95Interface.cpp), while on 2.7.x the radio does not start, as RadioLib refuses the value). Cable: Times Microwave LMR datasheets, Belden RG tables, typical reference figures for РК cables. Connectors: 0.15 dB per mated pair, the N-type maximum (Amphenol RF); SMA is lower, a U.FL pair up to 0.24 dB (TE).', 'Чувствительность: даташит Semtech SX1261/2 Rev 2.1 (точки SF7 и SF12, режим повышенного усиления приёма (boosted gain), который Meshtastic включает по умолчанию в NodeDB.cpp; для SX1268 взяты те же значения), LLCC68 Rev 1.1 (SF7 и наибольший SF для каждой полосы), даташит SX1276 Rev 4 (таблица 863–1020 МГц; для SX1278 взяты те же значения), LR1110 Rev 1.3, LR1121 Rev 2.0 и LR2021 Rev 2.2 (полная таблица, с повышенным усилением приёма на 1 дБ лучше); между опубликованными точками значение интерполируется, за последней экстраполируется по 2,5 дБ на шаг SF. Пределы чипов (полосы, SF, диапазон частот): те же даташиты и RadioLib. Мощность передачи — как её задаёт RadioInterface.cpp: не выше предела региона, если не включён режим радиолюбителя, и не выше предела самого чипа (22 дБм; у SX127x — 20, причём его выход PA_BOOST принимает 2–17 или 20: при 18 или 19 прошивка 2.8 передаёт 17 (RF95Interface.cpp), а на 2.7.x радио не запускается, потому что RadioLib отвергает это значение). Кабели: даташиты Times Microwave LMR, таблицы Belden для RG, типовые справочные значения для РК. Разъёмы: 0,15 дБ на пару — максимум для N (Amphenol RF); у SMA меньше, у пары U.FL до 0,24 дБ (TE).', 'Чутливість: даташит Semtech SX1261/2 Rev 2.1 (точки SF7 і SF12, підвищене підсилення приймача, яке Meshtastic вмикає за замовчуванням у NodeDB.cpp; для SX1268 узято ті самі значення), LLCC68 Rev 1.1 (SF7 і найбільший SF для кожної смуги), даташит SX1276 Rev 4 (таблиця 863–1020 МГц; для SX1278 узято ті самі значення), LR1110 Rev 1.3, LR1121 Rev 2.0 і LR2021 Rev 2.2 (повна таблиця, з підвищеним підсиленням на 1 дБ краще); між опублікованими точками значення інтерполюється, за останньою екстраполюється по 2,5 дБ на крок SF. Межі чипів (смуги, SF, діапазон частот): ті самі даташити й RadioLib. Потужність передачі — як її задає RadioInterface.cpp: не вище за обмеження регіону, якщо не ввімкнено режим радіоаматора, і не вище за межу самого чипа (22 дБм; у SX127x 20, його вихід PA_BOOST приймає 2–17 або 20: за 18 чи 19 прошивка 2.8 передає 17 (RF95Interface.cpp), а на 2.7.x радіо не запускається, бо RadioLib відкидає це значення). Кабелі: даташити Times Microwave LMR, таблиці Belden для RG, типові довідкові значення для РК. Роз’єми: 0,15 дБ на пару — максимум для N (Amphenol RF); у SMA менше, у пари U.FL до 0,24 дБ (TE).'),
};

// Receiver sensitivity, dBm, from the datasheets: [SF7, figure at the top SF, top SF (12 if left out)] per bandwidth,
// or a full SF table starting at SF sf0 (6 if left out). off is added to every figure (receive gain mode).
// Limits, from RadioLib and the datasheets: bandwidths in kHz (bws), spreading factors (sf), frequency range in MHz (mhz).
const SX126X_BW = [7.8, 10.4, 15.6, 20.8, 31.25, 41.7, 62.5, 125, 250, 500];
const SX126X_TAB = { 10.4: [-134, -148], 125: [-124, -137], 250: [-121, -134], 500: [-117, -129] };
// SX1276 and SX1278 share the SX1276 datasheet's 863–1020 MHz table; the SX1278 lacks the 868/915 MHz band (Semtech:
// 137–525 MHz). rf95: driven by RF95Interface, 20 dBm at most; 18 or 19 become 17 on 2.8 and stop the radio on 2.7.x.
const SX127X = { full: {
  62.5: [-121, -126, -129, -132, -135, -137, -139], 125: [-118, -123, -126, -129, -132, -133, -136],
  250: [-115, -120, -123, -125, -128, -130, -133], 500: [-111, -116, -119, -122, -125, -128, -130] }, bws: SX126X_BW, sf: [6, 12], rf95: true };
const CHIPS = {
  sx126x: { name: L('SX1262, boosted receive gain (Meshtastic default)', 'SX1262, усиленный приём (по умолчанию в Meshtastic)', 'SX1262, посилене приймання (за замовчуванням у Meshtastic)'), short: 'SX1262', tab: SX126X_TAB, off: 0, bws: SX126X_BW, sf: [5, 12], mhz: [150, 960] },
  sx1268: { name: L('SX1268 (433 and 470 MHz boards), boosted receive gain', 'SX1268 (платы на 433 и 470 МГц), усиленный приём', 'SX1268 (плати на 433 і 470 МГц), посилене приймання'), short: 'SX1268', tab: SX126X_TAB, off: 0, bws: SX126X_BW, sf: [5, 12], mhz: [410, 810] },
  llcc68: { name: L('LLCC68, boosted receive gain', 'LLCC68, усиленный приём', 'LLCC68, посилене приймання'), short: 'LLCC68', tab: { 125: [-124, -129, 9], 250: [-121, -129, 10], 500: [-117, -127, 11] }, off: 0, bws: [125, 250, 500], sf: [5, 11], mhz: [150, 960] },
  sx126x_ps: { name: L('SX1262, power-saving receive gain', 'SX1262, экономичный режим приёма', 'SX1262, економний режим приймання'), short: 'SX1262', tab: SX126X_TAB, off: 4, bws: SX126X_BW, sf: [5, 12], mhz: [150, 960] },
  sx1276: { name: L('SX1276 (older boards, RFM95)', 'SX1276 (старые платы, RFM95)', 'SX1276 (старі плати, RFM95)'), short: 'SX1276', ...SX127X, mhz: [137, 1020] },
  sx1278: { name: L('SX1278 (older 433 MHz boards, Ra-01, Ra-02)', 'SX1278 (старые платы на 433 МГц, Ra-01, Ra-02)', 'SX1278 (старі плати на 433 МГц, Ra-01, Ra-02)'), short: 'SX1278', ...SX127X, mhz: [137, 525] },
  lr11xx: { name: L('LR1110 / LR1121, boosted receive gain', 'LR1110 / LR1121, усиленный приём', 'LR1110 / LR1121, посилене приймання'), short: 'LR1110/LR1121', tab: { 62.5: [-130, -144], 125: [-127, -141], 250: [-124, -138], 500: [-121, -134] }, off: 0, bws: [62.5, 125, 250, 500], sf: [5, 12], mhz: [150, 960] },
  // Datasheet table is for normal gain; boosted gain, which the firmware turns on, is 1 dB better below 1 GHz
  lr2021: { name: L('LR2021, boosted receive gain', 'LR2021, усиленный приём', 'LR2021, посилене приймання'), short: 'LR2021', sf0: 5, full: {
    62.5: [-124.5, -126.5, -129, -132, -135, -137.5, -140.5, -143], 125: [-122, -125, -127.5, -130.5, -133, -136, -138.5, -141.5],
    250: [-119, -122, -124.5, -127.5, -130, -133, -135.5, -138.5], 500: [-116, -119, -122, -124.5, -127.5, -130, -133, -135.5] }, off: -1,
    // LR2021::setBandwidth in RadioLib 5878f99, the version the firmware pins (platformio.ini). RadioLib master also takes
    // 7.8–20.8 kHz, so the Tiny presets will run on the LR2021 once the firmware moves on: update this list then.
    bws: [31.25, 41.67, 62.5, 83.33, 101.56, 125, 203.125, 250, 406.25, 500, 812.5, 1000], sf: [5, 12], mhz: [150, 960] },
  custom: { name: L('Other: type the sensitivity', 'Другой: ввести чувствительность', 'Інший: ввести чутливість') },
};
function sensitivity(chip, bw, sf) {
  const c = CHIPS[chip];
  const src = c.full || c.tab;
  const bws = Object.keys(src).map(Number);
  const b0 = bws.reduce((a, b) => Math.abs(Math.log(b / bw)) < Math.abs(Math.log(a / bw)) ? b : a);
  let v;
  if (c.full) { const s0 = c.sf0 || 6, row = src[b0]; v = sf >= s0 ? row[Math.min(sf, 12) - s0] : row[0] + 2.5 * (s0 - sf); }
  else {
    const [a7, aTop, top = 12] = src[b0];
    v = sf < 7 ? a7 + 2.5 * (7 - sf) : sf <= top ? a7 + (aTop - a7) * (sf - 7) / (top - 7) : aTop - 2.5 * (Math.min(sf, 12) - top);
  }
  return v + 10 * Math.log10(bw / b0) + (c.off || 0);
}
// Can the chip run this bandwidth, spreading factor and frequency? why: what stops it; top: the datasheet's highest SF
// at this bandwidth when the setting runs above it (LLCC68: the firmware gets SF11 going at 250 kHz, Semtech lists SF10).
function chipCheck(chip, bw, sf, f) {
  const c = CHIPS[chip];
  if (!c.mhz) return { ok: true };
  if (f < c.mhz[0] || f > c.mhz[1]) return { ok: false, why: 'mhz' };
  if (!c.bws.some(b => Math.abs(b - bw) < 0.05)) return { ok: false, why: 'bw' };
  if (sf < c.sf[0] || sf > c.sf[1]) return { ok: false, why: 'sf' };
  const top = c.tab && c.tab[bw] && c.tab[bw][2];
  return { ok: true, top: top && sf > top ? top : 0 };
}
const CONN_DB = 0.15;
const fspl = (km, f) => 32.45 + 20 * Math.log10(km) + 20 * Math.log10(f);
const fsRange = (budget, f) => 10 ** ((budget - 32.45 - 20 * Math.log10(f)) / 20);
const horizon = (h1, h2) => 4.12 * (Math.sqrt(h1) + Math.sqrt(h2));
const bulge = (d1, d2) => d1 * d2 / (12.742 * 4 / 3);
const fresnel = (d1, d2, f) => 17.32 * Math.sqrt(d1 * d2 / ((f / 1000) * (d1 + d2)));

const REGS = regionsAll().filter(r => r.b < 1000);
// UA_868 is in firmware 2.7 only, so it gets 2.7's presets; every other region gets 2.8's list.
const presetsOf = r => regionPresets(r, r.only27 ? '27' : '28');
// The default frequency follows the stable 2.7 line, as the channel calculator does; a 2.8-only region uses 2.8.
const regDefault = code => radioPlan({ fw: REGION[code].since ? '28' : '27', region: code, usePreset: true, preset: REGION[code].def, channelNum: 0, overrideFreq: 0, offset: 0, name: '' });
const defRegion = DEFAULT_REGION;
const DEFAULTS = { r: defRegion, p: '', f: 0, chip: 'sx126x', sens: -130, tx: 22, ham: false, ga: 2, gb: 2, ha: 2, hb: 10, ca: '', cb: '', la: 0, lb: 0, na: 0, nb: 0, d: 5, tl: null, pp: '' };
const S = { ...DEFAULTS };
// Number fields and their limits; a value outside them, typed or in the URL, is kept here and not used
const NUMS = { f: [137, 1000], sens: [-160, -80], tx: [0, 36], ga: [-10, 20], gb: [-10, 20], ha: [0.5, 500], hb: [0.5, 500], la: [0, 200], lb: [0, 200], na: [0, 10], nb: [0, 10], d: [0.05, 500] };
const INTS = ['na', 'nb']; // connector pairs: whole numbers only
const badNums = {};
function setNum(k, v) {
  const t = String(v).trim(), x = +t, [lo, hi] = NUMS[k];
  if (t === '' || !isFinite(x) || x < lo || x > hi || (INTS.includes(k) && !Number.isInteger(x))) { badNums[k] = t; return false; }
  delete badNums[k]; S[k] = x; return true;
}
function fixDefaults() {
  const r = REGION[S.r];
  if (!presetsOf(r).includes(S.p)) S.p = r.def;
  if (!S.f) S.f = +regDefault(S.r).freq.toFixed(3);
}
// The chip's own ceiling after the region's (limitPower in RF95Interface and SX126x/LR11x0/LR20x0Interface): 20 dBm on
// SX127x, 22 on the others. A board with an amplifier sets the chip lower and reaches more; its power has to be typed.
const chipMax = chip => (CHIPS[chip].rf95 ? 20 : 22);
// What a board without an amplifier sends when the firmware asks for p dBm: no more than the chip's ceiling, and on the
// SX127x 17 for 18 or 19, which its PA_BOOST output cannot take: 2.8 sets 17 (RF95Interface.cpp); on 2.7.x RadioLib refuses
// the value and the radio does not start, which the transmit power note says
const chipSends = (chip, p) => (CHIPS[chip].rf95 && p > 17 && p < 20 ? 17 : Math.min(p, chipMax(chip)));
const txDefault = (r, chip) => Math.min(REGION[r].pow, chipMax(chip));
// A key from the URL names one of the table's own entries, never an Object.prototype member such as constructor
const own = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k);
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  Object.assign(S, DEFAULTS);
  if (REGS.some(r => r.code === q.get('r'))) S.r = q.get('r');
  if (own(PRESETS, q.get('p'))) S.p = q.get('p');
  const chip = q.get('chip') === 'sx127x' ? 'sx1276' : q.get('chip'); // old links: one entry for both, before the split
  if (own(CHIPS, chip)) S.chip = chip;
  for (const k of ['ca', 'cb']) if (q.has(k) && (q.get(k) === '' || COAX.some(c => c.name === q.get(k)))) S[k] = q.get(k);
  for (const k in badNums) delete badNums[k];
  for (const k of Object.keys(NUMS)) if (q.has(k) && q.get(k) !== '') setNum(k, q.get(k));
  S.ham = q.get('ham') === '1';
  // Terrain loss handed over by the path profile (dB); it only holds for the distance, heights and frequency it came with.
  const tl = q.get('tl');
  if (tl !== null && tl !== '' && isFinite(+tl) && +tl >= 0 && +tl <= 150 && !['d', 'ha', 'hb', 'f'].some(k => k in badNums)) S.tl = +tl;
  // pp: the path profile's own address for that path, so the links back reopen it. Only ever put after '#'.
  const pp = q.get('pp');
  if (S.tl !== null && pp && pp.length <= 600) S.pp = pp;
  if (!q.has('tx') || 'tx' in badNums) S.tx = txDefault(S.r, S.chip);
  fixDefaults();
}
readHash();

const dB = (v, d = 1) => `${fmt(v, d)} ${T(L('dB', 'дБ', 'дБ'))}`;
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
  const reg = REGION[S.r];
  const pp = presetParams(presetKey, reg);
  const chk = chipCheck(S.chip, pp.bw, pp.sf, S.f);
  // Other chip: the typed figure is for the chosen preset; another preset moves it by the SX1262's step between the two
  const sel = presetParams(S.p, reg);
  const sens = S.chip === 'custom' ? S.sens + (sensitivity('sx126x', pp.bw, pp.sf) - sensitivity('sx126x', sel.bw, sel.sf)) : sensitivity(S.chip, pp.bw, pp.sf);
  // RadioInterface: 0, or more than the region's limit without licensed mode, becomes the limit (asked). Then the chip's
  // own rules; a typed power above the chip's ceiling counts a board with an amplifier, which sends what was asked.
  const capped = S.tx > reg.pow && !S.ham;
  const asked = !S.tx || capped ? reg.pow : S.tx;
  const tx = S.tx && asked > chipMax(S.chip) ? asked : chipSends(S.chip, asked);
  const lossA = sideLoss(S.ca, S.la, S.na), lossB = sideLoss(S.cb, S.lb, S.nb);
  const eirp = tx + S.ga - lossA;
  const budget = eirp + S.gb - lossB - sens;
  const pl = fspl(S.d, S.f) + (S.tl ?? 0);
  return { pp, chk, sens, asked, tx, capped, lossA, lossB, eirp, budget, pl, margin: budget - pl, fs0: fsRange(budget, S.f), fs10: fsRange(budget - 10, S.f) };
}
// Why the chosen chip cannot run a preset here, and the chips that can
function chipText(c, presetKey) {
  const ch = CHIPS[S.chip], name = PRESETS[presetKey].name, bw = fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0);
  const why = {
    mhz: L(`<b>The ${ch.short} does not work on ${fmt(S.f, 3)} MHz.</b> It covers ${ch.mhz[0]}–${ch.mhz[1]} MHz.`, `<b>${ch.short} не работает на ${fmt(S.f, 3)} МГц.</b> Его диапазон — ${ch.mhz[0]}–${ch.mhz[1]} МГц.`, `<b>${ch.short} не працює на ${fmt(S.f, 3)} МГц.</b> Його діапазон — ${ch.mhz[0]}–${ch.mhz[1]} МГц.`),
    bw: L(`<b>${name} does not run on the ${ch.short}.</b> The chip has no ${bw} kHz bandwidth.`, `<b>${name} не работает на ${ch.short}.</b> У этого чипа нет полосы ${bw} кГц.`, `<b>${name} не працює на ${ch.short}.</b> У цього чипа немає смуги ${bw} кГц.`),
    sf: L(`<b>${name} does not run on the ${ch.short}.</b> The chip has no SF${c.pp.sf}.`, `<b>${name} не работает на ${ch.short}.</b> У этого чипа нет SF${c.pp.sf}.`, `<b>${name} не працює на ${ch.short}.</b> У цього чипа немає SF${c.pp.sf}.`),
  }[c.chk.why];
  const can = [...new Set(Object.keys(CHIPS).filter(k => k !== 'custom' && chipCheck(k, c.pp.bw, c.pp.sf, S.f).ok).map(k => CHIPS[k].short))];
  return T(why) + ' ' + T(can.length ? L(`Chips that can: ${can.join(', ')}.`, `Подходят: ${can.join(', ')}.`, `Підходять: ${can.join(', ')}.`) : L('None of the chips here can.', 'Ни один чип из списка не подходит.', 'Жоден чип зі списку не підходить.'));
}

function render() {
  const c = calc(), reg = REGION[S.r];
  const bwT = fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0);
  $('#sensNote').textContent = !c.chk.ok
    ? T(L(`${PRESETS[S.p].name}: ${bwT} kHz, SF${c.pp.sf} → does not run on this chip`, `${PRESETS[S.p].name}: ${bwT} кГц, SF${c.pp.sf} → на этом чипе не работает`, `${PRESETS[S.p].name}: ${bwT} кГц, SF${c.pp.sf} → на цьому чипі не працює`))
    : T(L(`${PRESETS[S.p].name}: ${bwT} kHz, SF${c.pp.sf} → sensitivity ${fmt(c.sens, 1)} dBm`, `${PRESETS[S.p].name}: ${bwT} кГц, SF${c.pp.sf} → чувствительность ${fmt(c.sens, 1)} дБм`, `${PRESETS[S.p].name}: ${bwT} кГц, SF${c.pp.sf} → чутливість ${fmt(c.sens, 1)} дБм`))
      + (c.chk.top ? T(L(`, extrapolated: the ${CHIPS[S.chip].short} datasheet goes up to SF${c.chk.top} at this bandwidth`, `, экстраполяция: даташит ${CHIPS[S.chip].short} доходит до SF${c.chk.top} на этой полосе`, `, екстраполяція: даташит ${CHIPS[S.chip].short} сягає SF${c.chk.top} на цій смузі`)) : '');
  $('#customSens').hidden = S.chip !== 'custom';
  // Transmit power: what the firmware does with the typed value, then what the chosen chip does with that
  const max = chipMax(S.chip), nm = CHIPS[S.chip].short || T(L('chip', 'чип', 'чип')), typed = fmt(S.tx, S.tx % 1 ? 1 : 0);
  const chipTail = c.tx > max
    ? L(`This assumes a board with an amplifier: without one, the ${nm} sends at most ${max} dBm.`, `Расчёт предполагает плату с усилителем: без него ${nm} передаёт не больше ${max} дБм.`, `Розрахунок припускає плату з підсилювачем: без нього ${nm} передає не більше ${max} дБм.`)
    : c.tx < c.asked && c.asked <= max ? L(`But the ${nm} cannot send 18 or 19 dBm: its PA_BOOST output takes 2–17 or 20. Firmware 2.8 sets 17 dBm, which is what this counts; on 2.7.x the radio does not start at 18 or 19, so set TX power to 17, or 20 if your region allows it.`, `Но ${nm} не может передавать 18 или 19 дБм: выход PA_BOOST принимает 2–17 или 20. Прошивка 2.8 ставит 17 дБм, их здесь и считаем; на 2.7.x радио не запускается при 18 или 19, так что поставьте мощность 17, или 20, если регион это позволяет.`, `Але ${nm} не може передавати 18 чи 19 дБм: вихід PA_BOOST приймає 2–17 або 20. Прошивка 2.8 ставить 17 дБм, їх тут і рахуємо; на 2.7.x радіо не запускається за 18 чи 19, тож поставте потужність 17, або 20, якщо регіон це дозволяє.`)
    : null;
  const withTail = (a, b) => T(a) + (b ? ' ' + T(b) : '');
  $('#txNote').textContent = c.capped
    ? withTail(L(`The firmware caps ${reg.code} at ${reg.pow} dBm, so the node sends ${reg.pow} dBm, not ${typed}. Only licensed (ham) mode lifts the cap.`, `Прошивка ограничивает мощность в ${reg.code} до ${reg.pow} дБм, поэтому узел передаёт ${reg.pow} дБм, а не ${typed}. Снять предел можно только в режиме радиолюбителя.`, `Прошивка обмежує потужність у ${reg.code} до ${reg.pow} дБм, тому вузол передає ${reg.pow} дБм, а не ${typed}. Зняти обмеження можна лише в режимі радіоаматора.`), chipTail)
    : !S.tx && c.asked > max ? T(L(`0 means the region maximum, ${reg.pow} dBm in ${reg.code}, but the ${nm} stops at ${max} dBm, so a board without an amplifier sends ${max} dBm. For a board with an amplifier, type its power.`, `0 означает максимум региона (в ${reg.code} это ${reg.pow} дБм), но ${nm} выдаёт не больше ${max} дБм, так что плата без усилителя передаёт ${max} дБм. Для платы с усилителем введите её мощность.`, `0 означає максимум регіону, у ${reg.code} це ${reg.pow} дБм, але ${nm} видає не більше ${max} дБм, тож плата без підсилювача передає ${max} дБм. Для плати з підсилювачем введіть її потужність.`))
    : !S.tx ? withTail(L(`0 means the region maximum: the node sends ${reg.pow} dBm in ${reg.code}.`, `0 означает максимум региона: в ${reg.code} узел передаёт ${reg.pow} дБм.`, `0 означає максимум регіону: у ${reg.code} вузол передає ${reg.pow} дБм.`), chipTail)
    // Licensed mode: limitPower skips the region's cap, whatever the typed power
    : S.ham ? withTail(L(`Licensed mode lifts the firmware cap of ${reg.pow} dBm in ${reg.code}. The board's own maximum still applies.`, `Режим радиолюбителя снимает предел прошивки в ${reg.code} (${reg.pow} дБм). Собственный максимум платы остаётся в силе.`, `Режим радіоаматора знімає обмеження прошивки в ${reg.code}, ${reg.pow} дБм. Власний максимум плати лишається.`), chipTail)
    : withTail(L(`Firmware cap in ${reg.code}: ${reg.pow} dBm.`, `Предел прошивки в ${reg.code}: ${reg.pow} дБм.`, `Обмеження прошивки в ${reg.code}: ${reg.pow} дБм.`),
      chipTail || L(`The ${nm} itself tops out at ${max} dBm; boards with an extra amplifier go higher.`, `Сам ${nm} выдаёт максимум ${max} дБм; платы с дополнительным усилителем — больше.`, `Сам ${nm} видає максимум ${max} дБм; плати з додатковим підсилювачем — більше.`));
  // Margin
  $('#marginH').textContent = S.tl !== null ? T(L(`Margin at ${km(S.d)}, terrain included`, `Запас на ${km(S.d)} с учётом рельефа`, `Запас на ${km(S.d)} з урахуванням рельєфу`))
    : T(L(`Margin at ${km(S.d)}, free space`, `Запас на ${km(S.d)}, свободное пространство`, `Запас на ${km(S.d)}, вільний простір`));
  $('#margin').innerHTML = `${c.margin > 0 ? '+' : ''}${fmt(c.margin, 1)}<small>${T(L('dB', 'дБ', 'дБ'))}</small>`;
  const terr = S.tl !== null;
  const v = terr && c.margin < 20 ? (
    c.margin >= 10 ? ['ok', L('<b>Good margin, terrain included.</b> Trees, walls or buildings near the antennas can still eat some of it.', '<b>Хороший запас с учётом рельефа.</b> Деревья, стены или дома возле антенн ещё могут съесть его часть.', '<b>Добрий запас з урахуванням рельєфу.</b> Дерева, стіни чи будинки біля антен ще можуть з’їсти його частину.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin, terrain included.</b> Fading, trees or buildings near the antennas will drop packets.', '<b>Запас мал с учётом рельефа.</b> Из-за замираний, деревьев или домов возле антенн будут теряться пакеты.', '<b>Запас малий з урахуванням рельєфу.</b> Через завмирання, дерева чи будинки біля антен губитимуться пакети.')]
    : ['bad', L(`<b>Out of reach over this terrain.</b> The terrain costs ${dB(S.tl)} here. Raise an antenna (the path profile shows how much), put a relay on high ground, or use more antenna gain or a slower preset.`, `<b>Не достаёт через этот рельеф.</b> Рельеф отнимает здесь ${dB(S.tl)}. Поднимите антенну (профиль трассы покажет, насколько), поставьте ретранслятор на возвышенности или возьмите антенны с большим усилением или более медленный пресет.`, `<b>Через цей рельєф не дістає.</b> Рельєф забирає тут ${dB(S.tl)}. Підніміть антену (профіль траси покаже, наскільки), поставте ретранслятор на височині або візьміть антени з більшим підсиленням чи повільніший пресет.`)])
    : c.margin >= 20 ? ['ok', L('<b>Plenty of margin.</b> Enough to ride through fading, rain and some foliage on this path.', '<b>Запас большой.</b> Хватит, чтобы пережить замирания, дождь и немного листвы на трассе.', '<b>Запас великий.</b> Вистачить, щоб пережити завмирання, дощ і трохи листя на трасі.')]
    : c.margin >= 10 ? ['ok', L('<b>Good on a clear line of sight.</b> Trees, walls or a hill in the path can still eat this margin.', '<b>Хорошо при прямой видимости.</b> Деревья, стены или холм на трассе могут съесть этот запас.', '<b>Добре за прямої видимості.</b> Дерева, стіни чи пагорб на трасі можуть з’їсти цей запас.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin.</b> It should work on a perfectly clear path, but fading and obstacles will drop packets.', '<b>Запас мал.</b> На идеально чистой трассе должно работать, но из-за замираний и препятствий будут теряться пакеты.', '<b>Запас малий.</b> На ідеально чистій трасі має працювати, але через завмирання й перешкоди губитимуться пакети.')]
    : ['bad', L('<b>Out of reach even in free space.</b> Use higher antennas with more gain, shorter or thicker cable, or a slower preset.', '<b>Не достаёт даже в свободном пространстве.</b> Поднимите антенны и возьмите с большим усилением, укоротите или утолстите кабель, или выберите более медленный пресет.', '<b>Не дістає навіть у вільному просторі.</b> Підніміть антени й поставте з більшим підсиленням, укоротіть кабель або візьміть товщий, або виберіть повільніший пресет.')];
  const pi = pathInfo();
  $('#verdict').innerHTML = callout(v[0], T(v[1])) + (S.tl === null && c.margin >= 0 && (pi.worst < 0.6 || S.d > horizon(S.ha, S.hb))
    ? callout('warn', T(L('This assumes a clear path. Here the antennas are too low for the distance, so expect much less: see the path below.', 'Это при свободной трассе. Здесь антенны слишком низко для такого расстояния, так что реальный запас будет намного меньше: см. трассу ниже.', 'Це для вільної траси. Тут антени надто низько для такої відстані, тож реальний запас буде значно менший: див. трасу нижче.'))) : '');
  const hamNote = reg.ham && !S.ham ? callout('warn', T(L(`<b>${reg.code} is an amateur band.</b> The firmware accepts it only in licensed (ham) mode; tick “Licensed (ham) operator” if you hold a licence.`, `<b>${reg.code} — любительский диапазон.</b> Прошивка принимает его только в режиме радиолюбителя; отметьте «Лицензированный радиолюбитель», если у вас есть лицензия.`, `<b>${reg.code} — аматорський діапазон.</b> Прошивка приймає його лише в режимі радіоаматора; позначте «Ліцензований радіоаматор», якщо маєте ліцензію.`))) : '';
  $('#verdict').innerHTML += hamNote;
  $('#bstats').innerHTML = stats([
    [L('Link budget', 'Энергетика линии', 'Енергетика лінії'), dB(c.budget)],
    [L('Path loss at this distance', 'Потери на трассе', 'Втрати на трасі'), dB(c.pl)],
    ...(S.tl !== null ? [[L('Terrain, from the path profile', 'Рельеф, из профиля трассы', 'Рельєф, з профілю траси'), dB(S.tl)]] : []),
    [L('Sensitivity', 'Чувствительность', 'Чутливість'), dBm(c.sens)],
    [L('Transmit power used', 'Мощность передачи', 'Потужність передачі'), `${dBm(c.tx)}${c.capped ? ` <span class="badge warn">${esc(T(L(`capped from ${fmt(S.tx, S.tx % 1 ? 1 : 0)} dBm`, `снижено с ${fmt(S.tx, S.tx % 1 ? 1 : 0)} дБм`, `знижено з ${fmt(S.tx, S.tx % 1 ? 1 : 0)} дБм`)))}</span>` : ''}`],
    [L('EIRP of node A', 'ЭИИМ узла A', 'ЕІВП вузла A'), `${dBm(c.eirp)} · ${mW(c.eirp)}`],
    [L('ERP of node A', 'ЭИМ узла A', 'ЕВП вузла A'), `${dBm(c.eirp - 2.15)} · ${mW(c.eirp - 2.15)}`],
    [L('Cable and connectors', 'Кабели и разъёмы', 'Кабелі й роз’єми'), `A ${dB(c.lossA)} · B ${dB(c.lossB)}`],
  ]);
  // Range
  const hz = horizon(S.ha, S.hb);
  const flat = S.tl === null;
  // After a terrain hand-off the result holds for the profiled path only: give that path, reached or not
  const lim = flat ? Math.min(hz, c.fs10) : S.d;
  $('#range').innerHTML = `${km(lim).replace(/ (\S+)$/, '<small>$1</small>')}`;
  $('#rangeLbl').textContent = !flat ? T(c.margin >= 0
    ? L('Length of the path checked over terrain: the signal reaches the far end.', 'Длина трассы, проверенной по рельефу: сигнал её проходит.', 'Довжина траси, перевіреної за рельєфом: сигнал її проходить.')
    : L('Length of the path checked over terrain: the signal does not reach the far end.', 'Длина трассы, проверенной по рельефу: сигнал её не проходит.', 'Довжина траси, перевіреної за рельєфом: сигнал її не проходить.'))
    : hz < c.fs10 ? T(L('Limited by the radio horizon for these antenna heights.', 'Ограничено радиогоризонтом для этих высот антенн.', 'Обмежено радіогоризонтом для цих висот антен.')) : T(L('Free-space range with 10 dB in reserve.', 'Дальность в свободном пространстве с запасом 10 дБ.', 'Дальність у вільному просторі із запасом 10 дБ.'));
  $('#rstats').innerHTML = stats([
    ...(flat ? [[L('Radio horizon', 'Радиогоризонт', 'Радіогоризонт'), km(hz)]] : []),
    [L('Free space, 10 dB reserve', 'Своб. пространство, запас 10 дБ', 'Вільний простір, запас 10 дБ'), km(c.fs10)],
    [L('Free space, no reserve', 'Своб. пространство, без запаса', 'Вільний простір, без запасу'), km(c.fs0)],
  ]);
  const rn = [];
  if (!flat) rn.push(callout('ok', T(L('<b>Your path was checked over real terrain</b> in the path profile, so the result holds only for this path. The free-space figures are the best case for other paths, before terrain and the curve of the Earth.', '<b>Ваша трасса проверена по реальному рельефу</b> в профиле трассы, поэтому результат верен только для неё. Цифры для свободного пространства — лучший случай для других трасс, без рельефа и кривизны Земли.', '<b>Вашу трасу перевірено за реальним рельєфом</b> у профілі траси, тож результат стосується лише її. Цифри для вільного простору — найкращий випадок для інших трас, без рельєфу й кривини Землі.'))));
  if (flat && c.fs10 > hz) rn.push(callout('', T(L(`<b>The Earth gets in the way first.</b> On a clear path the signal could reach ${km(c.fs10)}, but from ${m(S.ha)} and ${m(S.hb)} the two antennas lose sight of each other after ${km(hz)}. Height matters more than power: raising the lower antenna is the cheapest upgrade.`, `<b>Раньше мешает Земля.</b> На чистой трассе сигнал дошёл бы на ${km(c.fs10)}, но с высот ${m(S.ha)} и ${m(S.hb)} антенны теряют друг друга из виду через ${km(hz)}. Высота важнее мощности: поднять нижнюю антенну — самое дешёвое улучшение.`, `<b>Спершу заважає Земля.</b> На чистій трасі сигнал дійшов би на ${km(c.fs10)}, але з висот ${m(S.ha)} і ${m(S.hb)} антени втрачають одна одну з поля зору через ${km(hz)}. Висота важливіша за потужність: підняти нижню антену — найдешевше покращення.`))));
  rn.push(callout('warn', T(L('Free space is the best case. In a town or forest, expect a few kilometres between handhelds at street level; mountain tops and tall masts make the long records.', 'Свободное пространство — лучший случай. В городе или лесу между носимыми узлами на уровне улицы ждите несколько километров; рекорды дальности ставят с вершин гор и высоких мачт.', 'Вільний простір — найкращий випадок. У місті чи лісі між портативними вузлами на рівні вулиці розраховуйте на кілька кілометрів; рекорди дальності ставлять із вершин гір і високих щогл.'))));
  $('#rnotes').innerHTML = rn.join('');
  if (!c.chk.ok) {
    $('#margin').innerHTML = '—';
    $('#verdict').innerHTML = callout('bad', chipText(c, S.p)) + hamNote;
    $('#bstats').innerHTML = stats([
      [L('Path loss at this distance', 'Потери на трассе', 'Втрати на трасі'), dB(c.pl)],
      [L('Transmit power used', 'Мощность передачи', 'Потужність передачі'), dBm(c.tx)],
      [L('EIRP of node A', 'ЭИИМ узла A', 'ЕІВП вузла A'), `${dBm(c.eirp)} · ${mW(c.eirp)}`],
      [L('Cable and connectors', 'Кабели и разъёмы', 'Кабелі й роз’єми'), `A ${dB(c.lossA)} · B ${dB(c.lossB)}`],
    ]);
    $('#range').innerHTML = '—';
    $('#rangeLbl').textContent = T(L('No range: this chip cannot run these settings.', 'Дальности нет: этот чип не работает с такими настройками.', 'Дальності немає: цей чип не працює з такими налаштуваннями.'));
    $('#rstats').innerHTML = flat ? stats([[L('Radio horizon', 'Радиогоризонт', 'Радіогоризонт'), km(hz)]]) : '';
    $('#rnotes').innerHTML = '';
  }
  renderPath();
  renderCmp();
  renderCoax();
  markFields();
  save();
}

// Fields holding a value outside their limits, and a warning over the results while one of them counts
const NUM_LABELS = { f: [D.freq], sens: [D.sensIn], tx: [D.tx], ga: [D.sideA, D.gain], gb: [D.sideB, D.gain], ha: [D.sideA, D.height], hb: [D.sideB, D.height], la: [D.sideA, D.len], lb: [D.sideB, D.len], na: [D.sideA, D.conn], nb: [D.sideB, D.conn], d: [D.dist] };
function markFields() {
  const shown = v => fmt(v, Number.isInteger(v) ? 0 : Math.min(3, (String(v).split('.')[1] || '').length));
  for (const k of Object.keys(NUMS)) {
    const on = k in badNums, [lo, hi] = NUMS[k];
    $('#' + k).ariaInvalid = on ? 'true' : 'false';
    $(`#${k}Err`).textContent = !on ? '' : INTS.includes(k)
      ? T(L(`Not used: enter a whole number from ${shown(lo)} to ${shown(hi)}.`, `Не принято: введите целое число от ${shown(lo)} до ${shown(hi)}.`, `Не прийнято: введіть ціле число від ${shown(lo)} до ${shown(hi)}.`))
      : T(L(`Not used: enter a number from ${shown(lo)} to ${shown(hi)}.`, `Не принято: введите число от ${shown(lo)} до ${shown(hi)}.`, `Не прийнято: введіть число від ${shown(lo)} до ${shown(hi)}.`));
    $(`#${k}Err`).hidden = !on;
  }
  const used = Object.keys(badNums).filter(k => k !== 'sens' || S.chip === 'custom');
  const list = used.map(k => `${esc(NUM_LABELS[k].map(x => T(x)).join(' · '))} = ${shown(S[k])}`).join(', ');
  $('#stale').innerHTML = used.length ? callout('bad', T(L(`<b>The result is not for the value you typed.</b> It still uses ${list}. Correct the marked field to update it.`, `<b>Результат посчитан не для введённого значения.</b> В нём по-прежнему ${list}. Исправьте отмеченное поле, чтобы его обновить.`, `<b>Результат пораховано не для введеного значення.</b> У ньому досі ${list}. Виправте позначене поле, щоб його оновити.`))) : '';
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
  $('#terrA').href = '../lora-path-profile/' + (S.pp ? '#' + S.pp : '');
  if (S.tl !== null) {
    const link = `<a href="../lora-path-profile/${S.pp ? '#' + esc(S.pp) : ''}">${esc(T(L('path profile', 'профиле трассы', 'профілі траси')))}</a>`;
    $('#pnotes').innerHTML = S.tl > 0
      ? callout('warn', T(L(`<b>Terrain checked in the ${link}.</b> Its diffraction loss over that terrain, ${dB(S.tl)}, is in the path loss above. Change the distance, a height or the frequency here and it no longer applies.`, `<b>Рельеф проверен в ${link}.</b> Дифракционные потери на этом рельефе, ${dB(S.tl)}, уже входят в потери на трассе выше. Если изменить здесь расстояние, высоту или частоту, они перестают действовать.`, `<b>Рельєф перевірено в ${link}.</b> Дифракційні втрати на цьому рельєфі, ${dB(S.tl)}, уже входять у втрати на трасі вище. Якщо змінити тут відстань, висоту чи частоту, вони перестають діяти.`)))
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
  const rows = presetsOf(reg).map(k => {
    const c = calc(k);
    const cells = !c.chk.ok ? [`<b>${PRESETS[k].name}</b>`, '—', '—', `<span class="fine">${esc(T(L('not on this chip', 'не на этом чипе', 'не на цьому чипі')))}</span>`, '—']
      : [`<b>${PRESETS[k].name}</b>`, dBm(c.sens) + (c.chk.top ? ` <span class="fine">${esc(T(L('extrapolated', 'экстраполяция', 'екстраполяція')))}</span>` : '')
        + (S.chip === 'custom' && k !== S.p ? ` <span class="fine">${esc(T(L('scaled', 'пересчитано', 'перераховано')))}</span>` : ''), dB(c.budget), `<span class="${c.margin < 0 ? 'neg' : c.margin < 10 ? 'thin' : ''}">${c.margin > 0 ? '+' : ''}${dB(c.margin)}</span>`, km(c.fs10)];
    return `<tr${k === S.p ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  });
  $('#cmpNote').hidden = S.chip !== 'custom';
  $('#cmpNote').textContent = S.chip === 'custom' ? T(L(`Your sensitivity is for ${PRESETS[S.p].name}. Rows marked “scaled” move it by the SX1262’s difference between the presets.`, `Ваша чувствительность указана для ${PRESETS[S.p].name}. В строках с пометкой «пересчитано» она сдвинута на разницу между пресетами у SX1262.`, `Вашу чутливість указано для ${PRESETS[S.p].name}. У рядках із позначкою «перераховано» її зсунуто на різницю між пресетами у SX1262.`)) : '';
  $('#cmp').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
}

function renderCoax() {
  $('#coaxH').textContent = T(L(`Cable loss at ${fmt(S.f, 1)} MHz`, `Потери в кабеле на ${fmt(S.f, 1)} МГц`, `Втрати в кабелі на ${fmt(S.f, 1)} МГц`));
  const heads = [L('Cable', 'Кабель', 'Кабель'), L('Per 1 m', 'На 1 м', 'На 1 метр'), L('Per 10 m', 'На 10 м', 'На 10 метрів'), L('Velocity factor', 'Коэфф. укорочения', 'Коеф. укорочення')];
  $('#coax').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${COAX.map(c => {
    const a = coaxLoss(c, S.f) / 100;
    const cells = [`<b>${esc(c.name)}</b>${c.note === 'typ' ? ` <span class="fine">${esc(T(L('typical', 'типовое', 'типове')))}</span>` : ''}`, dB(a, 2), dB(a * 10), fmt(c.vf, 2)];
    return `<tr${c.name === S.ca || c.name === S.cb ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  }).join('')}</tbody>`;
}

function buildForm() {
  const reg = REGION[S.r];
  $('#region').innerHTML = REGS.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('');
  $('#preset').innerHTML = presetsOf(reg).map(k => `<option value="${k}"${k === S.p ? ' selected' : ''}>${PRESETS[k].name}</option>`).join('');
  $('#chip').innerHTML = Object.entries(CHIPS).map(([k, c]) => `<option value="${k}"${k === S.chip ? ' selected' : ''}>${esc(T(c.name))}</option>`).join('');
  const cab = sel => `<option value=""${sel === '' ? ' selected' : ''}>${esc(T(L('none', 'нет', 'немає')))}</option>` + COAX.map(c => `<option${c.name === sel ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  $('#ca').innerHTML = cab(S.ca); $('#cb').innerHTML = cab(S.cb);
  for (const k of ['f', 'sens', 'tx', 'ga', 'gb', 'ha', 'hb', 'la', 'lb', 'na', 'nb', 'd']) $('#' + k).value = S[k];
  for (const k in badNums) $('#' + k).value = badNums[k];
  $('#ham').checked = S.ham;
}

function save() {
  const p = new URLSearchParams();
  for (const k of ['r', 'p', 'f', 'chip', 'tx', 'ga', 'gb', 'ha', 'hb', 'd']) p.set(k, S[k]);
  if (S.chip === 'custom') p.set('sens', S.sens);
  for (const k of ['ca', 'cb', 'la', 'lb', 'na', 'nb']) if (S[k]) p.set(k, S[k]);
  if (S.tl !== null) p.set('tl', S.tl);
  if (S.tl !== null && S.pp) p.set('pp', S.pp);
  if (S.ham) p.set('ham', '1');
  history.replaceState(null, '', '#' + p.toString());
}

$('#form').addEventListener('submit', e => e.preventDefault());
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (!NUMS[t.id]) return;
  if (setNum(t.id, t.value) && ['d', 'ha', 'hb', 'f'].includes(t.id)) { S.tl = null; S.pp = ''; }
  render();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'region') {
    // A power still at the old region's default moves to the new one's; a power typed by hand stays, under the new cap.
    const atDefault = S.tx === txDefault(S.r, S.chip);
    S.r = t.value; S.p = ''; S.f = 0; S.tl = null; S.pp = '';
    if (atDefault) S.tx = txDefault(S.r, S.chip); else if (!S.ham) S.tx = Math.min(REGION[S.r].pow, S.tx);
    delete badNums.f; fixDefaults(); buildForm();
  }
  else if (t.id === 'preset') S.p = t.value;
  else if (t.id === 'chip') {
    // As on a region switch: a power still at the old chip's default moves to the new chip's
    const atDefault = S.tx === txDefault(S.r, S.chip);
    S.chip = t.value;
    if (atDefault) { S.tx = txDefault(S.r, S.chip); if (!('tx' in badNums)) $('#tx').value = S.tx; }
  }
  else if (t.id === 'ham') S.ham = t.checked;
  else if (t.id === 'ca' || t.id === 'cb') {
    // A cable with no length gets 5 m, which also replaces a length marked out of range
    S[t.id] = t.value; const l = t.id === 'ca' ? 'la' : 'lb';
    if (t.value && !S[l]) { delete badNums[l]; S[l] = 5; $('#' + l).value = 5; }
  }
  else return;
  render();
});
$('#reset').addEventListener('click', () => { Object.assign(S, DEFAULTS); for (const k in badNums) delete badNums[k]; S.tx = txDefault(S.r, S.chip); fixDefaults(); buildForm(); render(); });
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

RH.applyDict(D);
buildForm();
render();
