// ---- questions ----
const USES = [
  ['pocket', { en: 'Pocket node', ru: 'Карманный узел' }, { en: 'Carry it, chat from the phone app', ru: 'Носить с собой, писать из приложения на телефоне' }],
  ['standalone', { en: 'Messenger without a phone', ru: 'Мессенджер без телефона' }, { en: 'Screen and keyboard on the device', ru: 'Экран и клавиатура на самом устройстве' }],
  ['tracker', { en: 'GPS tracker', ru: 'GPS-трекер' }, { en: 'Small, long battery life, sends position', ru: 'Маленький, долго держит заряд, шлёт координаты' }],
  ['home', { en: 'Home node', ru: 'Домашний узел' }, { en: 'On the windowsill, mains power, maybe Wi-Fi/MQTT', ru: 'На подоконнике, от сети, можно Wi-Fi/MQTT' }],
  ['solar', { en: 'Solar repeater', ru: 'Солнечный ретранслятор' }, { en: 'On a roof or mast, runs on its own', ru: 'На крыше или мачте, работает сам' }],
  ['base', { en: 'Base station', ru: 'Базовая станция' }, { en: 'Fixed, outdoor antenna, maximum range', ru: 'Стационарная, наружная антенна, максимум дальности' }],
];
const BUILDS = [
  ['ready', { en: 'Ready device', ru: 'Готовое устройство' }, { en: 'Flash and use', ru: 'Прошить и пользоваться' }],
  ['kit', { en: 'Board + parts', ru: 'Плата + детали' }, { en: 'Plug together, no soldering', ru: 'Собрать без пайки' }],
  ['diy', { en: 'DIY', ru: 'Своими руками' }, { en: 'Soldering is fine', ru: 'Паять не страшно' }],
];
const MUSTS = [
  ['gps', { en: 'GPS', ru: 'GPS' }],
  ['screen', { en: 'Screen', ru: 'Экран' }],
  ['wifi', { en: 'Wi-Fi (MQTT, web)', ru: 'Wi-Fi (MQTT, веб)' }],
  ['lp', { en: 'Long battery life', ru: 'Долго без зарядки' }],
];

const UI = {
  tag: { en: 'For Meshtastic nodes · unofficial', ru: 'Для узлов Meshtastic · неофициально' },
  h1: { en: 'Node planner', ru: 'Конструктор узла' },
  sub: { en: 'Answer four questions. The page picks a board that fits, says which band version to buy, lists the other parts and gives a setup checklist. Nothing leaves your browser.', ru: 'Ответьте на четыре вопроса. Страница подберёт плату, подскажет, какую частотную версию брать, соберёт список остальных деталей и чек-лист настройки. Всё считается в браузере.' },
  q1: { en: 'Where will it run?', ru: 'Где будет работать?' },
  q1h: { en: 'Meshtastic region. Use the same one as the mesh around you.', ru: 'Регион Meshtastic. Берите тот же, что у сети вокруг вас.' },
  q2: { en: 'What is it for?', ru: 'Для чего?' },
  q3: { en: 'How do you want to build it?', ru: 'Как собирать?' },
  q4: { en: 'Must have', ru: 'Обязательно' },
  partsH: { en: 'Parts list', ru: 'Список деталей' },
  copy: { en: 'Copy list', ru: 'Скопировать список' },
  copied: { en: 'Copied', ru: 'Скопировано' },
  copyFail: { en: 'Select the text below and copy it', ru: 'Выделите текст ниже и скопируйте' },
  powH: { en: 'Solar and battery', ru: 'Солнце и аккумулятор' },
  powSub: { en: 'A rough sizing for a node that runs on its own. Measure your node\'s real average current with a USB power meter and type it in: it decides everything else.', ru: 'Грубый расчёт для автономного узла. Измерьте реальный средний ток своего узла USB-тестером и впишите его: от него зависит всё остальное.' },
  pMa: { en: 'Average current, mA', ru: 'Средний ток, мА' },
  pSun: { en: 'Sun hours on a bad month', ru: 'Часов солнца в плохой месяц' },
  pDays: { en: 'Days without sun to survive', ru: 'Сколько дней продержаться без солнца' },
  stepsH: { en: 'Setup checklist', ru: 'Чек-лист настройки' },
  refH: { en: 'All boards in the planner', ru: 'Все платы в конструкторе' },
  refSub: { en: 'Radio chips and firmware target names come from the Meshtastic firmware source. Band versions come from the makers\' pages: check the exact version on the shop page before you buy.', ru: 'Радиочипы и имена прошивок взяты из исходников прошивки Meshtastic. Частотные версии взяты со страниц производителей: перед покупкой сверьте версию на странице магазина.' },
  q: { en: 'Search a board, chip or band, e.g. 433 or nRF52', ru: 'Поиск по плате, чипу или диапазону, например 433 или nRF52' },
  foot1: { en: 'Unofficial community tool, not affiliated with or endorsed by Meshtastic LLC or any maker listed. Meshtastic® is a registered trademark of Meshtastic LLC.', ru: 'Неофициальный инструмент сообщества, не связан с Meshtastic LLC и производителями из списка. Meshtastic® — зарегистрированный товарный знак Meshtastic LLC.' },
  foot2: { en: 'Region limits are taken from the firmware region table (src/mesh/RadioInterface.cpp) as of December 2026. Laws differ by country and change: the region setting does not make a power level or band legal where you are.', ru: 'Ограничения регионов взяты из таблицы регионов прошивки (src/mesh/RadioInterface.cpp) на декабрь 2026 года. Законы в разных странах разные и меняются: выбор региона в прошивке не делает мощность или диапазон законными там, где вы находитесь.' },
  src: { en: 'Source code and corrections on GitHub', ru: 'Исходный код и исправления на GitHub' },
  doc: { en: 'Node will not start? Boot log doctor', ru: 'Узел не запускается? Boot log doctor' },
  docs: { en: 'Official device list', ru: 'Официальный список устройств' },
  regionInfo: { en: (r) => `<b>${r[1]}–${r[2]} MHz</b> · up to <b>${r[4]} dBm</b>${r[3] < 100 ? ` · transmit at most <b>${r[3]}%</b> of the time` : ''} · buy the <b>${T(FAM[r[5]])}</b> version`, ru: (r) => `<b>${String(r[1]).replace('.', ',')}–${String(r[2]).replace('.', ',')} МГц</b> · до <b>${r[4]} дБм</b>${r[3] < 100 ? ` · передача не больше <b>${r[3]}%</b> времени` : ''} · берите версию <b>${T(FAM[r[5]])}</b>` },
  best: { en: 'Best fit', ru: 'Лучше всего подходит' },
  yourPick: { en: 'Your pick', ru: 'Ваш выбор' },
  f_buy: { en: 'Buy this version', ru: 'Какую версию брать' },
  f_chip: { en: 'Radio · processor', ru: 'Радио · процессор' },
  f_gps: { en: 'GPS', ru: 'GPS' },
  f_screen: { en: 'Screen', ru: 'Экран' },
  f_power: { en: 'Power', ru: 'Питание' },
  f_tx: { en: 'Max output', ru: 'Макс. мощность' },
  f_flash: { en: 'In the web flasher pick', ru: 'Во флешере выбрать' },
  f_pio: { en: 'Firmware target (PlatformIO)', ru: 'Цель сборки (PlatformIO)' },
  whyH: { en: 'Why this one', ru: 'Почему она' },
  watchH: { en: 'Watch out for', ru: 'На что обратить внимание' },
  altH: { en: 'Also fits', ru: 'Тоже подойдут' },
  use: { en: 'Use this', ru: 'Выбрать' },
  backTop: { en: 'Back to the best fit', ru: 'Вернуть лучший вариант' },
  none: { en: 'Nothing in this list fits all of your choices.', ru: 'Ни одна плата из списка не подходит под все условия.' },
  noneWhy: { en: 'What ruled boards out:', ru: 'Что отсеяло платы:' },
  th: { en: ['Board', 'Type', 'Radio · CPU', 'Bands', 'GPS', 'Screen', 'Power', 'Flasher name', 'For your choices'], ru: ['Плата', 'Тип', 'Радио · CPU', 'Диапазоны', 'GPS', 'Экран', 'Питание', 'Имя во флешере', 'Под ваш выбор'] },
  kind: { ready: { en: 'Ready', ru: 'Готовое' }, dev: { en: 'Board', ru: 'Плата' }, diy: { en: 'DIY', ru: 'Самосбор' } },
  gps: { in: { en: 'Built in', ru: 'Встроен' }, opt: { en: 'Add-on', ru: 'Докупается' }, no: { en: 'No', ru: 'Нет' } },
  screen: { no: { en: 'None', ru: 'Нет' }, oled: { en: 'OLED', ru: 'OLED' }, tft: { en: 'Colour TFT', ru: 'Цветной TFT' }, eink: { en: 'E-ink', ru: 'E-ink' }, opt: { en: 'Add-on', ru: 'Докупается' } },
  topPick: { en: 'Best fit', ru: 'Лучший вариант' },
  alt: { en: 'Also fits', ru: 'Подходит' },
  fits: { en: 'Fits', ru: 'Подходит' },
  out: {
    band: { en: (f) => `No ${T(FAM[f])} version`, ru: (f) => `Нет версии ${T(FAM[f])}` },
    build: { en: () => 'Other build type', ru: () => 'Другой способ сборки' },
    gps: { en: () => 'No GPS', ru: () => 'Нет GPS' },
    screen: { en: () => 'No screen', ru: () => 'Нет экрана' },
    wifi: { en: () => 'No Wi-Fi', ru: () => 'Нет Wi-Fi' },
    lp: { en: () => 'Power-hungry (ESP32)', ru: () => 'Прожорливая (ESP32)' },
    kbd: { en: () => 'No keyboard', ru: () => 'Нет клавиатуры' },
  },
  relax: { en: 'Try another build type or untick a must-have.', ru: 'Попробуйте другой способ сборки или снимите одну из галочек.' },
  pow: {
    batt: { en: 'Battery', ru: 'Аккумулятор' },
    cells: { en: (n) => `≈ ${n} × 18650 cells of 3000 mAh in parallel`, ru: (n) => `≈ ${n} × 18650 по 3000 мА·ч параллельно` },
    panel: { en: 'Solar panel', ru: 'Солнечная панель' },
    day: { en: 'Used per day', ru: 'Расход в сутки' },
    life: { en: (d) => `A 3000 mAh battery alone lasts about ${d} at this current.`, ru: (d) => `Одного аккумулятора на 3000 мА·ч хватит примерно на ${d} при таком токе.` },
    days: { en: (n) => n >= 2 ? `${Math.round(n)} days` : `${Math.round(n * 24)} hours`, ru: (n) => n >= 2 ? `${Math.round(n)} сут.` : `${Math.round(n * 24)} ч` },
    assume: { en: 'Assumes a 3.7 V Li-ion battery, 80% of its capacity usable in cold weather, and 60% of the panel\'s rated power reaching the battery. Mount the panel facing the midday sun and steeper in winter.', ru: 'Расчёт для Li-ion 3,7 В, на холоде используется 80% ёмкости, до аккумулятора доходит 60% номинальной мощности панели. Панель ставьте на полуденное солнце, зимой круче.' },
    lowNote: { en: (m) => `Starting guess for an nRF52840 board without a screen: ${m} mA. Not a measurement.`, ru: (m) => `Стартовая оценка для платы на nRF52840 без экрана: ${m} мА. Это не замер.` },
    hiNote: { en: (m) => `Starting guess for an ESP32 board: ${m} mA. ESP32 boards draw several times more than nRF52840 boards. Not a measurement.`, ru: (m) => `Стартовая оценка для платы на ESP32: ${m} мА. Платы на ESP32 потребляют в разы больше, чем на nRF52840. Это не замер.` },
  },
};

// ---- state ----
const DEF = { r: 'EU_868', u: 'pocket', b: 'ready', m: [] };
let S = { ...DEF, pick: null, ma: null, sun: 2, days: 3 };
function load() {
  const h = new URLSearchParams(location.hash.slice(1));
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('mnp-state') || '{}'); } catch (e) {}
  const src = h.has('r') ? { r: h.get('r'), u: h.get('u'), b: h.get('b'), m: (h.get('m') || '').split(',').filter(Boolean) } : saved;
  if (REGIONS.some(r => r[0] === src.r)) S.r = src.r;
  else if (!src.r && /^ru/i.test(navigator.language || '')) S.r = 'RU';
  if (USES.some(u => u[0] === src.u)) S.u = src.u;
  if (BUILDS.some(b => b[0] === src.b)) S.b = src.b;
  if (Array.isArray(src.m)) S.m = src.m.filter(m => MUSTS.some(x => x[0] === m));
}
function save() {
  const st = { r: S.r, u: S.u, b: S.b, m: S.m };
  try { localStorage.setItem('mnp-state', JSON.stringify(st)); } catch (e) {}
  const h = `r=${S.r}&u=${S.u}&b=${S.b}${S.m.length ? '&m=' + S.m.join(',') : ''}`;
  history.replaceState(null, '', '#' + h);
}
const region = () => REGIONS.find(r => r[0] === S.r);

// ---- scoring ----
function judge(b) {
  const fam = region()[5], why = [], out = [];
  if (!b.bands.includes(fam)) out.push(['band', fam]);
  if (S.b === 'ready' && b.kind !== 'ready') out.push(['build']);
  if (S.b === 'kit' && b.kind === 'diy') out.push(['build']);
  const m = S.m;
  if ((m.includes('gps') || S.u === 'tracker') && b.gps === 'no') out.push(['gps']);
  if (m.includes('screen') && b.screen === 'no') out.push(['screen']);
  if (m.includes('wifi') && !b.wifi) out.push(['wifi']);
  if (m.includes('lp') && !b.lp) out.push(['lp']);
  if (S.u === 'standalone' && !b.kbd) out.push(['kbd']);
  let s = b.pop || 0;
  const add = (n, key) => { s += n; if (key && n > 0) why.push(key); };
  const battIn = b.batt === 'in';
  switch (S.u) {
    case 'pocket': add(b.lp ? 3 : 0, b.lp && 'lp'); add(battIn ? 3 : 0, battIn && 'battIn'); add(b.small ? 2 : 0, b.small && 'small'); add(b.gps === 'in' ? 1 : 0, b.gps === 'in' && 'gpsIn'); if (b.fixed) s -= 6; if (b.kbd) s -= 1; break;
    case 'standalone': add(b.kbd ? 5 : 0, b.kbd && 'kbd'); add(battIn ? 2 : 0, battIn && 'battIn'); add(b.gps === 'in' ? 1 : 0, b.gps === 'in' && 'gpsIn'); add(b.lp ? 1 : 0, b.lp && 'lp'); break;
    case 'tracker': add(b.gps === 'in' ? 4 : 1, b.gps === 'in' && 'gpsIn'); add(b.lp ? 3 : 0, b.lp && 'lp'); add(battIn ? 2 : 0, battIn && 'battIn'); add(b.small ? 2 : 0, b.small && 'small'); if (b.fixed) s -= 6; if (b.kbd) s -= 2; break;
    case 'home': add(b.wifi ? 3 : 0, b.wifi && 'wifi'); add(b.screen !== 'no' ? 1 : 0, b.screen !== 'no' && 'screen'); add(b.ant === 'sma' ? 2 : b.ant !== 'int' ? 1 : 0, b.ant !== 'int' && 'ext'); if (b.fixed) s -= 2; if (b.kbd) s -= 3; break;
    case 'solar': add(b.lp ? 5 : -3, b.lp && 'lpSolar'); add(b.solar ? 3 : 0, b.solar && 'solar'); add(b.rugged ? 3 : 0, b.rugged && 'rugged'); add(b.ant !== 'int' ? 1 : 0, b.ant !== 'int' && 'ext'); if (b.kbd) s -= 3; if (!b.solar) s -= b.kind === 'diy' ? 1 : b.fixed ? 2 : 6; break;
    case 'base': add(b.tx >= 27 ? 3 : 0, b.tx >= 27 && 'tx'); add(b.ant === 'sma' || b.ant === 'n' ? 2 : 0, (b.ant === 'sma' || b.ant === 'n') && 'sma'); add(b.wifi ? 2 : 0, b.wifi && 'wifi'); add(b.baseSt ? 3 : 0); if (b.kbd) s -= 2; if (!b.fixed && b.batt === 'in') s -= 2; break;
  }
  if (S.b === 'kit') s += b.kind === 'dev' ? 4 : 0;
  if (S.b === 'diy') { if (b.kind === 'diy') add(6, 'diy'); else if (b.kind === 'ready') s -= 3; }
  if (b.badFam?.[fam]) s -= 5;
  if (b.kind === 'ready' && S.b === 'ready') why.push('ready');
  if (b.gone) s -= 4;
  return { b, s, why, out };
}
const WHY = {
  lp: { en: 'nRF52840 processor: the same battery lasts several times longer than on an ESP32 board', ru: 'Процессор nRF52840: тот же аккумулятор держит в разы дольше, чем на плате с ESP32' },
  lpSolar: { en: 'nRF52840 processor: low enough current for a small panel and battery', ru: 'Процессор nRF52840: ток достаточно мал для небольшой панели и аккумулятора' },
  battIn: { en: 'Battery built in', ru: 'Аккумулятор встроен' },
  small: { en: 'Small enough for a pocket', ru: 'Помещается в карман' },
  gpsIn: { en: 'GPS built in', ru: 'GPS встроен' },
  kbd: { en: 'Keyboard and screen: write and read messages without a phone', ru: 'Клавиатура и экран: писать и читать сообщения без телефона' },
  wifi: { en: 'Wi-Fi: can join your network for MQTT and the web client (Bluetooth turns off while Wi-Fi is on)', ru: 'Wi-Fi: можно подключить к домашней сети для MQTT и веб-клиента (пока включён Wi-Fi, Bluetooth выключен)' },
  screen: { en: 'Has a screen for status at a glance', ru: 'Есть экран, статус видно сразу' },
  ext: { en: 'Antenna connector: you can fit a better or outdoor antenna', ru: 'Есть разъём антенны: можно поставить антенну получше или наружную' },
  solar: { en: 'Solar input on the board, no separate charger needed', ru: 'Солнечный вход прямо на плате, отдельный контроллер не нужен' },
  rugged: { en: 'Comes in a weatherproof enclosure', ru: 'Поставляется в защищённом от погоды корпусе' },
  tx: { en: 'High output power for long links', ru: 'Высокая мощность передатчика для дальних связей' },
  sma: { en: 'SMA antenna connector for an outdoor antenna', ru: 'Разъём SMA для наружной антенны' },
  ready: { en: 'Works out of the box: flash, set the region, done', ru: 'Работает из коробки: прошить, выставить регион, готово' },
  diy: { en: 'Cheap and fully yours: choose the radio module and case', ru: 'Дёшево и полностью под себя: сами выбираете радиомодуль и корпус' },
};
