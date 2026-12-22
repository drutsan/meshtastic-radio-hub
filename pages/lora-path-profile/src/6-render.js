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
