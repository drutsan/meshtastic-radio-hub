// ---- page ----
const UI = {
  q1: L('Board and firmware build', 'Плата и сборка прошивки', 'Плата й збірка прошивки'),
  q1h: L('Each build is a firmware target with fixed pins. Pick the one that matches your board.', 'Каждая сборка — это цель прошивки с заданными выводами. Выберите ту, что подходит к вашей плате.', 'Кожна збірка — це ціль прошивки з заданими виводами. Виберіть ту, що підходить до вашої плати.'),
  q2: L('Radio module', 'Радиомодуль', 'Радіомодуль'),
  q2h: L('Modules this build can drive. Some need an extra step: the checks next to the wiring say which.', 'Модули, с которыми эта сборка работает. Некоторым нужен дополнительный шаг — о нём говорят проверки рядом с распайкой.', 'Модулі, з якими ця збірка працює. Деяким потрібен додатковий крок — про нього кажуть перевірки поруч із розпаюванням.'),
  q3: L('Also connect', 'Что ещё подключить', 'Що ще під’єднати'),
  picH: L('How to solder it: top view', 'Как паять: вид сверху', 'Як паяти: вигляд згори'),
  picSub: L('Both parts seen from the top, as you hold them while soldering. Each wire starts at the board pin it is labelled with and ends on the module pad it names.', 'Обе детали — вид сверху, как вы держите их при пайке. Каждый провод начинается у вывода платы, подписанного на нём, и идёт к площадке модуля, номер которой указан.', 'Обидві деталі — вигляд згори, як ви тримаєте їх під час паяння. Кожен дріт починається біля виводу плати, підписаного на ньому, і йде до площадки модуля, номер якої вказано.'),
  picKey: { solid: L('wire over the top of the board', 'провод поверх платы', 'дріт поверх плати'), dash: L('wire under the board', 'провод под платой', 'дріт під платою'),
    bridge: L('solder the two pads together', 'соединить две площадки припоем', 'з’єднати дві площадки припоєм'), link: L('short wire between two pads on the module', 'короткий провод между двумя площадками модуля', 'короткий дріт між двома площадками модуля'),
    cap: L('capacitor across these pads (100–470 µF)', 'конденсатор на эти площадки (100–470 мкФ)', 'конденсатор на ці площадки (100–470 мкФ)'), dont: L('× leave unsoldered', '× не паять', '× не паяти'),
    opt: L('? only if your part has this pin', '? только если у вашей детали есть такой вывод', '? лише якщо ваша деталь має такий вивід'), under: L('▫ pad on the underside of the board', '▫ площадка на нижней стороне платы', '▫ площадка на нижньому боці плати') },
  picNote: L('Not to scale: every pin is drawn one step apart. The order of the pins and the side they are on are real. Check the labels printed on your own board: clones sometimes move pins.', 'Не в масштабе: все выводы нарисованы с одинаковым шагом. Порядок выводов и сторона, на которой они стоят, — настоящие. Сверяйтесь с надписями на своей плате: у клонов выводы иногда переставлены.', 'Не в масштабі: усі виводи намальовано з однаковим кроком. Порядок виводів і бік, на якому вони стоять, — справжні. Звіряйтеся з написами на своїй платі: у клонів виводи іноді переставлено.'),
  picPads: L('Module pads: ', 'Площадки модуля: ', 'Контактні площадки модуля: '),
  picExtras: L('The extra parts show a common pin order; yours may differ, so go by the names printed on them.', 'У дополнительных модулей показан распространённый порядок выводов; у вашего он может отличаться — ориентируйтесь на подписи на самом модуле.', 'Для додаткових модулів показано поширений порядок виводів; у вашого він може відрізнятися — орієнтуйтеся на підписи на самому модулі.'),
  picNone: L('There is no top-view picture for this board yet: use the diagram and the wire table below.', 'Для этой платы рисунка сверху пока нет: пользуйтесь схемой и таблицей проводов ниже.', 'Для цієї плати малюнка згори поки немає: користуйтеся схемою й таблицею дротів нижче.'),
  diagH: L('Diagram', 'Схема', 'Схема'),
  print: L('Print', 'Распечатать', 'Надрукувати'),
  hdrSub: L('Seen from above, with the board\'s USB or SD card end at the top. Coloured pins are the ones you use.', 'Вид сверху, торец платы с USB или SD-картой вверху. Цветом отмечены выводы, которые вы используете.', 'Вигляд згори, торець плати з USB або SD-карткою вгорі. Кольором позначено виводи, які ви використовуєте.'),
  tblH: L('Wire by wire', 'Провод за проводом', 'Дріт за дротом'),
  tblSub: L('Tick each wire as you solder it. Board pin on the left, module pin on the right.', 'Отмечайте каждый провод, когда припаяете его. Слева вывод платы, справа вывод модуля.', 'Позначайте кожен дріт, коли припаяєте його. Ліворуч вивід плати, праворуч вивід модуля.'),
  copy: L('Copy list', 'Скопировать список', 'Скопіювати список'),
  fbL: L('Wire list', 'Список проводов', 'Список проводів'),
  copied: L('Copied', 'Скопировано', 'Скопійовано'),
  copyFail: L('Select the text below and copy it', 'Выделите текст ниже и скопируйте', 'Виділіть текст нижче й скопіюйте'),
  fwH: L('Firmware', 'Прошивка', 'Прошивка'),
  afterH: L('After soldering: check in this order', 'После пайки: проверьте по порядку', 'Після паяння: перевірте по черзі'),
  afterLog: L('Not the lines you expected? <a href="../meshtastic-boot-log-doctor/">Boot log doctor</a> reads the log over USB and says what is wrong.',
    'Строки не те? <a href="../meshtastic-boot-log-doctor/">Разбор лога загрузки</a> прочитает лог по USB и скажет, что не так.',
    'Рядки не ті? <a href="../meshtastic-boot-log-doctor/">Розбір журналу завантаження</a> прочитає журнал через USB і скаже, що не так.'),
  afterLogPi: L('On a Raspberry Pi the log is in <code>journalctl -u meshtasticd -f</code>. Not the lines you expected? Paste it into the <a href="../meshtastic-boot-log-doctor/">Boot log doctor</a>.',
    'На Raspberry Pi лог показывает <code>journalctl -u meshtasticd -f</code>. Строки не те? Вставьте его в <a href="../meshtastic-boot-log-doctor/">Разбор лога загрузки</a>.',
    'На Raspberry Pi журнал показує <code>journalctl -u meshtasticd -f</code>. Рядки не ті? Вставте його в <a href="../meshtastic-boot-log-doctor/">Розбір журналу завантаження</a>.'),
  hatsH: L('Ready radios for Raspberry Pi', 'Готовые радиомодули для Raspberry Pi', 'Готові радіомодулі для Raspberry Pi'),
  hatsSub: L('HATs and USB radios that meshtasticd already has a config for: plug in, copy the file, restart. No soldering.', 'HAT-платы и USB-радио, для которых в meshtasticd уже есть конфиг: подключить, скопировать файл, перезапустить. Без пайки.', 'HAT-плати й USB-радіо, для яких у meshtasticd уже є конфіг: під’єднати, скопіювати файл, перезапустити. Без паяння.'),
  srcH: L('Where each pin comes from', 'Откуда каждый вывод', 'Звідки кожен вивід'),
  safeH: L('Before you power it up', 'Перед первым включением', 'Перед першим увімкненням'),
  safe1: L('Fit the antenna before the first power-up: transmitting without one can kill the module\'s amplifier.', 'Подключите антенну до первого включения: передача без антенны может убить усилитель модуля.', 'Під’єднайте антену до першого ввімкнення: передача без антени може вбити підсилювач модуля.'),
  safe2: L('Check every wire against the table with a multimeter. One swapped SPI line is enough for "No radio".', 'Прозвоните каждый провод по таблице. Одной перепутанной линии SPI хватит для «No radio».', 'Продзвоніть кожен дріт за таблицею. Однієї переплутаної лінії SPI вистачить для «No radio».'),
  safe3: L('All signal pins are 3.3 V logic: never connect them to 5 V. Only a 1 W module\'s VCC takes the battery or 5 V.', 'Все сигнальные выводы — логика 3,3 В: никогда не подключайте их к 5 В. Только VCC модуля на 1 Вт берёт питание от аккумулятора или 5 В.', 'Усі сигнальні виводи — логіка 3,3 В: ніколи не під’єднуйте їх до 5 В. Лише VCC модуля на 1 Вт бере живлення від акумулятора або 5 В.'),
  lPlan: L('Pick the parts: node planner', 'Подобрать детали: конструктор узла', 'Підібрати деталі: конструктор вузла'),
  lAnt: L('Make an antenna: antenna calculator', 'Сделать антенну: калькулятор антенн', 'Зробити антену: калькулятор антен'),
  lDoc: L('Radio not found? Boot log doctor', 'Радио не находится? Разбор лога загрузки', 'Радіо не знайдено? Розбір журналу завантаження'),
  lPi: L('meshtasticd on Linux (official docs)', 'meshtasticd на Linux (официальная документация)', 'meshtasticd на Linux (офіційна документація)'),
  kind: { power: L('Power', 'Питание', 'Живлення'), gnd: L('Ground', 'Земля', 'Земля'), spi: L('SPI', 'SPI', 'SPI'), ctl: L('Control', 'Управление', 'Керування'), bus: L('Extras', 'Доп. модули', 'Дод. модулі'), jumper: L('Link on the module', 'Перемычка на модуле', 'Перемичка на модулі'), opt: L('Optional', 'Не обязательно', 'Не обов’язково') },
  lead: { bad: L('Will not work as is', 'Так работать не будет', 'Так працювати не буде'), warn: L('Watch out', 'Внимание', 'Увага'), info: L('Good to know', 'Полезно знать', 'Корисно знати') },
  th: L(['Done', 'Signal', 'Board pin', 'Module pin', 'Why'], ['Готово', 'Сигнал', 'Вывод платы', 'Вывод модуля', 'Зачем'], ['Готово', 'Сигнал', 'Вивід плати', 'Вивід модуля', 'Навіщо']),
  hatTh: L(['Radio', 'Connects', 'Chip', 'Pins (BCM)', 'Turn it on'], ['Радио', 'Подключение', 'Чип', 'Выводы (BCM)', 'Как включить'], ['Радіо', 'Під’єднання', 'Чип', 'Виводи (BCM)', 'Як увімкнути']),
  onMod: L('on the module', 'на модуле', 'на модулі'),
  pad: L('pad', 'вывод', 'вивід'),
  f_fw: L('Firmware', 'Прошивка', 'Прошивка'),
  f_radio: L('Radio', 'Радио', 'Радіо'),
  f_board: L('Board', 'Плата', 'Плата'),
  f_wires: L('To solder', 'Паять', 'Паяти'),
  wiresN: L((n, j) => `${n} wires${j ? ' + a link on the module' : ''}`, (n, j) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'провод' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'провода' : 'проводов'}${j ? ' + перемычка на модуле' : ''}`, (n, j) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'дріт' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'дроти' : 'дротів'}${j ? ' + перемичка на модулі' : ''}`),
  nBuilds: L(n => `${n} build${n > 1 ? 's' : ''}`, n => `сборок: ${n}`, n => `збірок: ${n}`),
  support: { deprecated: L('deprecated', 'устарел', 'застарілий'), official: L('official', 'официальный', 'офіційний'), community: L('community', 'от сообщества', 'від спільноти') },
  hatNone: L('Plugs on, no wires', 'Надевается, без проводов', 'Встановлюється, без дротів'),
  lede: L((m, ok) => ok ? `How to wire the ${m} to this board. Every pin below is read from the firmware source.` : `The ${m} on this board needs attention: read the warnings below before you solder.`,
    (m, ok) => ok ? `Как подключить ${m} к этой плате. Каждый вывод ниже взят из исходников прошивки.` : `${m} на этой плате требует внимания: прочитайте предупреждения ниже до пайки.`,
    (m, ok) => ok ? `Як під’єднати ${m} до цієї плати. Кожен вивід нижче взято з вихідного коду прошивки.` : `${m} на цій платі потребує уваги: прочитайте попередження нижче до паяння.`),
  srcSub: L(c => `Pin numbers are read from meshtastic/firmware at commit ${c} by running each build's variant.h through the C preprocessor. Each line opens the define it came from.`,
    c => `Номера выводов взяты из meshtastic/firmware на коммите ${c}: variant.h каждой сборки прогнан через препроцессор C. Каждая строка открывает define, откуда взят вывод.`,
    c => `Номери виводів узято з meshtastic/firmware на коміті ${c}: variant.h кожної збірки прогнано через препроцесор C. Кожен рядок відкриває define, звідки взято вивід.`),
  piSrc: L('The radio pins come from this meshtasticd config; SCK, MOSI and MISO are the Pi\'s SPI0 pins (GPIO 11, 10, 9).', 'Выводы радио взяты из этого конфига meshtasticd; SCK, MOSI и MISO — выводы SPI0 у Raspberry Pi (GPIO 11, 10, 9).', 'Виводи радіо взято з цього конфігу meshtasticd; SCK, MOSI і MISO — виводи SPI0 у Raspberry Pi (GPIO 11, 10, 9).'),
  hdrPi: L('Raspberry Pi 40-pin header', 'Разъём Raspberry Pi на 40 выводов', 'Роз’єм Raspberry Pi на 40 виводів'),
  hdrPico: L('Pico pins', 'Выводы Pico', 'Виводи Pico'),
  fw: {
    flash: L(n => `Open <a href="https://flasher.meshtastic.org/">flasher.meshtastic.org</a>, pick <b>${n}</b> and flash it. Then set the region in the app.`, n => `Откройте <a href="https://flasher.meshtastic.org/">flasher.meshtastic.org</a>, выберите <b>${n}</b> и прошейте. Затем выставьте регион в приложении.`, n => `Відкрийте <a href="https://flasher.meshtastic.org/">flasher.meshtastic.org</a>, виберіть <b>${n}</b> і прошийте. Потім виставте регіон у застосунку.`),
    pio: L('This build is not in the web flasher. Build and upload it with PlatformIO from the firmware source:', 'Этой сборки нет в веб-флешере. Соберите и залейте её через PlatformIO из исходников прошивки:', 'Цієї збірки немає у вебфлешері. Зберіть і залийте її через PlatformIO з вихідного коду прошивки:'),
    pioTcxo: L('The web flasher\'s firmware for this build starts the SX1268 without its TCXO, so build it yourself with PlatformIO; the command below adds -D TCXO_OPTIONAL:', 'Прошивка из веб-флешера для этой сборки запускает SX1268 без TCXO, поэтому соберите её сами в PlatformIO; команда ниже добавляет -D TCXO_OPTIONAL:', 'Прошивка з вебфлешера для цієї збірки запускає SX1268 без TCXO, тому зберіть її самі в PlatformIO; команда нижче додає -D TCXO_OPTIONAL:'),
    pioM33: L('The web flasher\'s firmware for this build does not cap the chip for the M33S, so build it yourself with PlatformIO; the command below adds the cap:', 'Прошивка из веб-флешера для этой сборки не ограничивает чип для M33S, поэтому соберите её сами в PlatformIO; команда ниже добавляет ограничение:', 'Прошивка з вебфлешера для цієї збірки не обмежує чип для M33S, тому зберіть її самі в PlatformIO; команда нижче додає обмеження:'),
    variant: L('Pin map of this build', 'Карта выводов этой сборки', 'Карта виводів цієї збірки'),
    pi1: L('Install meshtasticd (see the official docs), then turn on SPI and the radio config:', 'Установите meshtasticd (по официальной документации), затем включите SPI и конфиг радио:', 'Встановіть meshtasticd (за офіційною документацією), потім увімкніть SPI і конфіг радіо:'),
    piEdit: L('Then open the copied file and change its Lora section to read:', 'Затем откройте скопированный файл и поправьте раздел Lora, чтобы он был таким:', 'Потім відкрийте скопійований файл і виправте розділ Lora, щоб він був таким:'),
    piRestart: L('Save the file and restart meshtasticd so it reads the change:', 'Сохраните файл и перезапустите meshtasticd, чтобы он прочитал изменения:', 'Збережіть файл і перезапустіть meshtasticd, щоб він прочитав зміни:'),
    piFile: L('The config file as shipped:', 'Файл конфига в поставке:', 'Файл конфігу з пакета:'),
  },
};

const S = parseHash(location.hash);
const groupOf = id => BUILDS[id].group;
let fam = groupOf(S.b);

// The family buttons are one radio group: only the checked one is a Tab stop, the arrow keys move the choice.
function opts() {
  $('#fam').innerHTML = GROUPS.map(([g, name]) => `<button type="button" class="opt" role="radio" data-v="${g}" aria-checked="${g === fam}" tabindex="${g === fam ? 0 : -1}"><b>${esc(T(name))}</b><small>${esc(T(UI.nBuilds)(Object.values(BUILDS).filter(b => b.group === g).length))}</small></button>`).join('');
  buildOpts();
}
// Everything under the family buttons; the buttons themselves stay, so the one in focus keeps it.
function buildOpts() {
  $('#build').innerHTML = Object.entries(BUILDS).filter(([, b]) => b.group === fam).map(([id, b]) => `<option value="${id}"${id === S.b ? ' selected' : ''}>${esc(T(b.name))}</option>`).join('');
  $('#module').innerHTML = BUILDS[S.b].modules.map(id => { const m = MODULES[id]; return `<option value="${id}"${id === S.m ? ' selected' : ''}>${esc(m.name)} — ${esc(units(`${m.chip}, ${m.band}, ${m.dbm} dBm`))}</option>`; }).join('');
  const av = availableExtras(S.b);
  $('#xfs').hidden = !av.length;
  $('#extras').innerHTML = av.map(id => `<label for="x-${id}"><input type="checkbox" id="x-${id}" value="${id}"${S.x.has(id) || (BUILDS[S.b].always || []).includes(id) ? ' checked' : ''}${(BUILDS[S.b].always || []).includes(id) ? ' disabled' : ''}>${esc(T(EXTRAS[id].name))}</label>`).join('');
}

// ---- diagram ----
const svgEsc = s => esc(T(s));
function diagram(ws) {
  const b = BUILDS[S.b], mod = MODULES[S.m], mcu = MCUS[b.mcu];
  const short = n => n.replace(/ \(.*\)$/, '').replace(/ \/ .*$/, '');
  const parts = [{ name: short(mod.name), rows: ws.filter(w => !w.extra) }];
  for (const id of new Set(ws.filter(w => w.extra).map(w => w.extra))) parts.push({ name: short(T(EXTRAS[id].name)), rows: ws.filter(w => w.extra === id) });
  const W = 680, BX = 8, BW = 228, MX = 444, MW = 228, ROW = 26, HEAD = 30, GAP = 16;
  let y = 12, body = '';
  const top = y;
  for (const p of parts) {
    const py = y;
    body += `<text class="h" x="${MX + 12}" y="${py + 20}">${svgEsc(p.name)}</text>`;
    y += HEAD;
    for (const w of p.rows) {
      const cy = y + ROW / 2, k = `k-${w.kind}`, o = w.optional ? ' opt' : '';
      if (w.kind === 'jumper') {
        body += `<path class="w ${k}" d="M${MX + 10} ${cy - 7} c -14 0 -14 14 0 14"/><circle class="dot ${k}" cx="${MX + 10}" cy="${cy - 7}" r="3"/><circle class="dot ${k}" cx="${MX + 10}" cy="${cy + 7}" r="3"/>`;
        body += `<text x="${MX + 20}" y="${cy + 4}">${esc(w.from)} ↔ ${esc(w.to)} <tspan class="sig">${svgEsc(UI.onMod)}</tspan></text>`;
      } else {
        body += `<line class="w ${k}${o}" x1="${BX + BW}" y1="${cy}" x2="${MX}" y2="${cy}"/><circle class="dot ${k}" cx="${BX + BW}" cy="${cy}" r="3.5"/><circle class="dot ${k}" cx="${MX}" cy="${cy}" r="3.5"/>`;
        body += `<text class="mono" x="${BX + BW - 10}" y="${cy + 4}" text-anchor="end">${svgEsc(w.from)}</text>`;
        body += `<text class="sig" x="${(BX + BW + MX) / 2}" y="${cy - 5}" text-anchor="middle">${esc(w.sig)}${w.optional ? ' ?' : ''}</text>`;
        body += `<text class="mono" x="${MX + 12}" y="${cy + 4}">${esc(w.to)}${w.pad ? ` · ${w.pad}` : ''}</text>`;
      }
      y += ROW;
    }
    body = `<rect class="box" x="${MX}" y="${py}" width="${MW}" height="${y - py + 6}" rx="8"/>` + body;
    y += 6 + GAP;
  }
  const H = y - GAP + 6;
  const board = `<rect class="box mcu" x="${BX}" y="${top}" width="${BW}" height="${H - top - 6}" rx="8"/><text class="h" x="${BX + 12}" y="${top + 20}">${esc(short(T(mcu.name)))}</text>`;
  $('#diag').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T(b.name))} + ${esc(mod.name)}">${board}${body}</svg>`;
  const kinds = [...new Set(ws.map(w => w.kind))];
  $('#key').innerHTML = kinds.map(k => `<span><i class="k-${k}"></i>${esc(T(UI.kind[k]))}</span>`).join('') + (ws.some(w => w.optional) ? `<span><i class="k-opt"></i>${esc(T(UI.kind.opt))}</span>` : '');
}

// ---- 2x20 header: Raspberry Pi (odd pins left) or Pico (1-20 down the left, 21-40 up the right) ----
const PICO_FIXED = { 3: 'GND', 8: 'GND', 13: 'GND', 18: 'GND', 23: 'GND', 28: 'GND', 33: 'GND', 38: 'GND', 30: 'RUN', 35: 'ADC_VREF', 36: '3V3(OUT)', 37: '3V3_EN', 39: 'VSYS', 40: 'VBUS' };
function header(ws, kind) {
  const used = new Map();
  for (const w of ws) { const p = w.kind !== 'jumper' && w.from && w.from.pins && w.from.pins[0]; if (p) used.set(p, [...(used.get(p) || []), w]); }
  const name = p => {
    if (kind === 'rpi') { if (PI_POWER[p]) return PI_POWER[p]; const g = Object.keys(PI_HEADER).find(k => PI_HEADER[k] === p); return `GPIO ${g}`; }
    if (PICO_FIXED[p]) return PICO_FIXED[p]; const g = Object.keys(PICO_PHYS).find(k => PICO_PHYS[k] === p); return `GP${g}`;
  };
  const pin = (r, c) => kind === 'rpi' ? r * 2 + c + 1 : c === 0 ? r + 1 : 40 - r;
  const W = 420, R = 21, X0 = 180, X1 = 240;
  let s = '';
  for (let r = 0; r < 20; r++) for (let c = 0; c < 2; c++) {
    const p = pin(r, c), all = used.get(p) || [], w = all[0], n = name(p), cy = 16 + r * R, cx = c ? X1 : X0;
    const cls = w ? `k-${w.kind}` : /GND/.test(n) ? 'p-gnd' : /3V3|5V|VSYS|VBUS/.test(n) ? 'p-pwr' : 'p-io';
    s += `<circle class="pin ${cls}" cx="${cx}" cy="${cy}" r="8.5"/><text class="pn${w ? ' on' : ''}" x="${cx}" y="${cy + 3.5}" text-anchor="middle">${p}</text>`;
    const label = w && all.length === 1 && w.sig !== n ? `${w.sig} · ${n}` : n;
    s += `<text class="${w ? 'lab on' : 'lab'}" x="${c ? X1 + 16 : X0 - 16}" y="${cy + 4}" text-anchor="${c ? 'start' : 'end'}">${esc(label)}</text>`;
  }
  $('#hdr').innerHTML = `<svg viewBox="0 0 ${W} ${16 + 20 * R}" role="img" aria-label="${esc(T(kind === 'rpi' ? UI.hdrPi : UI.hdrPico))}">${s}</svg>`;
  $('#hdrH').textContent = T(kind === 'rpi' ? UI.hdrPi : UI.hdrPico);
}

// ---- firmware and sources ----
function firmware() {
  const b = BUILDS[S.b], mod = MODULES[S.m];
  if (b.pi) {
    const st = piSteps(S.b, S.m);
    $('#fw').innerHTML = `<p>${esc(T(UI.fw.pi1))}</p><pre>${esc(st.copy)}</pre>` + (st.edited
      ? `<p>${esc(T(UI.fw.piEdit))}</p><pre>${esc(st.edit)}</pre><pre>${esc(st.lora)}</pre><p>${esc(T(UI.fw.piRestart))}</p><pre>${esc(st.restart)}</pre>`
      : `<p>${esc(T(UI.fw.piFile))}</p><pre>${esc(st.txt.trim())}</pre>`);
    return;
  }
  const e = ENVS[b.env], url = `${FW_REPO}/blob/${FW.commit}/${e.variant}`;
  const how = e.flasher && !buildFlags(S.b, S.m).length ? `<p>${T(UI.fw.flash)(esc(e.display || b.env))}</p>`
    : `<p>${esc(T(e.flasher ? needsM33Flag(S.b, S.m) ? UI.fw.pioM33 : UI.fw.pioTcxo : UI.fw.pio))}</p><pre>git clone --recursive https://github.com/meshtastic/firmware.git\ncd firmware\n${esc(pioCommand(S.b, S.m))}</pre>`;
  $('#fw').innerHTML = how + `<p class="note">${esc(T(UI.fw.variant))}: <a href="${esc(url)}"><code>${esc(e.variant)}</code></a> · <code>${esc(b.env)}</code></p>`;
}
const codeHtml = s => esc(s).replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>'); // \x60 is the backtick
function afterList() {
  $('#after').innerHTML = afterSteps(S.b, S.m).map(s => `<li>${codeHtml(T(s.text))}</li>`).join('');
  $('#afterLog').innerHTML = T(BUILDS[S.b].pi ? UI.afterLogPi : UI.afterLog);
}
function sources(ws) {
  const b = BUILDS[S.b];
  $('#srcSub').textContent = T(UI.srcSub)(FW.commit.slice(0, 10));
  if (b.pi) {
    const url = `${FW_REPO}/blob/${FW.commit}/bin/config.d/${b.pi}`;
    $('#srcs').innerHTML = `<li><a href="${esc(url)}"><code>bin/config.d/${esc(b.pi)}</code></a> — ${esc(T(UI.piSrc))}</li>`;
    return;
  }
  const P = PINS[b.env], seen = new Set();
  $('#srcs').innerHTML = ws.filter(w => w.mac && P[w.mac] && !seen.has(w.mac) && seen.add(w.mac)).map(w => {
    const [v, line, file] = P[w.mac], f = file || ENVS[b.env].variant;
    const val = v === null ? 'RADIOLIB_NC' : v === true ? 'defined' : String(v);
    return `<li><b>${esc(w.sig)}</b> ← <a href="${esc(`${FW_REPO}/blob/${FW.commit}/${f}#L${line}`)}"><code>${esc(w.mac)} = ${esc(val)}</code></a> <span class="fine">${esc(f.split('/').slice(-2).join('/'))}:${line}</span></li>`;
  }).join('');
}

function hats() {
  const rows = Object.entries(PICONF).sort((a, z) => a[1].name.localeCompare(z[1].name));
  const th = T(UI.hatTh);
  $('#hats').innerHTML = `<thead><tr>${th.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` + rows.map(([file, c]) => {
    const l = c.lora || {}, usb = (c.compatible || []).includes('usb') && !(c.compatible || []).includes('raspberry-pi');
    const pins = usb ? 'USB' : ['CS', 'IRQ', 'Busy', 'Reset'].filter(k => k in l).map(k => `${k} ${l[k]}`).join(' · ');
    return `<tr><td>${esc(c.name)}${c.support ? ` <span class="badge dev">${esc(T(UI.support[c.support] || c.support))}</span>` : ''}</td><td>${esc((c.compatible || []).join(', '))}</td><td>${esc(l.Module || '—')}</td><td class="mono">${esc(pins)}</td><td class="mono">sudo cp /etc/meshtasticd/available.d/${esc(file)} /etc/meshtasticd/config.d/</td></tr>`;
  }).join('') + '</tbody>';
}

function picture() {
  const mod = MODULES[S.m];
  $('#picband').hidden = mod.sw === 'hat';
  if (mod.sw === 'hat') return;
  const svg = pictureSVG(S.b, S.m, S.x), Lo = svg && pictureLayout(S.b, S.m, S.x);
  if (!svg) { $('#pic').innerHTML = `<p class="hint">${esc(T(UI.picNone))}</p>`; $('#picKey').innerHTML = ''; $('#picNote').textContent = ''; return; }
  $('#pic').innerHTML = svg;
  const K = UI.picKey, has = {
    solid: true, dash: Lo.routes.some(r => r.dashed), bridge: Lo.bridges.length > 0, link: Lo.jumpers.length > 0, cap: !!Lo.cap,
    dont: (Lo.a.dont || []).length > 0, opt: Lo.routes.some(r => r.w.optional), under: Lo.routes.some(r => r.start.p.under) };
  const sw = { solid: '<i class="pk-solid"></i>', dash: '<i class="pk-dash"></i>', bridge: '<i class="pk-bridge"></i>', link: '<i class="pk-link"></i>', cap: '<i class="pk-cap"></i>', dont: '', opt: '', under: '' };
  $('#picKey').innerHTML = Object.keys(K).filter(k => has[k]).map(k => `<span>${sw[k]}${esc(T(K[k]))}</span>`).join('');
  $('#picNote').textContent = `${T(UI.picNote)} ${Lo.art.note ? T(Lo.art.note) + ' ' : ''}${Lo.extraIds.length ? T(UI.picExtras) + ' ' : ''}${T(UI.picPads)}${T(Lo.a.src)}.`;
}

function render() {
  const b = BUILDS[S.b], mod = MODULES[S.m], mcu = MCUS[b.mcu];
  const ws = wires(S.b, S.m, S.x), cs = checks(S.b, S.m, S.x);
  const solder = ws.filter(w => w.kind !== 'jumper' && !(w.optional && w.to === '—'));
  const jumper = ws.some(w => w.kind === 'jumper');
  $('#kicker').textContent = `${T(GROUPS.find(g => g[0] === b.group)[1])} · ${b.env || b.pi}`;
  $('#title').textContent = `${T(b.name).split(' + ')[0]} + ${mod.name}`;
  $('#lede').textContent = T(UI.lede)(mod.name, !cs.some(c => c.level === 'bad'));
  const facts = [[UI.f_fw, T(firmwareLine(S.b, S.m))], [UI.f_radio, units(`${mod.chip} · ${mod.band} · ${mod.dbm} dBm`)], [UI.f_board, T(mcu.name)],
    [UI.f_wires, mod.sw === 'hat' ? T(UI.hatNone) : T(UI.wiresN)(solder.length, jumper)]];
  $('#facts').innerHTML = facts.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#checks').innerHTML = [...cs, ...(mcu.notes || []).map(n => ({ level: 'info', text: n }))].map(c =>
    `<div class="callout${c.level === 'info' ? '' : ' ' + c.level}"><b class="lead">${esc(T(UI.lead[c.level]))}</b>${esc(T(c.text))}</div>`).join('');
  picture();
  diagram(ws);
  const hk = b.mcu === 'rpi' ? 'rpi' : b.mcu === 'pico' ? 'pico' : null;
  $('#hdrband').hidden = !hk;
  if (hk) header(ws, hk);
  const th = T(UI.th);
  $('#tbl').innerHTML = `<thead><tr>${th.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` + ws.map((w, i) => {
    const to = w.kind === 'jumper' ? `${w.from} ↔ ${w.to} (${T(UI.onMod)})` : `${w.to}${w.pad ? ` · ${T(UI.pad)} ${w.pad}` : ''}`;
    return `<tr${w.optional ? ' class="optw"' : ''}><td><input type="checkbox" id="w${i}" aria-label="${esc(w.sig)}"></td><td><i class="sw k-${w.kind}"></i><b>${esc(w.sig)}</b></td><td class="mono">${w.kind === 'jumper' ? '—' : esc(T(w.from))}</td><td class="mono">${esc(to)}</td><td>${esc(T(w.why))}</td></tr>`;
  }).join('') + '</tbody>';
  firmware();
  afterList();
  $('#hatsband').hidden = b.group !== 'rpi';
  if (b.group === 'rpi') hats();
  sources(ws);
  window._text = () => wireText(S.b, S.m, S.x) + '\n\n' + location.href;
  history.replaceState(null, '', toHash(S));
}

function applyLang() { RH.applyDict(UI); opts(); render(); }

$('#fam').addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (!o || o.dataset.v === fam) return;
  fam = o.dataset.v;
  S.b = Object.keys(BUILDS).find(id => BUILDS[id].group === fam);
  S.m = BUILDS[S.b].modules[0]; S.x = new Set();
  $$('#fam .opt').forEach(b => { const on = b.dataset.v === fam; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  buildOpts(); render();
});
$('#fam').addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
  const os = $$('#fam .opt'), i = os.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const n = os[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : os.length - 1)) % os.length];
  n.focus(); n.click();
});
$('#build').addEventListener('change', e => {
  S.b = e.target.value;
  if (!BUILDS[S.b].modules.includes(S.m)) S.m = BUILDS[S.b].modules[0];
  const av = availableExtras(S.b); S.x = new Set([...S.x].filter(x => av.includes(x)));
  buildOpts(); render();
});
$('#module').addEventListener('change', e => { S.m = e.target.value; render(); });
$('#extras').addEventListener('change', () => { S.x = new Set($$('#extras input:checked:not(:disabled)').map(i => i.value)); render(); });
$('#print').addEventListener('click', () => print());
$('#copy').addEventListener('click', () => RH.copyText(window._text(), $('#copied'), $('#fallback'), T(UI.copied), T(UI.copyFail)));
addEventListener('hashchange', () => { const n = parseHash(location.hash); Object.assign(S, n); fam = groupOf(S.b); opts(); render(); });
RH.onLang(applyLang);
applyLang();
