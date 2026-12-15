// ---- questions ----
const USES = [
  ['pocket', { en: 'Pocket node', ru: 'Карманный узел', uk: 'Кишеньковий вузол' }, { en: 'Carry it, chat from the phone app', ru: 'Носить с собой, писать из приложения на телефоне', uk: 'Носити з собою, писати із застосунку на телефоні' }],
  ['standalone', { en: 'Messenger without a phone', ru: 'Мессенджер без телефона', uk: 'Месенджер без телефона' }, { en: 'Screen and keyboard on the device', ru: 'Экран и клавиатура на самом устройстве', uk: 'Екран і клавіатура на самому пристрої' }],
  ['tracker', { en: 'GPS tracker', ru: 'GPS-трекер', uk: 'GPS-трекер' }, { en: 'Small, long battery life, sends position', ru: 'Маленький, долго держит заряд, шлёт координаты', uk: 'Маленький, довго тримає заряд, надсилає координати' }],
  ['home', { en: 'Home node', ru: 'Домашний узел', uk: 'Домашній вузол' }, { en: 'On the windowsill, mains power, maybe Wi-Fi/MQTT', ru: 'На подоконнике, от сети, можно Wi-Fi/MQTT', uk: 'На підвіконні, живлення від мережі, можна Wi-Fi/MQTT' }],
  ['solar', { en: 'Solar repeater', ru: 'Солнечный ретранслятор', uk: 'Сонячний ретранслятор' }, { en: 'On a roof or mast, runs on its own', ru: 'На крыше или мачте, работает сам', uk: 'На даху чи щоглі, працює автономно' }],
  ['base', { en: 'Base station', ru: 'Базовая станция', uk: 'Базова станція' }, { en: 'Fixed, outdoor antenna, maximum range', ru: 'Стационарная, наружная антенна, максимум дальности', uk: 'Стаціонарна, зовнішня антена, максимум дальності' }],
];
const BUILDS = [
  ['ready', { en: 'Ready device', ru: 'Готовое устройство', uk: 'Готовий пристрій' }, { en: 'Flash and use', ru: 'Прошить и пользоваться', uk: 'Прошити й користуватися' }],
  ['kit', { en: 'Board + parts', ru: 'Плата + детали', uk: 'Плата + деталі' }, { en: 'Plug together, no soldering', ru: 'Собрать без пайки', uk: 'Зібрати без паяння' }],
  ['diy', { en: 'DIY', ru: 'Своими руками', uk: 'Своїми руками' }, { en: 'Soldering is fine', ru: 'Паять не страшно', uk: 'Паяти не страшно' }],
];
const MUSTS = [
  ['gps', { en: 'GPS', ru: 'GPS', uk: 'GPS' }],
  ['screen', { en: 'Screen', ru: 'Экран', uk: 'Екран' }],
  ['wifi', { en: 'Wi-Fi (MQTT, web)', ru: 'Wi-Fi (MQTT, веб)', uk: 'Wi-Fi (MQTT, веб)' }],
  ['lp', { en: 'Long battery life', ru: 'Долго без зарядки', uk: 'Довго без заряджання' }],
];

const UI = {
  tag: { en: 'For Meshtastic nodes · unofficial', ru: 'Для узлов Meshtastic · неофициально', uk: 'Для вузлів Meshtastic · неофіційно' },
  h1: { en: 'Node planner', ru: 'Конструктор узла', uk: 'Конструктор вузла' },
  sub: { en: 'Answer four questions. The page picks a board that fits, says which band version to buy, lists the other parts and gives a setup checklist. Nothing leaves your browser.', ru: 'Ответьте на четыре вопроса. Страница подберёт плату, подскажет, какую частотную версию брать, соберёт список остальных деталей и чек-лист настройки. Всё считается в браузере.', uk: 'Дайте відповідь на чотири запитання. Сторінка підбере плату, підкаже, яку частотну версію брати, складе список інших деталей і чек-лист налаштування. Усе рахується в браузері.' },
  q1: { en: 'Where will it run?', ru: 'Где будет работать?', uk: 'Де працюватиме?' },
  q1h: { en: 'Meshtastic region. Use the same one as the mesh around you.', ru: 'Регион Meshtastic. Берите тот же, что у сети вокруг вас.', uk: 'Регіон Meshtastic. Беріть той самий, що й у мережі навколо вас.' },
  q2: { en: 'What is it for?', ru: 'Для чего?', uk: 'Для чого?' },
  q3: { en: 'How do you want to build it?', ru: 'Как собирать?', uk: 'Як збирати?' },
  q4: { en: 'Must have', ru: 'Обязательно', uk: 'Обов’язково' },
  partsH: { en: 'Parts list', ru: 'Список деталей', uk: 'Список деталей' },
  copy: { en: 'Copy list', ru: 'Скопировать список', uk: 'Скопіювати список' },
  qL: { en: 'Search boards', ru: 'Поиск по платам', uk: 'Пошук за платами' },
  fbL: { en: 'Parts list', ru: 'Список деталей', uk: 'Список деталей' },
  copied: { en: 'Copied', ru: 'Скопировано', uk: 'Скопійовано' },
  copyFail: { en: 'Select the text below and copy it', ru: 'Выделите текст ниже и скопируйте', uk: 'Виділіть текст нижче й скопіюйте' },
  powH: { en: 'Solar and battery', ru: 'Солнце и аккумулятор', uk: 'Сонце й акумулятор' },
  powSub: { en: 'A rough sizing for a node that runs on its own. Measure your node\'s real average current with a USB power meter and type it in: it decides everything else.', ru: 'Грубый расчёт для автономного узла. Измерьте реальный средний ток своего узла USB-тестером и впишите его: от него зависит всё остальное.', uk: 'Грубий розрахунок для автономного вузла. Виміряйте реальний середній струм свого вузла USB-тестером і впишіть його: від нього залежить усе інше.' },
  pMa: { en: 'Average current, mA', ru: 'Средний ток, мА', uk: 'Середній струм, мА' },
  pSun: { en: 'Sun hours on a bad month', ru: 'Часов солнца в плохой месяц', uk: 'Годин сонця в поганий місяць' },
  pDays: { en: 'Days without sun to survive', ru: 'Сколько дней продержаться без солнца', uk: 'Скільки днів протриматися без сонця' },
  stepsH: { en: 'Setup checklist', ru: 'Чек-лист настройки', uk: 'Чек-лист налаштування' },
  refH: { en: 'All boards in the planner', ru: 'Все платы в конструкторе', uk: 'Усі плати в конструкторі' },
  refSub: { en: 'Radio chips and firmware target names come from the Meshtastic firmware source. Band versions come from the makers\' pages: check the exact version on the shop page before you buy.', ru: 'Радиочипы и имена прошивок взяты из исходников прошивки Meshtastic. Частотные версии взяты со страниц производителей: перед покупкой сверьте версию на странице магазина.', uk: 'Радіочипи та назви прошивок узято з вихідного коду прошивки Meshtastic. Частотні версії взято зі сторінок виробників: перед покупкою звірте версію на сторінці магазину.' },
  q: { en: 'Search a board, chip or band, e.g. 433 or nRF52', ru: 'Поиск по плате, чипу или диапазону, например 433 или nRF52', uk: 'Пошук за платою, чипом або діапазоном, наприклад 433 або nRF52' },
  foot1: { en: 'Unofficial community tool, not affiliated with or endorsed by Meshtastic LLC or any maker listed. Meshtastic® is a registered trademark of Meshtastic LLC.', ru: 'Неофициальный инструмент сообщества, не связан с Meshtastic LLC и производителями из списка. Meshtastic® — зарегистрированный товарный знак Meshtastic LLC.', uk: 'Неофіційний інструмент спільноти, не пов’язаний з Meshtastic LLC і виробниками зі списку. Meshtastic® — зареєстрована торговельна марка Meshtastic LLC.' },
  foot2: { en: 'Region limits are taken from the firmware region table (src/mesh/RadioInterface.cpp) as of December 2026. Laws differ by country and change: the region setting does not make a power level or band legal where you are.', ru: 'Ограничения регионов взяты из таблицы регионов прошивки (src/mesh/RadioInterface.cpp) на декабрь 2026 года. Законы в разных странах разные и меняются: выбор региона в прошивке не делает мощность или диапазон законными там, где вы находитесь.', uk: 'Обмеження регіонів узято з таблиці регіонів прошивки (src/mesh/RadioInterface.cpp) станом на грудень 2026 року. Закони в різних країнах різні й змінюються: вибір регіону в прошивці не робить потужність чи діапазон законними там, де ви перебуваєте.' },
  src: { en: 'Source code and corrections on GitHub', ru: 'Исходный код и исправления на GitHub', uk: 'Вихідний код і виправлення на GitHub' },
  doc: { en: 'Node will not start? Boot log doctor', ru: 'Узел не запускается? Разбор лога загрузки', uk: 'Вузол не запускається? Розбір журналу завантаження' },
  docs: { en: 'Official device list', ru: 'Официальный список устройств', uk: 'Офіційний список пристроїв' },
  regionInfo: { en: (r) => `<b>${r[1]}–${r[2]} MHz</b> · up to <b>${r[4]} dBm</b>${r[3] < 100 ? ` · transmit at most <b>${r[3]}%</b> of the time` : ''} · buy the <b>${T(FAM[r[5]])}</b> version`, ru: (r) => `<b>${String(r[1]).replace('.', ',')}–${String(r[2]).replace('.', ',')} МГц</b> · до <b>${r[4]} дБм</b>${r[3] < 100 ? ` · передача не больше <b>${String(r[3]).replace('.', ',')}%</b> времени` : ''} · берите версию <b>${T(FAM[r[5]])}</b>`, uk: (r) => `<b>${String(r[1]).replace('.', ',')}–${String(r[2]).replace('.', ',')} МГц</b> · до <b>${r[4]} дБм</b>${r[3] < 100 ? ` · передача не більше <b>${String(r[3]).replace('.', ',')}%</b> часу` : ''} · беріть версію <b>${T(FAM[r[5]])}</b>` },
  best: { en: 'Best fit', ru: 'Лучше всего подходит', uk: 'Найкраще підходить' },
  yourPick: { en: 'Your pick', ru: 'Ваш выбор', uk: 'Ваш вибір' },
  f_buy: { en: 'Buy this version', ru: 'Какую версию брать', uk: 'Яку версію брати' },
  f_chip: { en: 'Radio · processor', ru: 'Радио · процессор', uk: 'Радіо · процесор' },
  f_gps: { en: 'GPS', ru: 'GPS', uk: 'GPS' },
  f_screen: { en: 'Screen', ru: 'Экран', uk: 'Екран' },
  f_power: { en: 'Power', ru: 'Питание', uk: 'Живлення' },
  f_tx: { en: 'Max output', ru: 'Макс. мощность', uk: 'Макс. потужність' },
  f_flash: { en: 'In the web flasher pick', ru: 'Во флешере выбрать', uk: 'У флешері вибрати' },
  f_pio: { en: 'Firmware target (PlatformIO)', ru: 'Цель сборки (PlatformIO)', uk: 'Ціль збирання (PlatformIO)' },
  whyH: { en: 'Why this one', ru: 'Почему она', uk: 'Чому вона' },
  watchH: { en: 'Watch out for', ru: 'На что обратить внимание', uk: 'На що звернути увагу' },
  altH: { en: 'Also fits', ru: 'Тоже подойдут', uk: 'Також підійдуть' },
  use: { en: 'Use this', ru: 'Выбрать', uk: 'Вибрати' },
  backTop: { en: 'Back to the best fit', ru: 'Вернуть лучший вариант', uk: 'Повернути найкращий варіант' },
  weakReady: { en: 'No ready device fits this', ru: 'Готового устройства под это нет', uk: 'Готового пристрою під це немає' },
  weak: { en: 'No board in the list fits this well', ru: 'Ни одна плата из списка для этого толком не подходит', uk: 'Жодна плата зі списку для цього як слід не підходить' },
  weakLede: { en: (n) => `The closest one, ${n}, is made for other uses, so it is not suggested here.`, ru: (n) => `Ближайший вариант, ${n}, сделан для другого, и конструктор его не предлагает.`, uk: (n) => `Найближчий варіант, ${n}, зроблено для іншого, і конструктор його не пропонує.` },
  weakTry: { en: (b, n) => `${b} fits better: the planner suggests ${n}.`, ru: (b, n) => `Лучше подойдёт вариант «${b}»: конструктор предлагает ${n}.`, uk: (b, n) => `Краще підійде варіант «${b}»: конструктор пропонує ${n}.` },
  weakShow: { en: (b) => `Show ${b}`, ru: (b) => `Показать «${b}»`, uk: (b) => `Показати «${b}»` },
  none: { en: 'Nothing in this list fits all of your choices.', ru: 'Ни одна плата из списка не подходит под все условия.', uk: 'Жодна плата зі списку не відповідає всім умовам.' },
  noneWhy: { en: 'What ruled boards out:', ru: 'Что отсеяло платы:', uk: 'Що відсіяло плати:' },
  th: { en: ['Board', 'Type', 'Radio · CPU', 'Bands', 'GPS', 'Screen', 'Power', 'Flasher name', 'For your choices'], ru: ['Плата', 'Тип', 'Радио · процессор', 'Диапазоны', 'GPS', 'Экран', 'Питание', 'Имя во флешере', 'Под ваш выбор'], uk: ['Плата', 'Тип', 'Радіо · процесор', 'Діапазони', 'GPS', 'Екран', 'Живлення', 'Назва у флешері', 'Під ваш вибір'] },
  kind: { ready: { en: 'Ready', ru: 'Готовое', uk: 'Готовий' }, dev: { en: 'Board', ru: 'Плата', uk: 'Плата' }, diy: { en: 'DIY', ru: 'Самосбор', uk: 'Саморобка' } },
  gps: { in: { en: 'Built in', ru: 'Встроен', uk: 'Вбудований' }, opt: { en: 'Add-on', ru: 'Докупается', uk: 'Докуповується' }, no: { en: 'No', ru: 'Нет', uk: 'Немає' } },
  screen: { no: { en: 'None', ru: 'Нет', uk: 'Немає' }, oled: { en: 'OLED', ru: 'OLED', uk: 'OLED' }, tft: { en: 'Colour TFT', ru: 'Цветной TFT', uk: 'Кольоровий TFT' }, eink: { en: 'E-ink', ru: 'E-ink', uk: 'E-ink' }, opt: { en: 'Add-on', ru: 'Докупается', uk: 'Докуповується' } },
  topPick: { en: 'Best fit', ru: 'Лучший вариант', uk: 'Найкращий варіант' },
  alt: { en: 'Also fits', ru: 'Подходит', uk: 'Підходить' },
  fits: { en: 'Fits', ru: 'Подходит', uk: 'Підходить' },
  poor: { en: 'Poor fit', ru: 'Плохо подходит', uk: 'Погано підходить' },
  out: {
    band: { en: (f) => `No ${T(FAM[f])} version`, ru: (f) => `Нет версии ${T(FAM[f])}`, uk: (f) => `Немає версії ${T(FAM[f])}` },
    build: { en: () => 'Other build type', ru: () => 'Другой способ сборки', uk: () => 'Інший спосіб збирання' },
    gps: { en: () => 'No GPS', ru: () => 'Нет GPS', uk: () => 'Немає GPS' },
    screen: { en: () => 'No screen', ru: () => 'Нет экрана', uk: () => 'Немає екрана' },
    wifi: { en: () => 'No Wi-Fi', ru: () => 'Нет Wi-Fi', uk: () => 'Немає Wi-Fi' },
    lp: { en: () => 'Power-hungry (ESP32)', ru: () => 'Прожорливая (ESP32)', uk: () => 'Ненажерлива (ESP32)' },
    kbd: { en: () => 'No keyboard', ru: () => 'Нет клавиатуры', uk: () => 'Немає клавіатури' },
  },
  clash: { en: (a, bs) => `No board in the list meets “${a}” together with ${bs.map(x => `“${x}”`).join(' or ')}, whatever the build type or band.`, ru: (a, bs) => `Ни одна плата из списка не подходит под «${a}» вместе с ${bs.map(x => `«${x}»`).join(' или ')}, при любом способе сборки и диапазоне.`, uk: (a, bs) => `Жодна плата зі списку не відповідає умові «${a}» разом з умовою ${bs.map(x => `«${x}»`).join(' чи ')}, за будь-якого способу збирання й діапазону.` },
  clashLp: { en: 'Every board here with Wi-Fi or a keyboard uses an ESP32 processor, and the long-battery boards use an nRF52840.', ru: 'Все платы здесь с Wi-Fi или клавиатурой работают на процессоре ESP32, а экономичные — на nRF52840.', uk: 'Усі плати тут із Wi-Fi або клавіатурою працюють на процесорі ESP32, а економні — на nRF52840.' },
  untick: { en: (a, b, use) => `Untick “${a}”${b ? ` or “${b}”` : use ? ', or pick another use' : ''}.`, ru: (a, b, use) => `Снимите галочку «${a}»${b ? ` или «${b}»` : use ? ' или выберите другое назначение' : ''}.`, uk: (a, b, use) => `Зніміть галочку «${a}»${b ? ` або «${b}»` : use ? ' або виберіть інше призначення' : ''}.` },
  clashAll: { en: 'No board in the list meets all of these together, whatever the build type or band. Untick a must-have.', ru: 'Ни одна плата из списка не подходит под все эти условия сразу, при любом способе сборки и диапазоне. Снимите одну из галочек.', uk: 'Жодна плата зі списку не відповідає всім цим умовам водночас, за будь-якого способу збирання й діапазону. Зніміть одну з галочок.' },
  relax: { en: 'Try another build type or untick a must-have.', ru: 'Попробуйте другой способ сборки или снимите одну из галочек.', uk: 'Спробуйте інший спосіб збирання або зніміть одну з галочок.' },
  pow: {
    batt: { en: 'Battery', ru: 'Аккумулятор', uk: 'Акумулятор' },
    cells: { en: (n) => n === 1 ? '≈ 1 × 18650 cell of 3000 mAh' : `≈ ${n} × 18650 cells of 3000 mAh in parallel`, ru: (n) => n === 1 ? '≈ 1 × 18650 на 3000 мА·ч' : `≈ ${n} × 18650 по 3000 мА·ч параллельно`, uk: (n) => n === 1 ? '≈ 1 × 18650 на 3000 мА·год' : `≈ ${n} × 18650 по 3000 мА·год паралельно` },
    panel: { en: 'Solar panel', ru: 'Солнечная панель', uk: 'Сонячна панель' },
    day: { en: 'Used per day', ru: 'Расход в сутки', uk: 'Витрата за добу' },
    life: { en: (d) => `A 3000 mAh battery alone lasts about ${d} at this current.`, ru: (d) => `Одного аккумулятора на 3000 мА·ч хватит примерно на ${d} при таком токе.`, uk: (d) => `Одного акумулятора на 3000 мА·год вистачить приблизно на ${d} за такого струму.` },
    charge: { en: (n, m, d) => `The ${n}'s built-in ${m} mAh battery lasts about ${d} per charge at this current.`, ru: (n, m, d) => `Встроенного аккумулятора ${n} на ${m} мА·ч хватает примерно на ${d} на одной зарядке при таком токе.`, uk: (n, m, d) => `Вбудованого акумулятора ${n} на ${m} мА·год вистачає приблизно на ${d} на одному заряді за такого струму.` },
    assumeBatt: { en: 'Assumes 80% of the battery\'s capacity is usable in cold weather.', ru: 'Расчёт исходит из того, что на холоде используется 80% ёмкости аккумулятора.', uk: 'Розрахунок виходить з того, що на холоді використовується 80% ємності акумулятора.' },
    bad: { en: (a, b, whole) => whole ? `Type a whole number from ${a} to ${b}.` : `Type a number from ${a} to ${b}.`, ru: (a, b, whole) => whole ? `Введите целое число от ${a} до ${b}.` : `Введите число от ${a} до ${b}.`, uk: (a, b, whole) => whole ? `Введіть ціле число від ${a} до ${b}.` : `Введіть число від ${a} до ${b}.` },
    days: { en: (n) => n >= 2 ? `${Math.round(n)} days` : `${Math.round(n * 24)} hours`, ru: (n) => n >= 2 ? `${Math.round(n)} сут.` : `${Math.round(n * 24)} ч`, uk: (n) => n >= 2 ? `${Math.round(n)} доб.` : `${Math.round(n * 24)} год` },
    assume: { en: 'Assumes a 3.7 V Li-ion battery, 80% of its capacity usable in cold weather, and 60% of the panel\'s rated power reaching the battery. The panel covers each day\'s use and also refills what the sunless days took within three days. Mount the panel facing the midday sun and steeper in winter.', ru: 'Расчёт для Li-ion 3,7 В, на холоде используется 80% ёмкости, до аккумулятора доходит 60% номинальной мощности панели. Панель покрывает суточный расход и за три дня возвращает то, что ушло за дни без солнца. Панель ставьте на полуденное солнце, зимой круче.', uk: 'Розрахунок для Li-ion 3,7 В, на холоді використовується 80% ємності, до акумулятора доходить 60% номінальної потужності панелі. Панель покриває добову витрату й за три дні повертає те, що пішло за дні без сонця. Панель ставте на полуденне сонце, узимку крутіше.' },
    sunSrc: { en: 'Sun hours for your site: in <a href="https://re.jrc.ec.europa.eu/pvg_tools/en/">PVGIS</a> open Monthly data and pick the irradiation on a plane at your panel\'s angle, then divide the worst month\'s kWh/m² by its number of days. Near Kyiv in December it comes to about 1 h for a tilted panel.', ru: 'Часы солнца для своего места: в <a href="https://re.jrc.ec.europa.eu/pvg_tools/en/">PVGIS</a> откройте Monthly data, выберите данные для плоскости под углом вашей панели и разделите кВт·ч/м² худшего месяца на число его дней. Под Киевом в декабре выходит около 1 ч для наклонённой панели.', uk: 'Години сонця для свого місця: у <a href="https://re.jrc.ec.europa.eu/pvg_tools/en/">PVGIS</a> відкрийте Monthly data, виберіть дані для площини під кутом вашої панелі й поділіть кВт·год/м² найгіршого місяця на кількість його днів. Під Києвом у грудні виходить близько 1 год для нахиленої панелі.' },
    small: { en: (n, m, need) => `The ${n}'s built-in battery is ${m} mAh, less than the ${need} mAh above. Cut the current (power saving, screen off), plan for fewer days without sun, or pick a board that takes a bigger battery.`, ru: (n, m, need) => `Встроенный аккумулятор ${n} — ${m} мА·ч, меньше нужных ${need} мА·ч. Снизьте ток (энергосбережение, экран выключен), рассчитывайте на меньше дней без солнца или возьмите плату под аккумулятор побольше.`, uk: (n, m, need) => `Вбудований акумулятор ${n} — ${m} мА·год, менше за потрібні ${need} мА·год. Зменште струм (енергозбереження, екран вимкнено), розраховуйте на менше днів без сонця або візьміть плату під більший акумулятор.` },
    lowNote: { en: (m) => `Starting guess for an nRF52840 board without a screen: ${m} mA. Not a measurement.`, ru: (m) => `Стартовая оценка для платы на nRF52840 без экрана: ${m} мА. Это не замер.`, uk: (m) => `Стартова оцінка для плати на nRF52840 без екрана: ${m} мА. Це не вимірювання.` },
    hiNote: { en: (m) => `Starting guess for an ESP32 board: ${m} mA. ESP32 boards draw several times more than nRF52840 boards. Not a measurement.`, ru: (m) => `Стартовая оценка для платы на ESP32: ${m} мА. Платы на ESP32 потребляют в разы больше, чем на nRF52840. Это не замер.`, uk: (m) => `Стартова оцінка для плати на ESP32: ${m} мА. Плати на ESP32 споживають у рази більше, ніж на nRF52840. Це не вимірювання.` },
  },
};

// ---- state ----
const DEF = { r: 'EU_433', u: 'pocket', b: 'ready', m: [] };
let S = { ...DEF, pick: null, ma: null, sun: 1, days: 3 };
function load() {
  const h = new URLSearchParams(location.hash.slice(1));
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('mnp-state') || '{}'); } catch (e) {}
  const src = h.has('r') ? { r: h.get('r'), u: h.get('u'), b: h.get('b'), m: (h.get('m') || '').split(',').filter(Boolean), p: h.get('p') } : saved;
  if (REGIONS.some(r => r[0] === src.r)) S.r = src.r;
  if (USES.some(u => u[0] === src.u)) S.u = src.u;
  if (BUILDS.some(b => b[0] === src.b)) S.b = src.b;
  if (Array.isArray(src.m)) S.m = src.m.filter(m => MUSTS.some(x => x[0] === m));
  // A board chosen with "Use this"; render() drops it when it does not fit these answers
  S.pick = BOARDS.some(b => b.id === src.p) ? src.p : null;
}
function save() {
  const st = { r: S.r, u: S.u, b: S.b, m: S.m, p: S.pick };
  try { localStorage.setItem('mnp-state', JSON.stringify(st)); } catch (e) {}
  const h = `r=${S.r}&u=${S.u}&b=${S.b}${S.m.length ? '&m=' + S.m.join(',') : ''}${S.pick ? '&p=' + S.pick : ''}`;
  history.replaceState(null, '', '#' + h);
  // The jump link scrolls by script; its href carries the settings too, so opening or copying it keeps the plan (#out would drop it).
  $('#jump').href = '#' + h;
}
const region = () => REGIONS.find(r => r[0] === S.r);

// ---- scoring ----
// Below this score a board is a poor match for the use: the planner says so instead of calling it the best fit.
const MIN_FIT = 2;
function judge(b, bt = S.b) {
  const fam = region()[5], why = [], out = [], tx = byFam(b.tx, fam);
  if (!b.bands.includes(fam)) out.push(['band', fam]);
  if (bt === 'ready' && b.kind !== 'ready') out.push(['build']);
  if (bt === 'kit' && b.kind === 'diy') out.push(['build']);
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
    case 'solar': add(b.lp ? 5 : -3, b.lp && 'lpSolar'); add(b.solar ? 3 : 0, b.solar && 'solar'); add(b.rugged ? 3 : 0, b.rugged && 'rugged'); add(b.ant !== 'int' ? 1 : 0, b.ant !== 'int' && 'ext'); if (b.kbd) s -= 3; if (!b.solar) s -= b.kind === 'diy' ? 1 : b.fixed ? 2 : b.kind === 'ready' ? 9 : 6; break; // a sealed handheld cannot take a panel
    case 'base': add(tx >= 27 ? 3 : 0, tx >= 27 && 'tx'); add(b.ant === 'sma' || b.ant === 'n' ? 2 : 0, (b.ant === 'sma' || b.ant === 'n') && 'sma'); add(b.wifi ? 2 : 0, b.wifi && 'wifi'); add(b.baseSt ? 3 : 0); if (b.kbd) s -= 2; if (!b.fixed && b.batt === 'in') s -= 2; break;
  }
  if (bt === 'kit') s += b.kind === 'dev' ? 4 : 0;
  if (bt === 'diy') { if (b.kind === 'diy') add(6, 'diy'); else if (b.kind === 'ready') s -= 3; }
  if (b.badFam?.[fam]) s -= 5;
  if (b.kind === 'ready' && bt === 'ready') why.push('ready');
  if (b.gone) s -= 4;
  return { b, s, why, out };
}
// Must-haves (and the use's own needs: a keyboard, GPS for a tracker) that no board meets together in any build type or band.
// null when some build type and band would fit; otherwise [the must-have in every clashing pair, the needs it clashes with], or [] when only all of them together clash.
function clash() {
  const fails = BOARDS.map(b => judge(b, 'diy').out.map(o => o[0]).filter(k => k !== 'band'));
  if (fails.some(f => !f.length)) return null;
  const keys = [...new Set(fails.flat())], pairs = [];
  for (const a of keys) for (const c of keys) if (a < c && fails.every(f => f.includes(a) || f.includes(c))) pairs.push([a, c]);
  const hub = pairs.length ? S.m.find(k => pairs.every(p => p.includes(k))) : null;
  return hub ? [hub, [...new Set(pairs.flat())].filter(k => k !== hub)] : [];
}
const WHY = {
  lp: { en: 'nRF52840 processor: the same battery lasts several times longer than on an ESP32 board', ru: 'Процессор nRF52840: тот же аккумулятор держит в разы дольше, чем на плате с ESP32', uk: 'Процесор nRF52840: той самий акумулятор тримає в рази довше, ніж на платі з ESP32' },
  lpSolar: { en: 'nRF52840 processor: low enough current for a small panel and battery', ru: 'Процессор nRF52840: ток достаточно мал для небольшой панели и аккумулятора', uk: 'Процесор nRF52840: струм досить малий для невеликої панелі й акумулятора' },
  battIn: { en: 'Battery built in', ru: 'Аккумулятор встроен', uk: 'Акумулятор вбудований' },
  small: { en: 'Small enough for a pocket', ru: 'Помещается в карман', uk: 'Вміщається в кишеню' },
  gpsIn: { en: 'GPS built in', ru: 'GPS встроен', uk: 'GPS вбудований' },
  kbd: { en: 'Keyboard and screen: write and read messages without a phone', ru: 'Клавиатура и экран: писать и читать сообщения без телефона', uk: 'Клавіатура й екран: писати й читати повідомлення без телефона' },
  wifi: { en: 'Wi-Fi: can join your network for MQTT and the web client (Bluetooth turns off while Wi-Fi is on)', ru: 'Wi-Fi: можно подключить к домашней сети для MQTT и веб-клиента (пока включён Wi-Fi, Bluetooth выключен)', uk: 'Wi-Fi: можна під’єднати до домашньої мережі для MQTT і вебклієнта (поки ввімкнено Wi-Fi, Bluetooth вимкнено)' },
  screen: { en: 'Has a screen for status at a glance', ru: 'Есть экран, статус видно сразу', uk: 'Є екран, статус видно одразу' },
  ext: { en: 'Antenna connector: you can fit a better or outdoor antenna', ru: 'Есть разъём антенны: можно поставить антенну получше или наружную', uk: 'Є роз’єм антени: можна поставити кращу антену або зовнішню' },
  solar: { en: 'Solar input on the board, no separate charger needed', ru: 'Солнечный вход прямо на плате, отдельный контроллер не нужен', uk: 'Сонячний вхід безпосередньо на платі, окремий контролер не потрібен' },
  rugged: { en: 'Comes in a weatherproof enclosure', ru: 'Поставляется в защищённом от погоды корпусе', uk: 'Постачається в захищеному від негоди корпусі' },
  tx: { en: 'High output power for long links', ru: 'Высокая мощность передатчика для дальних связей', uk: 'Висока потужність передавача для далеких зв’язків' },
  sma: { en: 'SMA antenna connector for an outdoor antenna', ru: 'Разъём SMA для наружной антенны', uk: 'Роз’єм SMA для зовнішньої антени' },
  ready: { en: 'Works out of the box: flash, set the region, done', ru: 'Работает из коробки: прошить, выставить регион, готово', uk: 'Працює з коробки: прошити, виставити регіон, готово' },
  diy: { en: 'Cheap and fully yours: choose the radio module and case', ru: 'Дёшево и полностью под себя: сами выбираете радиомодуль и корпус', uk: 'Дешево й повністю під себе: самі обираєте радіомодуль і корпус' },
};
