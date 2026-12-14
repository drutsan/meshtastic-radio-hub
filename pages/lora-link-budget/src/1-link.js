// Link budget page
const { T, $, $$, esc, fmt } = RH;
const D = {
  setH: L('The link', 'Радиолиния'),
  region: L('Region', 'Регион'), preset: L('Preset', 'Пресет'), freq: L('Frequency, MHz', 'Частота, МГц'),
  chip: L('Radio chip', 'Радиочип'), sensIn: L('Receiver sensitivity, dBm', 'Чувствительность приёмника, дБм'),
  tx: L('Transmit power, dBm', 'Мощность передатчика, дБм'),
  sideA: L('Node A', 'Узел A'), sideB: L('Node B', 'Узел B'),
  gain: L('Antenna gain, dBi', 'Усиление антенны, дБи'), height: L('Height above ground, m', 'Высота над землёй, м'),
  cable: L('Cable', 'Кабель'), len: L('Cable length, m', 'Длина кабеля, м'), conn: L('Connector pairs', 'Пар разъёмов'),
  dist: L('Distance between them, km', 'Расстояние между ними, км'),
  reset: L('Reset to defaults', 'Сбросить'),
  rangeH: L('Range', 'Дальность'),
  pathH: L('Path and Fresnel zone', 'Трасса и зона Френеля'),
  terrLink: L('Check a real path over terrain in the path profile', 'Проверить реальную трассу по рельефу в профиле трассы'),
  pathHint: L('Flat ground with the curve of the Earth (k = 4/3), not real terrain. Heights are stretched so you can see the zone; the shaded shape is the first Fresnel zone and the dashed line is 60% of it, the part that should stay clear.', 'Ровная земля с учётом кривизны Земли (k = 4/3), без реального рельефа. Высоты растянуты, чтобы зону было видно; заливка — первая зона Френеля, пунктир — её 60%, которые должны быть свободны.'),
  cmpHint: L('Same antennas, cables and distance. Each step to a slower preset buys about 2.5 dB of margin and costs more time on air.', 'Те же антенны, кабели и расстояние. Каждый шаг к более медленному пресету даёт около 2,5 дБ запаса и стоит больше времени в эфире.'),
  coaxHint: L('Loss of common coax at the frequency above. Thin cable eats range fast: every 6 dB lost halves the free-space distance.', 'Потери распространённых кабелей на частоте выше. Тонкий кабель быстро съедает дальность: каждые потерянные 6 дБ вдвое сокращают дальность в свободном пространстве.'),
  ab1h: L('How it is calculated', 'Как считается'),
  ab1: L('Link budget = transmit power + both antenna gains − cable and connector losses − receiver sensitivity. Free-space path loss = 32.45 + 20·log10(km) + 20·log10(MHz). Radio horizon = 4.12·(√h1 + √h2) km with heights in metres (ITU-R P.526, k = 4/3). First Fresnel zone radius = 17.32·√(d1·d2 / (f·d)) m with f in GHz and d in km (ITU-R P.530); keep at least 60% of it clear. Free space is the best case: trees, buildings and hills add tens of decibels, so use a terrain tool for real paths.', 'Энергетика линии = мощность передатчика + усиление обеих антенн − потери в кабелях и разъёмах − чувствительность приёмника. Потери в свободном пространстве = 32,45 + 20·lg(км) + 20·lg(МГц). Радиогоризонт = 4,12·(√h1 + √h2) км при высотах в метрах (МСЭ-R P.526, k = 4/3). Радиус первой зоны Френеля = 17,32·√(d1·d2 / (f·d)) м при f в ГГц и d в км (МСЭ-R P.530); свободными должны быть хотя бы 60%. Свободное пространство — лучший случай: деревья, дома и холмы добавляют десятки децибел, поэтому для реальных трасс нужен расчёт по рельефу.'),
  ab2h: L('Sources', 'Источники'),
  ab2: L('Sensitivity: Semtech SX1261/2 datasheet Rev 2.1 (SF7 and SF12 points, boosted receive gain, which Meshtastic turns on by default in NodeDB.cpp), SX1276 datasheet Rev 4 (863–1020 MHz table), LR1110 Rev 1.3 and LR1121 Rev 2.0; between the published points the figure is interpolated at 2.5 dB per spreading factor. Cable: Times Microwave LMR datasheets, Belden RG tables, typical reference figures for РК cables. Connectors: 0.15 dB per mated pair, the N-type maximum (Amphenol RF); SMA is lower, a U.FL pair up to 0.24 dB (TE).', 'Чувствительность: даташит Semtech SX1261/2 Rev 2.1 (точки SF7 и SF12, усиленное усиление приёма, которое Meshtastic включает по умолчанию в NodeDB.cpp), даташит SX1276 Rev 4 (таблица 863–1020 МГц), LR1110 Rev 1.3 и LR1121 Rev 2.0; между опубликованными точками значение интерполируется по 2,5 дБ на шаг SF. Кабели: даташиты Times Microwave LMR, таблицы Belden для RG, типовые справочные значения для РК. Разъёмы: 0,15 дБ на пару — максимум для N (Amphenol RF); у SMA меньше, у пары U.FL до 0,24 дБ (TE).'),
};

// Receiver sensitivity, dBm. [SF7, SF12] per bandwidth from the datasheets, or a full SF table for SX1276.
const CHIPS = {
  sx126x: { name: L('SX1262 / SX1268, boosted receive gain (Meshtastic default)', 'SX1262 / SX1268, усиленный приём (по умолчанию в Meshtastic)'), tab: { 10.4: [-134, -148], 125: [-124, -137], 250: [-121, -134], 500: [-117, -129] }, off: 0 },
  sx126x_ps: { name: L('SX1262 / SX1268, power-saving receive gain', 'SX1262 / SX1268, экономичный режим приёма'), tab: { 10.4: [-134, -148], 125: [-124, -137], 250: [-121, -134], 500: [-117, -129] }, off: 4 },
  sx127x: { name: L('SX1276 / SX1278 (older boards, RFM95, Ra-01)', 'SX1276 / SX1278 (старые платы, RFM95, Ra-01)'), full: {
    62.5: [-121, -126, -129, -132, -135, -137, -139], 125: [-118, -123, -126, -129, -132, -133, -136],
    250: [-115, -120, -123, -125, -128, -130, -133], 500: [-111, -116, -119, -122, -125, -128, -130] } },
  lr11xx: { name: L('LR1110 / LR1121, boosted receive gain', 'LR1110 / LR1121, усиленный приём'), tab: { 62.5: [-130, -144], 125: [-127, -141], 250: [-124, -138], 500: [-121, -134] }, off: 0 },
  custom: { name: L('Other: type the sensitivity', 'Другой: ввести чувствительность') },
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
const lang0 = (navigator.language || '').toLowerCase();
const defRegion = /^ru\b/.test(lang0) ? 'RU' : /^kk\b/.test(lang0) ? 'KZ_863' : 'EU_868';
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

const dB = v => `${fmt(v, 1)} ${T(L('dB', 'дБ'))}`;
const dBm = v => `${fmt(v, 1)} ${T(L('dBm', 'дБм'))}`;
const km = v => v >= 100 ? `${fmt(v, 0)} ${T(L('km', 'км'))}` : v >= 10 ? `${fmt(v, 1)} ${T(L('km', 'км'))}` : v >= 1 ? `${fmt(v, 2)} ${T(L('km', 'км'))}` : `${fmt(v * 1000, 0)} ${T(L('m', 'м'))}`;
const m = v => `${fmt(v, v < 10 ? 1 : 0)} ${T(L('m', 'м'))}`;
const mW = dbm => { const w = 10 ** (dbm / 10); return w >= 1000 ? `${fmt(w / 1000, 2)} ${T(L('W', 'Вт'))}` : `${fmt(w, w < 10 ? 1 : 0)} ${T(L('mW', 'мВт'))}`; };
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
  $('#sensNote').textContent = T(L(`${PRESETS[S.p].name}: ${fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0)} kHz, SF${c.pp.sf} → sensitivity ${fmt(c.sens, 1)} dBm`, `${PRESETS[S.p].name}: ${fmt(c.pp.bw, c.pp.bw % 1 ? 1 : 0)} кГц, SF${c.pp.sf} → чувствительность ${fmt(c.sens, 1)} дБм`));
  $('#customSens').hidden = S.chip !== 'custom';
  $('#txNote').textContent = T(L(`Firmware cap in ${reg.code}: ${reg.pow} dBm. Most SX1262 boards top out at 22 dBm; boards with an extra amplifier go higher.`, `Предел прошивки в ${reg.code}: ${reg.pow} дБм. Большинство плат на SX1262 выдают максимум 22 дБм; платы с дополнительным усилителем — больше.`));
  // Margin
  $('#marginH').textContent = S.tl !== null ? T(L(`Margin at ${km(S.d)}, terrain included`, `Запас на ${km(S.d)} с учётом рельефа`))
    : T(L(`Margin at ${km(S.d)}, free space`, `Запас на ${km(S.d)}, свободное пространство`));
  $('#margin').innerHTML = `${c.margin > 0 ? '+' : ''}${fmt(c.margin, 1)}<small>${T(L('dB', 'дБ'))}</small>`;
  const terr = S.tl !== null;
  const v = terr && c.margin < 20 ? (
    c.margin >= 10 ? ['ok', L('<b>Good margin, terrain included.</b> Trees, walls or buildings near the antennas can still eat some of it.', '<b>Хороший запас с учётом рельефа.</b> Деревья, стены или дома возле антенн ещё могут съесть его часть.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin, terrain included.</b> Fading, trees or buildings near the antennas will drop packets.', '<b>Запас мал даже с учётом рельефа.</b> Замирания, деревья или дома возле антенн будут терять пакеты.')]
    : ['bad', L(`<b>Out of reach over this terrain.</b> The terrain costs ${dB(S.tl)} here. Raise an antenna (the path profile shows how much), put a relay on high ground, or use more antenna gain or a slower preset.`, `<b>Не достаёт через этот рельеф.</b> Рельеф отнимает здесь ${dB(S.tl)}. Поднимите антенну (профиль трассы покажет, насколько), поставьте ретранслятор на возвышенности или возьмите антенны с большим усилением или более медленный пресет.`)])
    : c.margin >= 20 ? ['ok', L('<b>Plenty of margin.</b> Enough to ride through fading, rain and some foliage on this path.', '<b>Запас большой.</b> Хватит, чтобы пережить замирания, дождь и немного листвы на трассе.')]
    : c.margin >= 10 ? ['ok', L('<b>Good on a clear line of sight.</b> Trees, walls or a hill in the path can still eat this margin.', '<b>Хорошо при прямой видимости.</b> Деревья, стены или холм на трассе могут съесть этот запас.')]
    : c.margin >= 0 ? ['warn', L('<b>Thin margin.</b> It should work on a perfectly clear path, but fading and obstacles will drop packets.', '<b>Запас мал.</b> На идеально чистой трассе должно работать, но замирания и препятствия будут терять пакеты.')]
    : ['bad', L('<b>Out of reach even in free space.</b> Use higher antennas with more gain, shorter or thicker cable, or a slower preset.', '<b>Не достаёт даже в свободном пространстве.</b> Поднимите антенны и возьмите с большим усилением, укоротите или утолстите кабель, или выберите более медленный пресет.')];
  const pi = pathInfo();
  $('#verdict').innerHTML = callout(v[0], T(v[1])) + (S.tl === null && c.margin >= 0 && (pi.worst < 0.6 || S.d > horizon(S.ha, S.hb))
    ? callout('warn', T(L('This assumes a clear path. Here the antennas are too low for the distance, so expect much less: see the path below.', 'Это при свободной трассе. Здесь антенны слишком низко для такого расстояния, так что реальный запас будет намного меньше: см. трассу ниже.'))) : '');
  $('#bstats').innerHTML = stats([
    [L('Link budget', 'Энергетика линии'), dB(c.budget)],
    [L('Path loss at this distance', 'Потери на трассе'), dB(c.pl)],
    ...(S.tl !== null ? [[L('Terrain, from the path profile', 'Рельеф, из профиля трассы'), dB(S.tl)]] : []),
    [L('Sensitivity', 'Чувствительность'), dBm(c.sens)],
    [L('EIRP of node A', 'ЭИИМ узла A'), `${dBm(c.eirp)} · ${mW(c.eirp)}`],
    [L('ERP of node A', 'ЭИМ узла A'), `${dBm(c.eirp - 2.15)} · ${mW(c.eirp - 2.15)}`],
    [L('Cable and connectors', 'Кабели и разъёмы'), `A ${dB(c.lossA)} · B ${dB(c.lossB)}`],
  ]);
  // Range
  const hz = horizon(S.ha, S.hb);
  const flat = S.tl === null;
  const lim = flat ? Math.min(hz, c.fs10) : c.fs10;
  $('#range').innerHTML = `${km(lim).replace(/ (\S+)$/, '<small>$1</small>')}`;
  $('#rangeLbl').textContent = flat && hz < c.fs10 ? T(L('Limited by the radio horizon for these antenna heights.', 'Ограничено радиогоризонтом для этих высот антенн.')) : T(L('Free-space range with 10 dB in reserve.', 'Дальность в свободном пространстве с запасом 10 дБ.'));
  $('#rstats').innerHTML = stats([
    ...(flat ? [[L('Radio horizon', 'Радиогоризонт'), km(hz)]] : []),
    [L('Free space, 10 dB reserve', 'Своб. пространство, запас 10 дБ'), km(c.fs10)],
    [L('Free space, no reserve', 'Своб. пространство, без запаса'), km(c.fs0)],
  ]);
  const rn = [];
  if (!flat) rn.push(callout('ok', T(L('<b>Your path was checked over real terrain</b> in the path profile, so the flat-ground radio horizon does not apply to it.', '<b>Ваша трасса проверена по реальному рельефу</b> в профиле трассы, поэтому радиогоризонт над ровной землёй к ней не относится.'))));
  if (flat && c.fs10 > hz) rn.push(callout('', T(L(`<b>The Earth gets in the way first.</b> On a clear path the signal could reach ${km(c.fs10)}, but from ${m(S.ha)} and ${m(S.hb)} the two antennas lose sight of each other after ${km(hz)}. Height matters more than power: raising the lower antenna is the cheapest upgrade.`, `<b>Раньше мешает Земля.</b> На чистой трассе сигнал дошёл бы на ${km(c.fs10)}, но с высот ${m(S.ha)} и ${m(S.hb)} антенны теряют друг друга из виду через ${km(hz)}. Высота важнее мощности: поднять нижнюю антенну — самое дешёвое улучшение.`))));
  rn.push(callout('warn', T(L('Free space is the best case. In a town or forest, expect a few kilometres between handhelds at street level; mountain tops and tall masts make the long records.', 'Свободное пространство — лучший случай. В городе или лесу между носимыми узлами на уровне улицы ждите несколько километров; рекорды дальности ставят с вершин гор и высоких мачт.'))));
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
  $('#profile').innerHTML = `<svg viewBox="0 0 1000 250" role="img" aria-label="${esc(T(L('Path profile', 'Профиль трассы')))}">
    <polygon class="zone${blocked ? ' bad' : ''}" points="${zone}"/><polyline class="sixty" points="${sixty}"/>
    <polygon class="ground" points="${ground}"/>
    <line class="los" x1="${X(0)}" y1="${Y(h1)}" x2="${X(d)}" y2="${Y(h2)}"/>
    <line class="mast" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(h1)}"/><line class="mast" x1="${X(d)}" y1="${Y(0)}" x2="${X(d)}" y2="${Y(h2)}"/>
    <circle class="node" cx="${X(0)}" cy="${Y(h1)}" r="6"/><circle class="node" cx="${X(d)}" cy="${Y(h2)}" r="6"/>
    <text x="${X(0) + 12}" y="${Y(h1) - 8}">A · ${esc(m(h1))}</text><text x="${X(d) - 12}" y="${Y(h2) - 8}" text-anchor="end">B · ${esc(m(h2))}</text>
    <text x="500" y="246" text-anchor="middle">${esc(km(d))}</text></svg>`;
  $('#pstats').innerHTML = stats([
    [L('Fresnel radius at midpoint', 'Радиус зоны Френеля посередине'), m(F1)],
    [L('60% of it', '60% от него'), m(0.6 * F1)],
    [L('Earth bulge at midpoint', 'Выпуклость Земли посередине'), m(bm)],
    [L('Worst clearance', 'Худший просвет'), worst.r >= 1 ? T(L('full zone clear', 'зона свободна полностью')) : `${fmt(Math.max(worst.r, -9.99) * 100, 0)}% ${T(L('of the zone', 'зоны'))}`],
  ]);
  $('#pathHint').textContent = T(S.tl === null ? D.pathHint : L('Flat ground with the curve of the Earth (k = 4/3). The path profile drew this path over the real ground; this picture is only the flat-ground reference.', 'Ровная земля с учётом кривизны Земли (k = 4/3). Профиль трассы построил эту трассу по реальному рельефу; эта картинка — только сравнение с ровной землёй.'));
  if (S.tl !== null) {
    const link = `<a href="../lora-path-profile/">${esc(T(L('path profile', 'профиле трассы')))}</a>`;
    $('#pnotes').innerHTML = S.tl > 0
      ? callout('warn', T(L(`<b>Terrain checked in the ${link}.</b> Its knife-edge estimate, ${dB(S.tl)}, is in the path loss above. Change the distance, a height or the frequency here and it no longer applies.`, `<b>Рельеф проверен в ${link}.</b> Оценка потерь на препятствии, ${dB(S.tl)}, уже входит в потери на трассе выше. Если изменить здесь расстояние, высоту или частоту, она перестаёт действовать.`)))
      : callout('ok', T(L(`<b>Terrain checked in the ${link}.</b> No obstacle loss over the real ground for these heights, so the flat-ground warnings do not apply.`, `<b>Рельеф проверен в ${link}.</b> Для этих высот препятствия на реальном рельефе не добавляют потерь, так что предупреждения для ровной земли не нужны.`)));
    return;
  }
  const pn = [];
  if (S.d > horizon(h1, h2)) pn.push(callout('bad', T(L(`<b>Beyond the radio horizon.</b> At ${km(d)} the Earth itself blocks the straight path between ${m(h1)} and ${m(h2)}.`, `<b>За радиогоризонтом.</b> На ${km(d)} прямую трассу между ${m(h1)} и ${m(h2)} закрывает сама Земля.`))));
  if (blocked) pn.push(callout('warn', T(L(`<b>The Fresnel zone touches the ground.</b> Even over flat land the signal loses several decibels. Antennas at about ${m(need)} or more at both ends keep 60% of the zone clear over this distance.`, `<b>Зона Френеля касается земли.</b> Даже над ровной местностью сигнал теряет несколько децибел. Антенны на высоте около ${m(need)} и выше с обеих сторон оставят свободными 60% зоны на этом расстоянии.`))));
  else pn.push(callout('ok', T(L(`<b>Clear over flat ground.</b> At least 60% of the first Fresnel zone stays above the ground. Real obstacles — roofs, trees, hills — must also stay below the dashed line.`, `<b>Над ровной землёй трасса свободна.</b> Не меньше 60% первой зоны Френеля остаётся над землёй. Реальные препятствия — крыши, деревья, холмы — тоже должны быть ниже пунктира.`))));
  $('#pnotes').innerHTML = pn.join('');
}

function renderCmp() {
  const reg = REGION[S.r];
  $('#cmpH').textContent = T(L(`Presets in ${reg.code}`, `Пресеты в ${reg.code}`));
  const heads = [L('Preset', 'Пресет'), L('Sensitivity', 'Чувствительность'), L('Link budget', 'Энергетика'), L(`Margin at ${km(S.d)}`, `Запас на ${km(S.d)}`), L('Free space, 10 dB reserve', 'Своб. простр., запас 10 дБ')];
  const rows = regionPresets(reg, '28').map(k => {
    const c = calc(k);
    const cells = [`<b>${PRESETS[k].name}</b>`, dBm(c.sens), dB(c.budget), `<span class="${c.margin < 0 ? 'neg' : c.margin < 10 ? 'thin' : ''}">${c.margin > 0 ? '+' : ''}${dB(c.margin)}</span>`, km(c.fs10)];
    return `<tr${k === S.p ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  });
  $('#cmp').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
}

function renderCoax() {
  $('#coaxH').textContent = T(L(`Cable loss at ${fmt(S.f, 1)} MHz`, `Потери в кабеле на ${fmt(S.f, 1)} МГц`));
  const heads = [L('Cable', 'Кабель'), L('Per 1 m', 'На 1 м'), L('Per 10 m', 'На 10 м'), L('Velocity factor', 'Коэфф. укорочения')];
  $('#coax').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${COAX.map(c => {
    const a = coaxLoss(c, S.f) / 100;
    const cells = [`<b>${esc(c.name)}</b>${c.note === 'typ' ? ` <span class="fine">${esc(T(L('typical', 'типовое')))}</span>` : ''}`, dB(a), dB(a * 10), fmt(c.vf, 2)];
    return `<tr${c.name === S.ca || c.name === S.cb ? ' class="pick"' : ''}>${cells.map((x, i) => `<td data-label="${esc(T(heads[i]))}"${i ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`;
  }).join('')}</tbody>`;
}

function buildForm() {
  const reg = REGION[S.r];
  $('#region').innerHTML = REGS.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('');
  $('#preset').innerHTML = regionPresets(reg, '28').map(k => `<option value="${k}"${k === S.p ? ' selected' : ''}>${PRESETS[k].name}</option>`).join('');
  $('#chip').innerHTML = Object.entries(CHIPS).map(([k, c]) => `<option value="${k}"${k === S.chip ? ' selected' : ''}>${esc(T(c.name))}</option>`).join('');
  const cab = sel => `<option value=""${sel === '' ? ' selected' : ''}>${esc(T(L('none', 'нет')))}</option>` + COAX.map(c => `<option${c.name === sel ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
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
