// The page: form, terrain loading and upload, verdict, stats and the SVG cut.
const { $, $$, esc, fmt } = RH;
const LICENCE_URL = 'https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf';
const DEM_URL = 'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM';
const NE_URL = 'https://www.naturalearthdata.com/';
const MAX_KM = 500;

const D = {
  setH: L('The path', 'Трасса'),
  sideA: L('Point A', 'Точка A'), sideB: L('Point B', 'Точка B'),
  where: L('Coordinates, map link or locator', 'Координаты, ссылка на карту или локатор'),
  height: L('Antenna height above ground, m', 'Высота антенны над землёй, м'),
  swap: L('Swap A and B', 'Поменять A и B местами'),
  region: L('Region', 'Регион'), freq: L('Frequency, MHz', 'Частота, МГц'),
  kH: L('Refraction (k-factor)', 'Рефракция (k-фактор)'),
  k43: L('4/3, normal', '4/3, обычная'), k1: L('1, no bending', '1, без изгиба'), k23: L('2/3, worst case', '2/3, худший случай'),
  reset: L('Reset to the example', 'Вернуть пример'),
  privacy: L('Coordinates stay in your browser; the part after # is never sent to a server. Built-in terrain loads from this site one 1° cell at a time, so its server logs can show which cells were opened.', 'Координаты остаются в вашем браузере: часть адреса после # никогда не отправляется на сервер. Встроенный рельеф загружается с этого сайта клетками по 1°, поэтому в журналах сервера видно, какие клетки открывались.'),
  resH: L('Worst Fresnel zone clearance', 'Худший просвет зоны Френеля'),
  toLb: L('Open in the link budget', 'Открыть в калькуляторе радиолинии'),
  terrH: L('Terrain', 'Рельеф'),
  dropT: L('Drop the files here, or choose them', 'Перетащите файлы сюда или выберите их'),
  uploadNote: L('GLO-90 GeoTIFF tiles from the Copernicus bucket and SRTM .hgt files work. Files are read in your browser and kept until you close the page; nothing is uploaded.', 'Подходят тайлы GLO-90 GeoTIFF из хранилища Copernicus и файлы SRTM .hgt. Файлы читаются в браузере и хранятся, пока открыта страница; ничего никуда не загружается.'),
  cutH: L('Terrain cut and Fresnel zone', 'Разрез рельефа и зона Френеля'),
  ab1h: L('How it is calculated', 'Как считается'),
  ab1: L('The path follows the great circle between the two points on a sphere of 6371 km, sampled every 45 m (fewer samples on paths over 90 km, at most 2001). Ground height comes from the terrain model by bilinear interpolation. The Earth bulge d1·d2/(2kR) is added to the ground with the chosen k-factor. First Fresnel zone radius = 17.32·√(d1·d2 / (f·d)) m with f in GHz and d in km (ITU-R P.530); the verdict is clear when at least 60% of it stays above the ground over the middle 98% of the path, partial when the line of sight is open but less than 60% is clear, and blocked when the ground rises above the line. The loss behind the worst obstacle is a single knife-edge estimate, J(v) = 6.9 + 20·log10(√((v − 0.1)² + 1) + v − 0.1) dB (ITU-R P.526); several hills in a row cost more. The raise is the extra height at one end, the other end unchanged, that clears 60% of the zone, searched up to 200 m.',
    'Трасса идёт по дуге большого круга между точками на сфере радиусом 6371 км, шаг 45 м (на трассах длиннее 90 км реже, не больше 2001 точки). Высота земли берётся из модели рельефа билинейной интерполяцией. К земле добавляется выпуклость Земли d1·d2/(2kR) с выбранным k-фактором. Радиус первой зоны Френеля = 17,32·√(d1·d2 / (f·d)) м при f в ГГц и d в км (МСЭ-R P.530); трасса свободна, если на средних 98% пути над землёй остаётся не меньше 60% зоны, частично закрыта, если прямая видимость есть, но свободно меньше 60%, и закрыта, если земля поднимается выше прямой. Потери за худшим препятствием — оценка по одиночному клину, J(v) = 6,9 + 20·lg(√((v − 0,1)² + 1) + v − 0,1) дБ (МСЭ-R P.526); несколько холмов подряд дают больше. Подъём — сколько добавить к высоте антенны с одной стороны, не меняя другую, чтобы освободить 60% зоны; ищется до 200 м.'),
  ab2h: L('Limits', 'Ограничения'),
  ab2: L('The terrain is a 90 m surface model: forest canopy and large buildings are roughly in it, small buildings, single trees, masts and the exact spot of your antenna are not. Treat a clear verdict as necessary, not sufficient, and check the near end of the path on the spot. Water surfaces in the model can be noisy.', 'Рельеф — модель поверхности с шагом 90 м: лес и крупные здания в ней примерно учтены, а небольшие дома, отдельные деревья, мачты и точное место вашей антенны — нет. Свободная трасса здесь — необходимое условие, а не достаточное; ближний участок трассы проверьте на месте. Над водой модель бывает шумной.'),
  ab3h: L('Data and sources', 'Данные и источники'),
  ab3: L(`Built-in terrain covers Ukraine, Crimea included, with a margin of about 10 km, from the <a href="${DEM_URL}">Copernicus GLO-90 digital surface model</a> (3 arc-seconds), used under its <a href="${LICENCE_URL}">licence</a>. Cells were chosen with the <a href="${NE_URL}">Natural Earth</a> admin-0 outline in its Ukrainian point of view. Open-sea cells with no land are taken as 0 m. The code is MIT; the terrain data is not, and anyone passing the terrain files on takes on the same notice:`,
    `Встроенный рельеф покрывает Украину, включая Крым, с запасом около 10 км; источник — <a href="${DEM_URL}">цифровая модель поверхности Copernicus GLO-90</a> (3 угловые секунды), используется по её <a href="${LICENCE_URL}">лицензии</a>. Клетки выбраны по контуру admin-0 <a href="${NE_URL}">Natural Earth</a> в украинской точке зрения. Клетки открытого моря без суши считаются 0 м. Код — под MIT, данные рельефа — нет: кто распространяет файлы рельефа дальше, обязан сохранить ту же пометку:`),
};

let S = readState(location.hash);
const TS = makeTerrainSet(SEA_CELLS);
const loading = new Set(), failed = new Set(), fileMsgs = [];

const km = v => v >= 100 ? `${fmt(v, 0)} ${T(L('km', 'км'))}` : v >= 10 ? `${fmt(v, 1)} ${T(L('km', 'км'))}` : v >= 1 ? `${fmt(v, 2)} ${T(L('km', 'км'))}` : `${fmt(v * 1000, 0)} ${T(L('m', 'м'))}`;
const m = v => `${fmt(v, Math.abs(v) < 10 ? 1 : 0)} ${T(L('m', 'м'))}`;
const dB = v => `${fmt(v, 1)} ${T(L('dB', 'дБ'))}`;
const degs = (v, d = 1) => `${fmt(v, d)}°`;
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;
const stats = list => list.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');
const cogUrl = cell => {
  const name = `Copernicus_DSM_COG_30_${cell.slice(0, 3)}_00_${cell.slice(3)}_00_DEM`;
  return `https://copernicus-dem-90m.s3.amazonaws.com/${name}/${name}.tif`;
};

function pointNote(text) {
  const p = parseCoord(text);
  if (p) return { p, html: esc(`${fmt(p.lat, 5)}, ${fmt(p.lon, 5)} · ${toLocator(p.lat, p.lon)}`) };
  if (shortMapLink(text)) return { p: null, html: esc(T(L('Short map links cannot be read without asking the map service. Open the link, then copy the coordinates or the full address from the browser.', 'Короткие ссылки на карту нельзя прочитать без запроса к картографическому сервису. Откройте ссылку и скопируйте координаты или полный адрес из браузера.'))) };
  return { p: null, html: esc(T(L('Not recognised. Try 49.8397, 24.0297, 49°50′23″N 24°01′47″E, a Google or Yandex Maps link, or a locator such as KN29au.', 'Не распознано. Попробуйте 49.8397, 24.0297, 49°50′23″ с.ш. 24°01′47″ в.д., ссылку Google или Яндекс Карт или локатор вроде KN29au.'))) };
}

function fetchCell(cell) {
  loading.add(cell);
  fetch('terrain/' + cell + '.bin')
    .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer(); })
    .then(buf => { const g = readTerrainBin(new Uint8Array(buf)); if (g.cell !== cell) throw new Error('wrong cell'); TS.add(g); })
    .catch(() => failed.add(cell))
    .finally(() => { loading.delete(cell); update(); });
}

function readFiles(list) {
  const files = [...list];
  if (!files.length) return;
  Promise.all(files.map(f => f.arrayBuffer().then(buf => {
    const g = readTerrainFile(f.name, new Uint8Array(buf));
    TS.add(g);
    failed.delete(g.cell);
    return ['ok', L(`${f.name}: cell ${g.cell} loaded.`, `${f.name}: клетка ${g.cell} загружена.`)];
  }).catch(e => { const x = fileErrorText(e); return ['bad', L(`${f.name}: ${x.en}`, `${f.name}: ${x.ru}`)]; })))
    .then(msgs => { fileMsgs.splice(0, fileMsgs.length, ...msgs); update(); });
}

function clearResult(big, verdictHtml) {
  $('#clr').innerHTML = big;
  $('#verdict').innerHTML = verdictHtml;
  $('#stats').innerHTML = '';
  $('#lbWrap').hidden = true;
  $('#profile').innerHTML = '';
  $('#cutHint').textContent = '';
}

function terrainPanel(upload) {
  const st = [];
  if (loading.size) st.push(`<p class="hint">${esc(T(L(`Loading terrain: ${loading.size} ${loading.size === 1 ? 'cell' : 'cells'}…`, `Загрузка рельефа: клеток — ${loading.size}…`)))}</p>`);
  for (const c of [...failed].filter(c => upload.includes(c))) st.push(callout('warn', esc(T(L(`Built-in cell ${c} could not be loaded. Check your connection and reload, or add the file below.`, `Встроенную клетку ${c} не удалось загрузить. Проверьте соединение и обновите страницу или добавьте файл ниже.`)))));
  for (const [cls, msg] of fileMsgs) st.push(callout(cls, esc(T(msg))));
  if (!loading.size && !upload.length) st.push(`<p class="hint">${esc(T(L('All the terrain this path needs is loaded.', 'Весь рельеф для этой трассы загружен.')))}</p>`);
  $('#tstatus').innerHTML = st.join('');
  $('#upload').hidden = !upload.length;
  if (upload.length) {
    const lead = upload.some(c => !failed.has(c))
      ? T(L('The path leaves the built-in area (Ukraine). Download these cells from Copernicus and add them here:', 'Трасса выходит за встроенную область (Украина). Скачайте эти клетки с Copernicus и добавьте их сюда:'))
      : T(L('Add these cells:', 'Добавьте эти клетки:'));
    $('#cells').innerHTML = `<li class="fine">${esc(lead)}</li>` + upload.map(c => `<li><a href="${cogUrl(c)}" download>${c}</a> <span class="fine">GLO-90 GeoTIFF</span> <button type="button" class="btn btn-ghost btn-sm" data-sea="${c}">${esc(T(L('Open sea: 0 m', 'Открытое море: 0 м')))}</button></li>`).join('')
      + `<li class="fine">${esc(T(L('A link that answers "not found" is open sea or a cell Copernicus has not released. For open water press "Open sea" and the cell counts as 0 m; for land, an SRTM .hgt file for the same cell works too.', 'Если ссылка отвечает «не найдено», это открытое море или клетка, которую Copernicus не публиковал. Для открытой воды нажмите «Открытое море», и клетка будет считаться 0 м; для суши подойдёт и файл SRTM .hgt той же клетки.')))}</li>`;
  }
}

function update() {
  const na = pointNote(S.a), nb = pointNote(S.b);
  $('#aNote').innerHTML = na.html;
  $('#bNote').innerHTML = nb.html;
  $('#fNote').textContent = T(L(`Default for ${S.r}: ${fmt(regionFreq(S.r), 3)} MHz. Type another frequency to override it.`, `По умолчанию для ${S.r}: ${fmt(regionFreq(S.r), 3)} МГц. Можно ввести другую частоту.`));
  save();
  if (!na.p || !nb.p) { terrainPanel([]); return clearResult('—', callout('', esc(T(L('Enter both points to see the profile.', 'Введите обе точки, чтобы увидеть профиль.'))))); }
  const dist = gcDistance(na.p, nb.p);
  if (dist < 0.1) { terrainPanel([]); return clearResult('—', callout('warn', esc(T(L('The two points are less than 100 m apart. Move one of them.', 'Точки ближе 100 м друг к другу. Сдвиньте одну из них.'))))); }
  if (dist > MAX_KM) { terrainPanel([]); return clearResult('—', callout('warn', esc(T(L(`The points are ${km(dist)} apart. This tool draws paths up to ${MAX_KM} km; LoRa links that long need mountain tops at both ends.`, `Между точками ${km(dist)}. Профиль строится для трасс до ${MAX_KM} км; такие длинные линии LoRa бывают только между вершинами гор.`))))); }
  const need = cellsForPath(na.p, nb.p).filter(c => !TS.has(c));
  const { builtin, upload } = cellsToLoad(need);
  for (const c of builtin) if (!loading.has(c) && !failed.has(c)) fetchCell(c);
  const missingUpload = [...builtin.filter(c => failed.has(c)), ...upload];
  terrainPanel(missingUpload);
  if (loading.size) return clearResult('…', `<p class="hint">${esc(T(L('Loading terrain…', 'Загрузка рельефа…')))}</p>`);
  if (missingUpload.length) return clearResult('—', callout('warn', esc(T(L(`No terrain yet for ${missingUpload.join(', ')}. Add the ${missingUpload.length === 1 ? 'file' : 'files'} in the Terrain box to draw the profile.`, `Пока нет рельефа для ${missingUpload.join(', ')}. Добавьте ${missingUpload.length === 1 ? 'файл' : 'файлы'} в блоке «Рельеф», чтобы построить профиль.`)))));
  const r = profile({ a: na.p, b: nb.p, ha: S.ha, hb: S.hb, f: freqOf(S), k: kOf(S) }, (lat, lon) => TS.height(lat, lon));
  if (r.missing) return clearResult('—', callout('warn', esc(T(L(`The terrain has holes on this path (cells ${r.missing.join(', ')}). Try another file for ${r.missing.length === 1 ? 'that cell' : 'those cells'}.`, `В рельефе на этой трассе есть пропуски (клетки ${r.missing.join(', ')}). Попробуйте другой файл для ${r.missing.length === 1 ? 'этой клетки' : 'этих клеток'}.`)))));
  if (r.error) return clearResult('—', '');
  render(r);
}

function raiseText(r) {
  const a = r.raiseA, b = r.raiseB;
  if (a === null && b === null) return T(L('Raising one antenna by up to 200 m does not clear 60% of the zone; look for a relay on high ground between the points.', 'Подъём одной антенны даже на 200 м не освобождает 60% зоны; ищите место для ретранслятора на возвышенности между точками.'));
  const parts = [];
  if (a !== null) parts.push(T(L(`A by ${m(a)}`, `A на ${m(a)}`)));
  if (b !== null) parts.push(T(L(`B by ${m(b)}`, `B на ${m(b)}`)));
  return T(L(`Raising ${parts.join(' or ')} clears 60% of the zone.`, `Подъём ${parts.join(' или ')} освобождает 60% зоны.`));
}

function render(r) {
  const pct = Math.max(-999, Math.min(999, r.worst.clr * 100));
  $('#clr').innerHTML = `${pct < 0 ? '−' : ''}${fmt(Math.abs(pct), 0)}<small>%</small>`;
  const at = km(r.worst.d);
  const loss = r.loss > 0 ? T(L(` Expect about ${dB(r.loss)} of extra loss there (single knife-edge estimate).`, ` Там ожидайте около ${dB(r.loss)} дополнительных потерь (оценка по одиночному клину).`)) : '';
  const v = r.verdict === 'clear'
    ? callout('ok', T(L('<b>Clear line of sight.</b> At least 60% of the first Fresnel zone stays above the terrain along the whole path.', '<b>Прямая видимость, трасса свободна.</b> На всём пути над рельефом остаётся не меньше 60% первой зоны Френеля.')))
    : r.verdict === 'partial'
      ? callout('warn', T(L(`<b>Line of sight, but the Fresnel zone is cut.</b> At ${at} from A only ${fmt(pct, 0)}% of the zone is clear.`, `<b>Прямая видимость есть, но зона Френеля перекрыта.</b> В ${at} от A свободно только ${fmt(pct, 0)}% зоны.`)) + loss + ' ' + raiseText(r))
      : callout('bad', T(L(`<b>The terrain blocks the line of sight.</b> At ${at} from A the ground, with the curve of the Earth, rises ${m(r.worst.over)} above the straight line.`, `<b>Рельеф закрывает прямую видимость.</b> В ${at} от A земля вместе с кривизной Земли поднимается на ${m(r.worst.over)} выше прямой.`)) + loss + ' ' + raiseText(r));
  const caveat = callout('', T(L('From a 90 m surface model: forest canopy and large buildings are roughly in it; small buildings, masts and the exact spot of your antenna are not.', 'По модели поверхности с шагом 90 м: лес и крупные здания в ней примерно учтены, а небольшие дома, мачты и точное место вашей антенны — нет.')));
  $('#verdict').innerHTML = v + caveat;
  $('#stats').innerHTML = stats([
    [L('Distance', 'Расстояние'), km(r.D)],
    [L('Azimuth A → B · B → A', 'Азимут A → B · B → A'), `${degs(r.az[0])} · ${degs(r.az[1])}`],
    [L('Elevation angle at A · at B', 'Угол места в A · в B'), `${degs(r.elev[0], 2)} · ${degs(r.elev[1], 2)}`],
    [L('Ground at A · at B', 'Земля в A · в B'), `${m(r.ground[0])} · ${m(r.ground[1])}`],
    [L('Locators', 'Локаторы'), `${r.loc[0]} · ${r.loc[1]}`],
    [L('Worst point', 'Худшая точка'), `${at} ${esc(T(L('from A', 'от A')))}`],
    [L('Knife-edge loss, estimate', 'Потери на клине, оценка'), r.loss > 0 ? dB(r.loss) : esc(T(L('none', 'нет')))],
    [L('Raise to clear 60%: A · B', 'Подъём для 60%: A · B'), [r.raiseA, r.raiseB].map(x => x === null ? esc(T(L('over 200 m', 'больше 200 м'))) : x === 0 ? esc(T(L('not needed', 'не нужен'))) : '+' + m(x)).join(' · ')],
  ]);
  $('#lb').href = '../lora-link-budget/#' + linkBudgetHash(S, r);
  $('#lbWrap').hidden = false;
  drawCut(r);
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
  // Ground inside the 60% zone, drawn over the terrain edge in runs.
  const runs = [];
  let cur = null;
  s.forEach((p, i) => {
    const inside = i > 0 && i < n && terr[i] > p.line - 0.6 * p.r1;
    if (inside) { if (!cur) runs.push(cur = []); cur.push(xy(p.d, terr[i])); } else cur = null;
  });
  const hits = runs.map(run => `<polyline class="hit" points="${run.length > 1 ? run.join(' ') : run[0] + ' ' + run[0]}"/>`).join('');
  const dStep = niceStep(r.D, 6), hStep = niceStep(top - bot, 4);
  let ticks = '';
  for (let d = 0; d <= r.D + 1e-9; d += dStep) ticks += `<line class="grid" x1="${X(d).toFixed(1)}" y1="${H0}" x2="${X(d).toFixed(1)}" y2="${H1}"/><text class="tick" x="${X(d).toFixed(1)}" y="${H1 + 16}" text-anchor="middle">${esc(fmt(d, tickDecimals(dStep)))}</text>`;
  for (let h = Math.ceil(bot / hStep) * hStep; h <= top; h += hStep) ticks += `<text class="tick" x="${W0 - 6}" y="${(Y(h) + 4).toFixed(1)}" text-anchor="end">${esc(fmt(h, 0))}</text>`;
  const w = s.reduce((a, p) => (p.d === r.worst.d ? p : a), s[1]);
  const hA = r.HA, hB = r.HB;
  const label = T(L(`Terrain cut from A to B, ${km(r.D)}`, `Разрез рельефа от A до B, ${km(r.D)}`));
  $('#profile').innerHTML = `<svg viewBox="0 0 1000 300" role="img" aria-label="${esc(label)}">
    ${ticks}
    <polygon class="zone${r.verdict === 'clear' ? '' : ' bad'}" points="${zone}"/><polyline class="sixty" points="${sixty}"/>
    <polygon class="ground" points="${ground}"/>${hits}
    <line class="los" x1="${X(0)}" y1="${Y(hA).toFixed(1)}" x2="${X(r.D)}" y2="${Y(hB).toFixed(1)}"/>
    <line class="mast" x1="${X(0)}" y1="${Y(terr[0]).toFixed(1)}" x2="${X(0)}" y2="${Y(hA).toFixed(1)}"/><line class="mast" x1="${X(r.D)}" y1="${Y(terr[n]).toFixed(1)}" x2="${X(r.D)}" y2="${Y(hB).toFixed(1)}"/>
    <circle class="node" cx="${X(0)}" cy="${Y(hA).toFixed(1)}" r="6"/><circle class="node" cx="${X(r.D)}" cy="${Y(hB).toFixed(1)}" r="6"/>
    <circle class="worst" cx="${X(w.d).toFixed(1)}" cy="${Y(terr[s.indexOf(w)]).toFixed(1)}" r="5"/>
    <text x="${X(0) + 10}" y="${(Y(hA) - 10).toFixed(1)}">A</text><text x="${X(r.D) - 10}" y="${(Y(hB) - 10).toFixed(1)}" text-anchor="end">B</text>
    <text class="tick" x="${W1}" y="${H1 + 34}" text-anchor="end">${esc(T(L('km from A', 'км от A')))}</text><text class="tick" x="${W0 - 6}" y="${H0 - 4}" text-anchor="end">${esc(T(L('m', 'м')))}</text>
  </svg>`;
  const ex = ((H1 - H0) / (top - bot)) / ((W1 - W0) / (r.D * 1000));
  $('#cutHint').textContent = T(L(
    `Heights above sea level with the Earth bulge for k = ${S.k} added to the ground; the vertical scale is ×${fmt(ex, ex < 10 ? 1 : 0)} the horizontal one. Shaded: the first Fresnel zone at ${fmt(freqOf(S), 3)} MHz; dashed: 60% of it, the part that should stay clear; red: ground inside it; dot: the worst point.`,
    `Высоты над уровнем моря, к земле добавлена выпуклость Земли при k = ${S.k}; вертикальный масштаб крупнее горизонтального ×${fmt(ex, ex < 10 ? 1 : 0)}. Заливка — первая зона Френеля на ${fmt(freqOf(S), 3)} МГц; пунктир — её 60%, которые должны быть свободны; красным — земля внутри них; точка — худшее место.`));
}

function buildForm() {
  $('#region').innerHTML = REGS.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('');
  $('#a').value = S.a; $('#b').value = S.b;
  $('#ha').value = S.ha; $('#hb').value = S.hb;
  $('#f').value = +freqOf(S).toFixed(3);
  $$('#k input').forEach(i => { i.checked = i.value === S.k; });
}

function save() { history.replaceState(null, '', '#' + stateHash(S)); }

let typing = 0;
$('#form').addEventListener('submit', e => e.preventDefault());
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'a' || t.id === 'b') { S[t.id] = t.value; clearTimeout(typing); typing = setTimeout(update, 350); return; }
  const lim = { ha: [0.5, 500], hb: [0.5, 500], f: [137, 1000] }[t.id];
  if (!lim || !inLim(t.value, lim[0], lim[1])) return;
  S[t.id] = +t.value;
  update();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'region') { S.r = t.value; S.f = 0; $('#f').value = +freqOf(S).toFixed(3); }
  else if (t.name === 'k') S.k = t.value;
  else return;
  update();
});
$('#swap').addEventListener('click', () => { S = { ...S, a: S.b, b: S.a, ha: S.hb, hb: S.ha }; buildForm(); update(); });
$('#reset').addEventListener('click', () => { S = { ...DEFAULTS }; buildForm(); update(); });
$('#files').addEventListener('change', e => { readFiles(e.target.files); e.target.value = ''; });
const drop = $('#drop');
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', () => drop.classList.remove('over'));
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) readFiles(e.dataTransfer.files); });
$('#cells').addEventListener('click', e => { const c = e.target && e.target.dataset && e.target.dataset.sea; if (c) { TS.addSea(c); update(); } });
addEventListener('hashchange', () => { S = readState(location.hash); buildForm(); update(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); update(); });

RH.applyDict(D);
buildForm();
update();
