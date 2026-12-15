"use strict";
{
// ---- language ----
let lang = RH.lang;
const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (en, ru, uk) => ({ en, ru, uk });
const HF = (en, ru, uk) => ({ hf: { en, ru, uk } });

// ---- regions: firmware region table (src/mesh/RadioInterface.cpp, Dec 2026) ----
// [code, start MHz, end MHz, duty cycle %, max dBm, band family, where, default preset if not LongFast, firmware it needs]
const REGIONS = [
  ['EU_868', 869.4, 869.65, 10, 27, 'hf', { en: 'EU, UK and most of Europe; Ukraine\'s former UA_868 nodes', ru: 'ЕС, Великобритания и большая часть Европы; бывшие узлы UA_868 в Украине', uk: 'ЄС, Велика Британія та більша частина Європи; колишні вузли UA_868 в Україні' }],
  ['EU_433', 433.0, 434.0, 10, 10, 'lf', { en: 'Ukraine (the national network, 433.125 MHz) and Europe, 433 MHz', ru: 'Украина (общая сеть, 433,125 МГц) и Европа, 433 МГц', uk: 'Україна (загальна мережа, 433,125 МГц) і Європа, 433 МГц' }],
  ['EU_866', 865.6, 867.6, 2.5, 27, 'hf', { en: 'Europe 866 MHz, four 125 kHz channels (firmware 2.8+)', ru: 'Европа 866 МГц, четыре канала по 125 кГц (прошивка 2.8+)', uk: 'Європа 866 МГц, чотири канали по 125 кГц (прошивка 2.8+)' }, 'LiteFast', '2.8'],
  ['EU_N_868', 869.4, 869.65, 10, 27, 'hf', { en: 'Europe 868 MHz, narrow 62.5 kHz channels (firmware 2.8+)', ru: 'Европа 868 МГц, узкие каналы 62,5 кГц (прошивка 2.8+)', uk: 'Європа 868 МГц, вузькі канали 62,5 кГц (прошивка 2.8+)' }, 'NarrowSlow', '2.8'],
  ['RU', 868.7, 869.2, 100, 20, 'hf', { en: 'Russia', ru: 'Россия', uk: 'Росія' }],
  ['UA_433', 433.0, 434.7, 10, 10, 'lf', { en: 'Ukraine, 433 MHz band plan (the national network’s QR code sets it; slot 1 is 433.125 MHz, as in EU_433)', ru: 'Украина, частотный план 433 МГц (его ставит QR-код общей сети; слот 1 — 433,125 МГц, как в EU_433)', uk: 'Україна, частотний план 433 МГц (його ставить QR-код загальної мережі; слот 1 — 433,125 МГц, як в EU_433)' }],
  ['KZ_863', 863.0, 868.0, 100, 30, 'hf', { en: 'Kazakhstan, 863 MHz', ru: 'Казахстан, 863 МГц', uk: 'Казахстан, 863 МГц' }],
  ['KZ_433', 433.075, 434.775, 100, 10, 'lf', { en: 'Kazakhstan, 433 MHz', ru: 'Казахстан, 433 МГц', uk: 'Казахстан, 433 МГц' }],
  ['US', 902.0, 928.0, 100, 30, 'hf', { en: 'USA, Canada, Mexico', ru: 'США, Канада, Мексика', uk: 'США, Канада, Мексика' }],
  ['BR_902', 902.0, 907.5, 100, 30, 'hf', { en: 'Brazil', ru: 'Бразилия', uk: 'Бразилія' }],
  ['ANZ', 915.0, 928.0, 100, 30, 'hf', { en: 'Australia, New Zealand', ru: 'Австралия, Новая Зеландия', uk: 'Австралія, Нова Зеландія' }],
  ['ANZ_433', 433.05, 434.79, 100, 14, 'lf', { en: 'Australia, New Zealand, 433 MHz', ru: 'Австралия, Новая Зеландия, 433 МГц', uk: 'Австралія, Нова Зеландія, 433 МГц' }],
  ['NZ_865', 864.0, 868.0, 100, 36, 'hf', { en: 'New Zealand, 865 MHz', ru: 'Новая Зеландия, 865 МГц', uk: 'Нова Зеландія, 865 МГц' }],
  ['IN', 865.0, 867.0, 100, 30, 'hf', { en: 'India', ru: 'Индия', uk: 'Індія' }],
  ['NP_865', 865.0, 868.0, 100, 30, 'hf', { en: 'Nepal', ru: 'Непал', uk: 'Непал' }],
  ['JP', 920.5, 923.5, 100, 13, 'hf', { en: 'Japan', ru: 'Япония', uk: 'Японія' }],
  ['KR', 920.0, 923.0, 100, 23, 'hf', { en: 'South Korea', ru: 'Южная Корея', uk: 'Південна Корея' }],
  ['TW', 920.0, 925.0, 100, 27, 'hf', { en: 'Taiwan', ru: 'Тайвань', uk: 'Тайвань' }],
  ['TH', 920.0, 925.0, 10, 27, 'hf', { en: 'Thailand', ru: 'Таиланд', uk: 'Таїланд' }],
  ['SG_923', 917.0, 925.0, 100, 20, 'hf', { en: 'Singapore', ru: 'Сингапур', uk: 'Сінгапур' }],
  ['MY_919', 919.0, 924.0, 100, 27, 'hf', { en: 'Malaysia, 919 MHz', ru: 'Малайзия, 919 МГц', uk: 'Малайзія, 919 МГц' }],
  ['MY_433', 433.0, 435.0, 100, 20, 'lf', { en: 'Malaysia, 433 MHz', ru: 'Малайзия, 433 МГц', uk: 'Малайзія, 433 МГц' }],
  ['PH_915', 915.0, 918.0, 100, 24, 'hf', { en: 'Philippines, 915 MHz', ru: 'Филиппины, 915 МГц', uk: 'Філіппіни, 915 МГц' }],
  ['PH_868', 868.0, 869.4, 100, 14, 'hf', { en: 'Philippines, 868 MHz', ru: 'Филиппины, 868 МГц', uk: 'Філіппіни, 868 МГц' }],
  ['PH_433', 433.0, 434.7, 100, 10, 'lf', { en: 'Philippines, 433 MHz', ru: 'Филиппины, 433 МГц', uk: 'Філіппіни, 433 МГц' }],
  ['CN', 470.0, 510.0, 100, 19, 'cn', { en: 'China', ru: 'Китай', uk: 'Китай' }],
  ['LORA_24', 2400.0, 2483.5, 100, 10, 'g24', { en: '2.4 GHz, worldwide, short range', ru: '2,4 ГГц, везде, малая дальность', uk: '2,4 ГГц, усюди, мала дальність' }],
];
const FAM = {
  lf: { en: '433 MHz', ru: '433 МГц', uk: '433 МГц' },
  cn: { en: '470–510 MHz', ru: '470–510 МГц', uk: '470–510 МГц' },
  hf: { en: '863–928 MHz (868/915)', ru: '863–928 МГц (868/915)', uk: '863–928 МГц (868/915)' },
  g24: { en: '2.4 GHz', ru: '2,4 ГГц', uk: '2,4 ГГц' },
};
// A board value that differs by band family ({ lf, cn, hf, g24 }), taken for one family; any other value is returned as it is
const byFam = (v, fam) => v && typeof v === 'object' && ['lf', 'cn', 'hf', 'g24'].some(k => k in v) ? v[fam] ?? v.hf : v;
const famShort = f => T({ lf: '433', cn: '470', hf: '868/915', g24: L('2.4 GHz', '2,4 ГГц', '2,4 ГГц') }[f]);

// ---- boards ----
// chip, mcu: firmware variants/ (Dec 2026). flash: the web flasher's device list (api.meshtastic.org/resource/deviceHardware).
// m22: a DIY build that takes the 3.3 V E22-…M22S for a carried node and the 1 W E22-…M30S for a fixed one; the wiring link opens the one for the use.
// paNoComp: the variant defines no TX_GAIN_LORA, so the firmware sends the TX power setting into the amplifier as it is and the region cap does not hold at the antenna.
// pa: that amplifier's gain (dB) and the radio's ceiling (SX126X_MAX_POWER); level: the gain is at the default PA level. The note is built per region (paNote).
// chip (a string or L()) and tx may differ by band family: { lf, cn, hf } (byFam).
// Bands, power, connectors: makers' pages and Meshtastic docs. flags: PlatformIO build flags per band family, with why. boot: how to reach the bootloader where it is not a double-press of reset (nRF52840) or automatic (ESP32).
const BOARDS = [
  { id: 't1000e', name: 'Seeed SenseCAP T1000-E', kind: 'ready', flash: 'Seeed Card Tracker T1000-E', mcu: 'nRF52840', lp: true, chip: 'LR1110',
    boot: L('It has no reset button: with the cable connected, press and hold its button to switch it on and keep holding for 3 s; it then appears as a USB drive, and you copy the .uf2 file the flasher gives you onto it. This needs the Meshtastic nRF52 bootloader 2.5 or later; on the bootloader Seeed ships, run meshtastic --enter-dfu over USB instead, or update the bootloader first.', 'Кнопки reset у него нет: с подключённым кабелем нажмите и держите его кнопку, чтобы включить, и не отпускайте 3 с; трекер появится как USB-диск, скопируйте на него .uf2-файл из флешера. Нужен загрузчик Meshtastic nRF52 версии 2.5 или новее; на загрузчике от Seeed вместо этого выполните meshtastic --enter-dfu по USB или сначала обновите загрузчик.', 'Кнопки reset у нього немає: з під’єднаним кабелем натисніть і тримайте його кнопку, щоб увімкнути, і не відпускайте 3 с; трекер з’явиться як USB-диск, скопіюйте на нього .uf2-файл із флешера. Потрібен завантажувач Meshtastic nRF52 версії 2.5 або новіший; на завантажувачі від Seeed замість цього виконайте meshtastic --enter-dfu через USB або спершу оновіть завантажувач.'),
    bands: ['hf'], ver: HF('the only version, 863–928 MHz', 'единственная версия, 863–928 МГц', 'єдина версія, 863–928 МГц'),
    gps: 'in', screen: 'no', kbd: false, batt: 'in', battNote: L('700 mAh built in', '700 мА·ч встроен', '700 мА·год вбудований'), mah: 700, solar: false, wifi: false, ant: 'int', tx: 0,
    rugged: true, small: true, pop: 1, cable: L('Its magnetic USB cable, included. The tracker has no USB socket, so keep the cable.', 'Его магнитный USB-кабель, идёт в комплекте. Разъёма USB у трекера нет, кабель берегите.', 'Його магнітний USB-кабель, входить у комплект. Роз’єму USB у трекера немає, кабель бережіть.'),
    note: L('Card-sized tracker with GPS, IP65, no screen. Pairs with the phone app.', 'Трекер размером с карту: GPS, IP65, без экрана. Работает в паре с телефоном.', 'Трекер розміром з картку: GPS, IP65, без екрана. Працює в парі з телефоном.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('Its LR1110 radio cannot hear old SX127x nodes.', 'Радио LR1110 не слышит старые узлы на SX127x.', 'Радіо LR1110 не чує старих вузлів на SX127x.'), L('Charges only with its magnetic cable; the maker advises against fast chargers.', 'Заряжается только магнитным кабелем; производитель не советует быстрые зарядки.', 'Заряджається лише магнітним кабелем; виробник не радить швидкі зарядні пристрої.')] },
  { id: 'techo', name: 'LILYGO T-Echo', kind: 'ready', flash: 'LILYGO T-Echo', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['lf', 'hf'], ver: { lf: L('433 MHz', '433 МГц', '433 МГц'), hf: L('868 MHz or 915 MHz, matching your region', '868 или 915 МГц, под ваш регион', '868 або 915 МГц, залежно від регіону') },
    gps: 'in', screen: 'eink', kbd: false, batt: 'in', battNote: L('850 mAh built in', '850 мА·ч встроен', '850 мА·год вбудований'), mah: 850, solar: false, wifi: false, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 22,
    small: true, pop: 1,
    note: L('Pocket node with an e-ink screen and GPS, long battery life.', 'Карманный узел с e-ink экраном и GPS, долго держит заряд.', 'Кишеньковий вузол з e-ink екраном і GPS, довго тримає заряд.'),
    cav: [L('Buyers call the stock antenna weak.', 'Покупатели жалуются на слабую штатную антенну.', 'Покупці скаржаться на слабку штатну антену.'), L('A USB-C to USB-C cable may not power it; use USB-A to USB-C.', 'Кабель USB-C — USB-C может не подать питание; используйте USB-A — USB-C.', 'Від кабелю USB-C — USB-C може не заряджатися; використовуйте USB-A — USB-C.'), L('The T-Echo Plus (2400 mAh, buzzer and vibration) has its own build: flash "LILYGO T-Echo Plus".', 'У T-Echo Plus (2400 мА·ч, зуммер и вибромотор) своя сборка: прошивайте «LILYGO T-Echo Plus».', 'T-Echo Plus (2400 мА·год, зумер і вібромотор) має власну збірку: прошивайте «LILYGO T-Echo Plus».')] },
  { id: 'pocketv3', name: 'RAK WisMesh Pocket V3', kind: 'ready', flash: 'RAK WisMesh Pocket V3', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('the only version, 860–930 MHz', 'единственная версия, 860–930 МГц', 'єдина версія, 860–930 МГц'),
    gps: 'in', screen: 'oled', kbd: false, batt: 'in', battNote: L('3200 mAh built in', '3200 мА·ч встроен', '3200 мА·год вбудований'), mah: 3200, solar: false, wifi: false, ant: 'sma', conn: L('SMA', 'SMA', 'SMA'), tx: 0,
    rugged: true, small: true, pop: 1, incl: L('Antenna included.', 'Антенна в комплекте.', 'Антена в комплекті.'),
    note: L('Rugged handheld: GPS, OLED, IP67, big battery, SMA antenna.', 'Защищённый носимый узел: GPS, OLED, IP67, большой аккумулятор, антенна на SMA.', 'Захищений портативний вузол: GPS, OLED, IP67, великий акумулятор, антена на SMA.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('The older V2 has no IP rating; make sure the listing says V3.', 'Старая V2 без защиты IP; проверьте, что в объявлении именно V3.', 'Стара V2 без захисту IP; перевірте, що в оголошенні саме V3.')] },
  { id: 'meshpocket', name: 'Heltec MeshPocket', kind: 'ready', flash: 'Heltec MeshPocket', flashNote: L('listed twice, one per battery: 5000 or 10000 mAh', 'в списке дважды, по одному на аккумулятор: 5000 или 10000 мА·ч', 'у списку двічі, по одному на акумулятор: 5000 або 10000 мА·год'), mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('863–870 MHz or 902–928 MHz, matching your region', '863–870 или 902–928 МГц, под ваш регион', '863–870 або 902–928 МГц, залежно від регіону'),
    gps: 'no', screen: 'eink', kbd: false, batt: 'in', battNote: L('5000 or 10000 mAh, also a power bank', '5000 или 10000 мА·ч, работает и как пауэрбанк', '5000 або 10000 мА·год, працює і як павербанк'), solar: false, wifi: false, ant: 'int', tx: 21,
    small: true, pop: 0, cable: L('The magnetic pogo cable for flashing; the USB-C port only charges.', 'Магнитный кабель для прошивки; USB-C только заряжает.', 'Магнітний кабель для прошивки; USB-C лише заряджає.'),
    note: L('A power bank with a Meshtastic node and e-ink screen inside.', 'Пауэрбанк со встроенным узлом Meshtastic и e-ink экраном.', 'Павербанк із вбудованим вузлом Meshtastic і e-ink екраном.'),
    cav: [L('No 433 MHz version and no GPS.', 'Нет версии на 433 МГц и нет GPS.', 'Немає версії на 433 МГц і немає GPS.'), L('The USB-C port carries no data: flash through the magnetic pogo cable, with the firmware for your battery size.', 'USB-C не передаёт данные: прошивайте через магнитный кабель, выбрав прошивку под ёмкость вашего аккумулятора.', 'USB-C не передає дані: прошивка через магнітний кабель, причому під ємність вашої батареї.'), L('Wireless charging noticeably worsens the radio, says Heltec.', 'По словам Heltec, беспроводная зарядка заметно ухудшает работу радио.', 'За словами Heltec, бездротове заряджання помітно погіршує роботу радіо.'), L('The MeshPocket V2 (colour screen, GPS, USB-C data) is a different device: flash the "Heltec MeshPocket V2" build.', 'MeshPocket V2 (цветной экран, GPS, данные по USB-C) — другое устройство: прошивайте сборку «Heltec MeshPocket V2».', 'MeshPocket V2 (кольоровий екран, GPS, дані через USB-C) — інший пристрій: прошивайте збірку «Heltec MeshPocket V2».')] },
  { id: 'tdeckplus', name: 'LILYGO T-Deck Plus', kind: 'ready', flash: 'LILYGO T-Deck', mcu: 'ESP32-S3', lp: false, chip: 'SX1262',
    boot: L('It must be in firmware download mode: use the flasher\'s 1200bps reset. If that fails, switch it off, hold the trackball, switch it on and let go after 2–3 s; a black screen with the backlight off means it is in download mode.', 'Он должен быть в режиме загрузки прошивки: нажмите во флешере 1200bps reset. Если не помогло, выключите его, зажмите трекбол, включите и отпустите через 2–3 с; чёрный экран без подсветки значит, что он в режиме загрузки.', 'Він має бути в режимі завантаження прошивки: натисніть у флешері 1200bps reset. Якщо не допомогло, вимкніть його, затисніть трекбол, увімкніть і відпустіть через 2–3 с; чорний екран без підсвічування означає, що він у режимі завантаження.'),
    bands: ['lf', 'hf'], ver: { lf: L('433 MHz (external antenna version)', '433 МГц (версия с внешней антенной)', '433 МГц (версія із зовнішньою антеною)'), hf: L('868 MHz or 915 MHz, matching your region', '868 или 915 МГц, под ваш регион', '868 або 915 МГц, залежно від регіону') },
    gps: 'in', screen: 'tft', kbd: true, batt: 'in', battNote: L('2000 mAh built in', '2000 мА·ч встроен', '2000 мА·год вбудований'), mah: 2000, solar: false, wifi: true, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 22,
    pop: 1,
    note: L('Keyboard, trackball, 2.8″ touch screen and GPS: a full messenger without a phone.', 'Клавиатура, трекбол, сенсорный экран 2,8″ и GPS: полноценный мессенджер без телефона.', 'Клавіатура, трекбол, сенсорний екран 2,8″ і GPS: повноцінний месенджер без телефона.'),
    cav: [L('The plain T-Deck (not Plus) has no GPS and no battery.', 'Обычный T-Deck (не Plus) без GPS и без аккумулятора.', 'Звичайний T-Deck (не Plus) без GPS і без акумулятора.'), L('ESP32 with a colour screen: expect about a day per charge, not a week.', 'ESP32 с цветным экраном: рассчитывайте примерно на день работы, а не на неделю.', 'ESP32 з кольоровим екраном: розраховуйте приблизно на день роботи, а не на тиждень.')] },
  { id: 'tpager', name: 'LILYGO T-LoRa Pager', kind: 'ready', flash: 'LILYGO T-LoRa Pager', mcu: 'ESP32-S3', lp: false, chip: 'SX1262 / LR1121',
    bands: ['lf', 'hf', 'g24'], ver: { lf: L('433 MHz', '433 МГц', '433 МГц'), hf: L('868 MHz or 915 MHz, matching your region', '868 или 915 МГц, под ваш регион', '868 або 915 МГц, залежно від регіону'), g24: L('LR1121 version (sub-GHz + 2.4 GHz)', 'версия LR1121 (sub-GHz + 2,4 ГГц)', 'версія LR1121 (sub-GHz + 2,4 ГГц)') },
    gps: 'in', screen: 'tft', kbd: true, batt: 'in', battNote: L('1500 mAh built in', '1500 мА·ч встроен', '1500 мА·год вбудований'), mah: 1500, solar: false, wifi: true, ant: 'ext', tx: 0,
    pop: 0,
    note: L('Pager with a QWERTY keyboard, wide screen and GPS.', 'Пейджер с клавиатурой QWERTY, широким экраном и GPS.', 'Пейджер із клавіатурою QWERTY, широким екраном і GPS.'),
    cav: [L('Users report battery life from a few hours to about a day.', 'Пользователи пишут о работе от нескольких часов до суток.', 'Користувачі пишуть про роботу від кількох годин до доби.')] },
  { id: 'rak2560', name: 'RAK WisMesh Repeater', kind: 'ready', flash: 'RAK WisMesh Repeater', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('8XX version (EU868, RU864, IN865) or 9XX version (US915, AU915, KR920, AS923)', 'версия 8XX (EU868, RU864, IN865) или 9XX (US915, AU915, KR920, AS923)', 'версія 8XX (EU868, RU864, IN865) або 9XX (US915, AU915, KR920, AS923)'),
    gps: 'no', screen: 'no', kbd: false, batt: 'kit', battNote: L('Optional solar battery kit, or 5–16 V DC', 'Солнечный аккумулятор отдельно, или 5–16 В DC', 'Сонячний акумулятор окремо, або 5–16 В DC'), solar: true, wifi: false, ant: 'int', tx: 0,
    rugged: true, fixed: true, pop: 1,
    battKit: L('RAK9154 Solar Battery Lite (5.2 Ah, 10.8 V Li-ion), or your own regulated 5–16 V DC', 'RAK9154 Solar Battery Lite (5,2 А·ч, 10,8 В Li-ion) или своё стабилизированное питание 5–16 В DC', 'RAK9154 Solar Battery Lite (5,2 А·год, 10,8 В Li-ion) або власне стабілізоване живлення 5–16 В DC'),
    solarIn: L('RAK sells it with a 10 W panel into the RAK9154 (18 V panel input).', 'RAK продаёт его с панелью 10 Вт для RAK9154 (вход панели 18 В).', 'RAK продає його з панеллю 10 Вт для RAK9154 (вхід панелі 18 В).'),
    note: L('Ready solar repeater in an IP67 box. Bolt it to a mast, add the battery kit and panel.', 'Готовый солнечный ретранслятор в корпусе IP67. Крепится на мачту, нужен аккумуляторный блок и панель.', 'Готовий сонячний ретранслятор у корпусі IP67. Кріпиться на щоглу, потрібні акумуляторний блок і панель.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('Flash the "RAK WisMesh Repeater" build, not the RAK4631 one.', 'Прошивайте сборку «RAK WisMesh Repeater», а не RAK4631.', 'Прошивайте збірку «RAK WisMesh Repeater», а не RAK4631.'), L('Antenna is internal: height of the mount is everything.', 'Антенна внутренняя: всё решает высота установки.', 'Антена внутрішня: усе вирішує висота встановлення.')] },
  { id: 'solarnode', name: 'Seeed SenseCAP Solar Node', kind: 'ready', flash: 'Seeed SenseCAP Solar Node', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('the only version, 862–930 MHz; P1-Pro adds GPS and cells', 'единственная версия, 862–930 МГц; P1-Pro с GPS и аккумуляторами', 'єдина версія, 862–930 МГц; P1-Pro з GPS і акумуляторами'),
    gps: 'opt', gpsNote: L('P1-Pro', 'в P1-Pro', 'у P1-Pro'), gpsAdd: L('Buy the P1-Pro version: it has the L76K GPS fitted.', 'Берите версию P1-Pro: в ней уже стоит GPS L76K.', 'Беріть версію P1-Pro: у ній уже стоїть GPS L76K.'), screen: 'no', kbd: false, batt: '18650', battNote: L('4 × 18650 holder; cells only in P1-Pro', 'держатель 4 × 18650; аккумуляторы только в P1-Pro', 'тримач 4 × 18650; елементи лише в P1-Pro'), solar: true, wifi: false, ant: 'sma', conn: L('RP-SMA', 'RP-SMA', 'RP-SMA'), tx: 22,
    rugged: true, fixed: true, pop: 1, panelIn: true,
    cellsText: L('4 × 18650 Li-ion for the holder (included with P1-Pro: 4 × 3350 mAh).', '4 × 18650 Li-ion в держатель (в P1-Pro уже есть: 4 × 3350 мА·ч).', '4 × 18650 Li-ion у тримач (у P1-Pro вже є: 4 × 3350 мА·год).'),
    solarIn: L('Built in: 5 W, 5 V input.', 'Встроена: 5 Вт, вход 5 В.', 'Вбудована: 5 Вт, вхід 5 В.'),
    note: L('Solar node with a 5 W panel and four 18650 cells in a weatherproof case.', 'Солнечный узел: панель 5 Вт и четыре 18650 в защищённом корпусе.', 'Сонячний вузол: панель 5 Вт і чотири 18650 у захищеному корпусі.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('The antenna socket is RP-SMA, not SMA: buy matching antennas and adapters.', 'Антенный разъём RP-SMA, а не SMA: антенны и переходники берите под него.', 'Антенний роз’єм RP-SMA, а не SMA: антени й перехідники беріть під нього.'), L('P1 ships without cells.', 'P1 продаётся без аккумуляторов.', 'P1 продається без акумуляторів.')] },
  { id: 'stationg2', name: 'Station G2', kind: 'ready', flash: 'Station G2', mcu: 'ESP32-S3', lp: false, chip: L('SX1262 + 35 dBm PA', 'SX1262 + усилитель 35 дБм', 'SX1262 + підсилювач 35 дБм'),
    bands: ['hf'], ver: HF('the only version, US915 / EU868', 'единственная версия, US915 / EU868', 'єдина версія, US915 / EU868'),
    gps: 'opt', gpsAdd: L('A Grove GPS module for its GPS socket.', 'GPS-модуль Grove в его разъём GPS.', 'GPS-модуль Grove у його роз’єм GPS.'), screen: 'oled', kbd: false, batt: 'no', battNote: L('USB-C PD 15 V or 9–19 V DC', 'USB-C PD 15 В или 9–19 В DC', 'USB-C PD 15 В або 9–19 В DC'), solar: false, wifi: true, ant: 'sma', conn: L('SMA', 'SMA', 'SMA'), tx: 35,
    baseSt: true, fixed: true, gone: true, pop: -1, paNoComp: true, pa: { gain: 16, max: 19 },
    psu: L('USB-C PD charger that offers 15 V, or 9–19 V DC. On plain 5 V USB the power amplifier stays off.', 'Зарядка USB-C PD с режимом 15 В или 9–19 В DC. От обычных 5 В USB усилитель мощности не включится.', 'Зарядний пристрій USB-C PD з режимом 15 В або 9–19 В DC. Від звичайних 5 В USB підсилювач потужності не ввімкнеться.'),
    note: L('Base station with a 35 dBm amplifier and receive LNA.', 'Базовая станция с усилителем 35 дБм и малошумящим усилителем на приём.', 'Базова станція з підсилювачем 35 дБм і малошумним підсилювачем на прийом.'),
    cav: [L('Discontinued; the Station G3 replaces it. Look for a used G2 or the G3.', 'Снята с производства, ей на смену пришла Station G3. Ищите б/у G2 или G3.', 'Знята з виробництва, їй на зміну прийшла Station G3. Шукайте вживану G2 або G3.'), L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.')] },
  { id: 'stationg3', name: 'Station G3', kind: 'ready', flash: 'Station G3', mcu: 'ESP32-S3', lp: false, chip: L('SX1262 + PA and LNA', 'SX1262 + PA и LNA', 'SX1262 + PA і LNA'),
    bands: ['hf'], ver: HF('the only version, 850–930 MHz', 'единственная версия, 850–930 МГц', 'єдина версія, 850–930 МГц'),
    gps: 'opt', gpsAdd: L('A Grove GPS module for its GPS socket.', 'GPS-модуль Grove в его разъём GPS.', 'GPS-модуль Grove у його роз’єм GPS.'), screen: 'oled', kbd: false, batt: 'no', battNote: L('USB-C PD 15 V or 9–19 V DC, 25 W or more', 'USB-C PD 15 В или 9–19 В DC, от 25 Вт', 'USB-C PD 15 В або 9–19 В DC, від 25 Вт'), solar: false, wifi: true, ant: 'sma', conn: L('SMA', 'SMA', 'SMA'), tx: 31, txText: L('about 31 dBm at the default PA level, more with the PA jumpers', 'около 31 дБм на уровне PA по умолчанию, больше — перемычками PA', 'близько 31 дБм на рівні PA за замовчуванням, більше — перемичками PA'),
    baseSt: true, fixed: true, pop: 0, paNoComp: true, pa: { gain: 12, max: 19, level: true },
    psu: L('25 W or more: a USB-C PD charger that offers 15 V, or 9–19 V DC into the DC5521 jack. Never above 19 V.', 'От 25 Вт: зарядка USB-C PD с режимом 15 В или 9–19 В DC в разъём DC5521. Не выше 19 В.', 'Від 25 Вт: зарядний пристрій USB-C PD з режимом 15 В або 9–19 В DC у роз’єм DC5521. Не вище 19 В.'),
    cable: L('A USB-C data cable into the processor board\'s USB-C, for flashing; that port carries data only, power goes into the main board.', 'Кабель USB-C с передачей данных в разъём USB-C платы процессора, для прошивки; этот разъём только для данных, питание подаётся на основную плату.', 'Кабель USB-C з передаванням даних у роз’єм USB-C плати процесора, для прошивки; цей роз’єм лише для даних, живлення подається на основну плату.'),
    note: L('Base station with a power amplifier and a receive LNA with gain control; the successor to the Station G2.', 'Базовая станция с усилителем мощности и малошумящим усилителем на приём с регулировкой усиления; преемница Station G2.', 'Базова станція з підсилювачем потужності та малошумним підсилювачем на прийом із регулюванням підсилення; наступниця Station G2.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.')] },
  { id: 'heltecv3', name: 'Heltec V3', kind: 'dev', flash: 'Heltec V3', mcu: 'ESP32-S3', lp: false, chip: 'SX1262',
    bands: ['lf', 'cn', 'hf'], ver: { lf: L('433 MHz', '433 МГц', '433 МГц'), cn: L('470–510 MHz', '470–510 МГц', '470–510 МГц'), hf: L('863–870 MHz or 902–928 MHz, matching your region', '863–870 или 902–928 МГц, под ваш регион', '863–870 або 902–928 МГц, залежно від регіону') },
    gps: 'no', screen: 'oled', kbd: false, batt: 'jst', battNote: L('LiPo plug SH 1.25 mm, charger on board', 'разъём LiPo SH 1,25 мм, зарядка на плате', 'роз’єм LiPo SH 1,25 мм, заряджання на платі'), plug: L('Plug: 2-pin SH 1.25 mm.', 'Разъём: 2-контактный SH 1,25 мм.', 'Роз’єм: 2-контактний SH 1,25 мм.'), solar: false, wifi: true, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 21,
    pop: 1, incl: L('Antenna included.', 'Антенна в комплекте.', 'Антена в комплекті.'),
    note: L('The cheap classic: OLED, Wi-Fi and Bluetooth, no GPS.', 'Дешёвая классика: OLED, Wi-Fi и Bluetooth, без GPS.', 'Дешева класика: OLED, Wi-Fi і Bluetooth, без GPS.'),
    cav: [L('Needs a steady 5 V supply of at least 600 mA, or it may reboot on transmit.', 'Нужно стабильное питание 5 В от 600 мА, иначе может перезагружаться при передаче.', 'Потрібне стабільне живлення 5 В від 600 мА, інакше може перезавантажуватися під час передавання.'), L('May not charge from a USB-C to USB-C cable.', 'Может не заряжаться от кабеля USB-C — USB-C.', 'Може не заряджатися від кабелю USB-C — USB-C.')] },
  { id: 'heltecv4', name: 'Heltec V4', kind: 'dev', flash: ['Heltec V4', 'Heltec V4 R8'], flashNote: L('the first for the R2 chip, the second for the R8 chip', 'первое для чипа R2, второе для чипа R8', 'перше для чипа R2, друге для чипа R8'), mcu: 'ESP32-S3', lp: false, chip: { lf: 'SX1262', cn: 'SX1262', hf: 'SX1262 + PA' },
    bands: ['lf', 'cn', 'hf'], ver: { lf: L('433–510 MHz low-power version (R2 only)', 'маломощная версия 433–510 МГц (только R2)', 'малопотужна версія 433–510 МГц (лише R2)'), cn: L('433–510 MHz low-power version (R2 only)', 'маломощная версия 433–510 МГц (только R2)', 'малопотужна версія 433–510 МГц (лише R2)'), hf: L('863–928 MHz high-power version, up to 28 dBm', 'мощная версия 863–928 МГц, до 28 дБм', 'потужна версія 863–928 МГц, до 28 дБм') },
    gps: 'opt', gpsAdd: L('Heltec L76K GPS module for the board\'s 8-pin SH 1.25 GPS socket.', 'GPS-модуль Heltec L76K в 8-контактный разъём SH 1,25 на плате.', 'GPS-модуль Heltec L76K у 8-контактний роз’єм SH 1,25 на платі.'), screen: 'oled', kbd: false, batt: 'jst', battNote: L('LiPo plug SH 1.25 mm, solar input', 'разъём LiPo SH 1,25 мм, солнечный вход', 'роз’єм LiPo SH 1,25 мм, сонячний вхід'), plug: L('Plug: 2-pin SH 1.25 mm.', 'Разъём: 2-контактный SH 1,25 мм.', 'Роз’єм: 2-контактний SH 1,25 мм.'), solar: true, solarIn: L('Into the board\'s 2-pin SH 1.25 solar socket. Heltec does not state the input voltage; ask the seller before connecting a panel.', 'В 2-контактный солнечный разъём SH 1,25 на плате. Heltec не указывает входное напряжение; уточните у продавца до подключения панели.', 'У 2-контактний сонячний роз’єм SH 1,25 на платі. Heltec не вказує вхідну напругу; уточніть у продавця до підключення панелі.'), wifi: true, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: { lf: 22, cn: 22, hf: 28 },
    pop: 1, incl: L('Antenna included.', 'Антенна в комплекте.', 'Антена в комплекті.'),
    note: L('Successor to the V3 with up to 28 dBm, a GPS socket and solar input.', 'Наследница V3: до 28 дБм, разъём под GPS и солнечный вход.', 'Наступниця V3: до 28 дБм, роз’єм для GPS і сонячний вхід.'),
    cav: [L('R2 and R8 boards need different firmware builds; check the chip marking.', 'Платам R2 и R8 нужны разные прошивки; проверьте маркировку чипа.', 'Платам R2 і R8 потрібні різні прошивки; перевірте маркування чипа.'), L('The 433–510 MHz version is the low-power one (about 22 dBm, no amplifier), and Heltec\'s own store lists only the 863–928 MHz versions: for 433 MHz check that your seller has it.', 'Версия на 433–510 МГц — маломощная (около 22 дБм, без усилителя), а в магазине Heltec есть только версии на 863–928 МГц: для 433 МГц уточните, есть ли она у продавца.', 'Версія на 433–510 МГц — малопотужна (близько 22 дБм, без підсилювача), а в магазині Heltec є лише версії на 863–928 МГц: для 433 МГц перевірте, чи є вона в продавця.')] },
  { id: 'tracker', name: 'Heltec Wireless Tracker V1.1', kind: 'dev', flash: 'Heltec Wireless Tracker V1.1', mcu: 'ESP32-S3', lp: false, chip: 'SX1262',
    bands: ['cn', 'hf'], ver: { cn: L('470–510 MHz', '470–510 МГц', '470–510 МГц'), hf: L('863–870 MHz or 902–928 MHz, matching your region', '863–870 или 902–928 МГц, под ваш регион', '863–870 або 902–928 МГц, залежно від регіону') },
    gps: 'in', screen: 'tft', kbd: false, batt: 'jst', battNote: L('LiPo plug SH 1.25 mm', 'разъём LiPo SH 1,25 мм', 'роз’єм LiPo SH 1,25 мм'), plug: L('Plug: 2-pin SH 1.25 mm.', 'Разъём: 2-контактный SH 1,25 мм.', 'Роз’єм: 2-контактний SH 1,25 мм.'), solar: false, wifi: true, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 21,
    pop: -1, gone: true, incl: L('LoRa antenna included.', 'LoRa-антенна в комплекте.', 'LoRa-антена в комплекті.'),
    note: L('Board with GPS and a small colour screen.', 'Плата с GPS и маленьким цветным экраном.', 'Плата з GPS і маленьким кольоровим екраном.'),
    cav: [L('Phased out: Heltec now sells the Tracker V2, which has its own firmware build.', 'Снята с производства: Heltec продаёт Tracker V2, у неё своя сборка прошивки.', 'Знята з виробництва: Heltec продає Tracker V2, у неї своя збірка прошивки.'), L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.')] },
  { id: 'trackerv2', name: 'Heltec Wireless Tracker V2', kind: 'dev', flash: 'Heltec Wireless Tracker V2', mcu: 'ESP32-S3', lp: false, chip: 'SX1262 + PA',
    bands: ['hf'], ver: HF('863–870 MHz or 902–928 MHz, matching your region', '863–870 или 902–928 МГц, под ваш регион', '863–870 або 902–928 МГц, залежно від регіону'),
    gps: 'in', screen: 'tft', kbd: false, batt: 'jst', battNote: L('LiPo plug SH 1.25 mm', 'разъём LiPo SH 1,25 мм', 'роз’єм LiPo SH 1,25 мм'), plug: L('Plug: 2-pin SH 1.25 mm; the mating plug is in the box.', 'Разъём: 2-контактный SH 1,25 мм; ответная часть в комплекте.', 'Роз’єм: 2-контактний SH 1,25 мм; відповідна частина в комплекті.'), solar: false, wifi: true, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 28,
    pop: 1, incl: L('Spring LoRa antenna included.', 'Пружинная LoRa-антенна в комплекте.', 'Пружинна LoRa-антена в комплекті.'),
    note: L('Board with GPS, a small colour screen and up to 28 dBm; the successor to the Tracker V1.1.', 'Плата с GPS, маленьким цветным экраном и мощностью до 28 дБм; преемница Tracker V1.1.', 'Плата з GPS, маленьким кольоровим екраном і потужністю до 28 дБм; наступниця Tracker V1.1.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('Flash the "Heltec Wireless Tracker V2" build: the V1.1 firmware is not for this board.', 'Прошивайте сборку «Heltec Wireless Tracker V2»: прошивка V1.1 для этой платы не годится.', 'Прошивайте збірку «Heltec Wireless Tracker V2»: прошивка V1.1 для цієї плати не годиться.')] },
  { id: 't114', name: 'Heltec Mesh Node T114', kind: 'dev', flash: 'Heltec Mesh Node T114', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['lf', 'cn', 'hf'], ver: { lf: L('433 MHz', '433 МГц', '433 МГц'), cn: L('470–510 MHz', '470–510 МГц', '470–510 МГц'), hf: L('863–870 MHz or 902–928 MHz, matching your region', '863–870 или 902–928 МГц, под ваш регион', '863–870 або 902–928 МГц, залежно від регіону') },
    gps: 'opt', gpsAdd: L('Heltec L76K GPS module for the 8-pin 1.25 mm socket.', 'GPS-модуль Heltec L76K в 8-контактный разъём 1,25 мм.', 'GPS-модуль Heltec L76K у 8-контактний роз’єм 1,25 мм.'), screen: 'tft', kbd: false, batt: 'jst', battNote: L('LiPo plug SH 1.25 mm, solar input 5 V', 'разъём LiPo SH 1,25 мм, солнечный вход 5 В', 'роз’єм LiPo SH 1,25 мм, сонячний вхід 5 В'), plug: L('Plug: 2-pin SH 1.25 mm.', 'Разъём: 2-контактный SH 1,25 мм.', 'Роз’єм: 2-контактний SH 1,25 мм.'), solar: true, solarIn: L('Into the 2-pin SH 1.25 solar socket: 5–6.5 V, about 5 V recommended.', 'В 2-контактный солнечный разъём SH 1,25: 5–6,5 В, рекомендуется около 5 В.', 'У 2-контактний сонячний роз’єм SH 1,25: 5–6,5 В, рекомендовано близько 5 В.'), wifi: false, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 21,
    pop: 1, incl: L('Antenna included. Buy the version with or without the 1.14″ screen.', 'Антенна в комплекте. Есть версии с экраном 1,14″ и без.', 'Антена в комплекті. Є версії з екраном 1,14″ і без.'),
    note: L('Low-power nRF52840 board with solar input: a good base for a solar node or a long-running pocket node.', 'Экономичная плата на nRF52840 с солнечным входом: хорошая основа для солнечного узла или долгоживущего карманного.', 'Економна плата на nRF52840 із сонячним входом: добра основа для сонячного вузла або кишенькового з тривалою автономністю.'),
    cav: [L('Heltec says some 868/915 MHz units dropped messages longer than 50 characters on LongFast; 433/470 MHz units are not affected.', 'По данным Heltec, часть плат на 868/915 МГц теряла сообщения длиннее 50 символов на LongFast; платы на 433/470 МГц это не затрагивает.', 'За даними Heltec, частина плат на 868/915 МГц втрачала повідомлення довші за 50 символів на LongFast; плат на 433/470 МГц це не стосується.')] },
  { id: 'tbeams', name: 'LILYGO T-Beam Supreme', kind: 'dev', flash: 'LILYGO T-Beam Supreme', mcu: 'ESP32-S3', lp: false, chip: 'SX1262',
    bands: ['lf', 'hf'], ver: { lf: L('433 MHz', '433 МГц', '433 МГц'), hf: L('868 MHz or 915 MHz, matching your region', '868 или 915 МГц, под ваш регион', '868 або 915 МГц, залежно від регіону') },
    gps: 'in', screen: 'oled', kbd: false, batt: '18650', battNote: L('18650 holder, charger on board', 'держатель 18650, зарядка на плате', 'тримач 18650, заряджання на платі'), solar: false, wifi: true, ant: 'sma', conn: L('SMA on current units; check the listing', 'SMA у текущих партий; проверьте в объявлении', 'SMA у поточних партіях; перевірте в оголошенні'), tx: 0,
    pop: 0,
    note: L('GPS, OLED and an 18650 holder on one board.', 'GPS, OLED и держатель 18650 на одной плате.', 'GPS, OLED і тримач 18650 на одній платі.'),
    cav: [L('Use a flat-top 18650 (65 mm). Button-top and protected cells (67–69 mm) may not fit.', 'Нужен 18650 с плоским плюсом (65 мм). Аккумуляторы с выступающим плюсом и с защитой (67–69 мм) могут не влезть.', 'Потрібен 18650 із плоским плюсом (65 мм). Елементи з «ґудзиком» та із захистом (67–69 мм) можуть не влізти.'), L('Skip the 144–148 MHz version: it uses a different radio chip.', 'Версию на 144–148 МГц не берите: там другой радиочип.', 'Версію на 144–148 МГц не беріть: там інший радіочип.')] },
  { id: 't3s3', name: 'LILYGO T3-S3', kind: 'dev', flash: 'LILYGO T-LoRa T3-S3', mcu: 'ESP32-S3', lp: false, chip: 'SX1262 / SX1280 / LR1121',
    bands: ['lf', 'hf', 'g24'], ver: { lf: L('SX1262, 433 MHz', 'SX1262, 433 МГц', 'SX1262 на 433 МГц'), hf: L('SX1262, 868 or 915 MHz', 'SX1262, 868 или 915 МГц', 'SX1262 на 868 або 915 МГц'), g24: L('SX1280 or LR1121 for 2.4 GHz', 'SX1280 или LR1121 для 2,4 ГГц', 'SX1280 або LR1121 для 2,4 ГГц') },
    gps: 'no', screen: 'oled', kbd: false, batt: 'jst', battNote: L('LiPo plug JST PH 2.0 (V1.3)', 'разъём LiPo JST PH 2,0 (V1.3)', 'роз’єм LiPo JST PH 2,0 (V1.3)'), plug: L('Plug on V1.3: JST PH 2.0 mm (V1.2: JST GH 1.25 mm). The board has no battery protection: use a protected cell.', 'Разъём на V1.3: JST PH 2,0 мм (V1.2: JST GH 1,25 мм). Защиты аккумулятора на плате нет: берите аккумулятор с защитой.', 'Роз’єм у V1.3: JST PH 2,0 мм (V1.2: JST GH 1,25 мм). Захисту акумулятора на платі немає: беріть елемент із захистом.'), solar: false, wifi: true, ant: 'sma', conn: L('SMA (IPEX only after moving a 0 Ω resistor)', 'SMA (IPEX — только если перепаять резистор 0 Ом)', 'SMA (IPEX — лише якщо перепаяти резистор 0 Ом)'), tx: 0,
    pop: 0,
    note: L('Small ESP32-S3 board with OLED; comes with several radio chips.', 'Маленькая плата на ESP32-S3 с OLED, выпускается с разными радиочипами.', 'Маленька плата на ESP32-S3 з OLED, випускається з різними радіочипами.'),
    cav: [L('For 433/868/915 MHz order the SX1262 version. The SX1276 version is older and the SX1280 one is 2.4 GHz only.', 'Для 433/868/915 МГц берите версию с SX1262. SX1276 — устаревший чип, SX1280 работает только на 2,4 ГГц.', 'Для 433/868/915 МГц беріть версію з SX1262. SX1276 — застарілий чип, SX1280 працює лише на 2,4 ГГц.'), L('No battery protection on the board.', 'Защиты аккумулятора на плате нет.', 'Захисту акумулятора на платі немає.')] },
  { id: 'rak4631', name: 'RAK WisBlock RAK4631 + RAK19007', kind: 'dev', flash: 'RAK WisBlock 4631', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['lf', 'cn', 'hf'], ver: { lf: L('RAK4631(L), 433–470 MHz', 'RAK4631(L), 433–470 МГц', 'RAK4631(L) на 433–470 МГц'), cn: L('RAK4631(L), 433–470 MHz', 'RAK4631(L), 433–470 МГц', 'RAK4631(L) на 433–470 МГц'), hf: L('RAK4631(H), 779–923 MHz', 'RAK4631(H), 779–923 МГц', 'RAK4631(H) на 779–923 МГц') },
    gps: 'opt', gpsAdd: L('RAK12500 GPS module (u-blox ZOE-M8Q) in slot A of the base board.', 'GPS-модуль RAK12500 (u-blox ZOE-M8Q) в слот A базовой платы.', 'GPS-модуль RAK12500 (u-blox ZOE-M8Q) у слот A базової плати.'), screen: 'opt', screenAdd: L('RAK1921 0.96″ OLED. The RAK14000 2.13″ e-ink needs the separate rak4631_eink firmware, which the web flasher does not list.', 'RAK1921 0,96″ OLED. Для e-ink RAK14000 2,13″ нужна отдельная прошивка rak4631_eink, которой нет в веб-флешере.', 'RAK1921 0,96″ OLED. Для e-ink RAK14000 2,13″ потрібна окрема прошивка rak4631_eink, якої немає у вебфлешері.'), kbd: false, batt: 'jst', battNote: L('LiPo plug JST PHR-2, solar input 5 V', 'разъём LiPo JST PHR-2, солнечный вход 5 В', 'роз’єм LiPo JST PHR-2, сонячний вхід 5 В'), plug: L('Plug: JST PHR-2. Battery up to 4.3 V.', 'Разъём: JST PHR-2. Аккумулятор до 4,3 В.', 'Роз’єм: JST PHR-2. Акумулятор до 4,3 В.'), solar: true, solarIn: L('Into the base board\'s JST ZHR-2 solar socket: 5 V panel, never above 5.5 V.', 'В солнечный разъём JST ZHR-2 базовой платы: панель 5 В, не выше 5,5 В.', 'У сонячний роз’єм JST ZHR-2 базової плати: панель 5 В, не вище 5,5 В.'), wifi: false, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 22,
    pop: 1, incl: L('LoRa and Bluetooth PCB antennas included.', 'LoRa- и Bluetooth-антенны на плате в комплекте.', 'LoRa- і Bluetooth-антени на платі в комплекті.'),
    note: L('Modular low-power kit: snap on GPS, screen and sensors. The usual choice for solar nodes.', 'Модульный экономичный набор: GPS, экран и датчики ставятся защёлкой. Частый выбор для солнечных узлов.', 'Модульний економний набір: GPS, екран і датчики кріпляться на защіпках. Частий вибір для сонячних вузлів.'),
    cav: [L('Buy RAK4631, not RAK4631-R: the -R ships with other firmware and needs its bootloader replaced.', 'Берите RAK4631, а не RAK4631-R: -R идёт с другой прошивкой, ей придётся менять загрузчик.', 'Беріть RAK4631, а не RAK4631-R: -R постачається з іншою прошивкою, їй доведеться міняти завантажувач.'), L('Some third-party OLEDs have VDD and GND swapped compared with the RAK socket.', 'У некоторых сторонних OLED перепутаны VDD и GND относительно разъёма RAK.', 'У деяких сторонніх OLED переплутані VDD і GND відносно роз’єму RAK.')] },
  { id: 'xiao', name: 'Seeed XIAO nRF52840 + Wio-SX1262 kit', kind: 'dev', flash: 'Seeed Xiao NRF52840 Kit', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('the only version, 862–930 MHz', 'единственная версия, 862–930 МГц', 'єдина версія, 862–930 МГц'),
    gps: 'opt', gpsAdd: L('Seeed L76K GNSS module for XIAO.', 'GNSS-модуль Seeed L76K для XIAO.', 'Модуль GNSS Seeed L76K для XIAO.'), screen: 'no', kbd: false, batt: 'pads', battNote: L('Battery solder pads, charger on board', 'контакты под пайку аккумулятора, зарядка на плате', 'контакти для паяння акумулятора, заряджання на платі'), plug: L('Solder it to the pads: the negative pad is the one nearest the USB socket.', 'Припаивается к контактам: минус — контакт ближе к USB.', 'Припаюється до контактів: мінус — контакт ближче до USB.'), solar: false, wifi: false, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 22,
    small: true, pop: 0, incl: L('Flexible antenna included.', 'Гибкая антенна в комплекте.', 'Гнучка антена в комплекті.'),
    note: L('Thumb-sized and cheap. No screen.', 'Размером с палец и недорогой. Без экрана.', 'Розміром з палець і недорогий. Без екрана.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('The battery needs soldering; there is no connector.', 'Аккумулятор нужно паять: разъёма нет.', 'Акумулятор треба паяти: роз’єму немає.')] },
  { id: 'wiol1', name: 'Seeed Wio Tracker L1', kind: 'dev', flash: 'Seeed Wio Tracker L1', mcu: 'nRF52840', lp: true, chip: 'SX1262',
    bands: ['hf'], ver: HF('the only version, 862–930 MHz', 'единственная версия, 862–930 МГц', 'єдина версія, 862–930 МГц'),
    gps: 'in', screen: 'oled', kbd: false, batt: 'jst', battNote: L('LiPo plug 1.25 mm, solar input 5 V', 'разъём LiPo 1,25 мм, солнечный вход 5 В', 'роз’єм LiPo 1,25 мм, сонячний вхід 5 В'), plug: L('Plug: 2-pin 1.25 mm (newer batches add a 2 mm adapter).', 'Разъём: 2-контактный 1,25 мм (в новых партиях есть переходник на 2 мм).', 'Роз’єм: 2-контактний 1,25 мм (у нових партіях є перехідник на 2 мм).'), solar: true, solarIn: L('Into the 2-pin 2.0 mm solar socket: 5 V, never more.', 'В 2-контактный солнечный разъём 2,0 мм: 5 В, не больше.', 'У 2-контактний сонячний роз’єм 2,0 мм: 5 В, не більше.'), wifi: false, ant: 'ufl', conn: L('U.FL (IPEX)', 'U.FL (IPEX)', 'U.FL (IPEX)'), tx: 0,
    small: true, pop: 1,
    note: L('Low-power board with GPS, OLED and a solar input.', 'Экономичная плата с GPS, OLED и солнечным входом.', 'Економна плата з GPS, OLED і сонячним входом.'),
    cav: [L('No 433 MHz version.', 'Версии на 433 МГц нет.', 'Версії на 433 МГц немає.'), L('An E-ink version and a cased Pro version with a 2000 mAh battery also exist.', 'Есть также версия с e-ink и версия Pro в корпусе с аккумулятором 2000 мА·ч.', 'Є також версія з e-ink і версія Pro в корпусі з акумулятором 2000 мА·год.')] },
  { id: 'promicro', name: 'Pro Micro nRF52840 + Ebyte E22', kind: 'diy', wire: 'promicro', m22: true, flash: 'NRF52 Pro-micro DIY', mcu: 'nRF52840', lp: true, chip: 'SX1262 / SX1268 (E22)',
    boot: L('Most Pro Micro clones have no reset button: short RST to GND twice quickly (tweezers or a wire), and the board appears as a USB drive; copy the .uf2 file the flasher gives you onto it.', 'У большинства клонов Pro Micro нет кнопки reset: дважды быстро замкните RST на GND (пинцетом или проводом), плата появится как USB-диск; скопируйте на неё .uf2-файл из флешера.', 'У більшості клонів Pro Micro немає кнопки reset: двічі швидко замкніть RST на GND (пінцетом або проводом), плата з’явиться як USB-диск; скопіюйте на неї .uf2-файл із флешера.'),
    bands: ['lf', 'hf'], ver: { lf: L('E22-400M22S or E22-400M30S module (SX1268, 410–493 MHz)', 'модуль E22-400M22S или E22-400M30S (SX1268, 410–493 МГц)', 'з модулем E22-400M22S або E22-400M30S (SX1268, 410–493 МГц)'), hf: L('E22-900M22S or E22-900M30S module (SX1262, 850–930 MHz)', 'модуль E22-900M22S или E22-900M30S (SX1262, 850–930 МГц)', 'з модулем E22-900M22S або E22-900M30S (SX1262, 850–930 МГц)') },
    module: { lf: L('Ebyte E22-400M22S (22 dBm, 3.3 V, about 100 mA on transmit) for a pocket node, or E22-400M30S (1 W, 2.5–5.5 V, 600–700 mA) for a fixed one. Both SX1268, 410–493 MHz.', 'Ebyte E22-400M22S (22 дБм, 3,3 В, около 100 мА при передаче) для носимого узла или E22-400M30S (1 Вт, 2,5–5,5 В, 600–700 мА) для стационарного. Оба на SX1268, 410–493 МГц.', 'Ebyte E22-400M22S (22 дБм, 3,3 В, близько 100 мА під час передавання) для портативного вузла або E22-400M30S (1 Вт, 2,5–5,5 В, 600–700 мА) для стаціонарного. Обидва на SX1268, 410–493 МГц.'), hf: L('Ebyte E22-900M22S (22 dBm, 3.3 V, about 120 mA on transmit) for a pocket node, or E22-900M30S (1 W, 2.5–5.5 V, 600–700 mA) for a fixed one.', 'Ebyte E22-900M22S (22 дБм, 3,3 В, около 120 мА при передаче) для носимого узла или E22-900M30S (1 Вт, 2,5–5,5 В, 600–700 мА) для стационарного.', 'Ebyte E22-900M22S (22 дБм, 3,3 В, близько 120 мА під час передавання) для портативного вузла або E22-900M30S (1 Вт, 2,5–5,5 В, 600–700 мА) для стаціонарного.') },
    gps: 'opt', gpsAdd: L('Any 3.3 V UART GPS module, for example one based on L76K.', 'Любой GPS-модуль с UART на 3,3 В, например на L76K.', 'Будь-який GPS-модуль з UART на 3,3 В, наприклад на L76K.'), screen: 'opt', screenAdd: L('0.96″ SSD1306 or 1.3″ SH1106 I2C OLED.', 'I2C OLED 0,96″ SSD1306 или 1,3″ SH1106.', 'I2C OLED 0,96″ SSD1306 або 1,3″ SH1106.'), kbd: false, batt: 'pads', battNote: L('LiPo on the board\'s battery pads', 'LiPo на площадках аккумулятора платы', 'LiPo на контакти акумулятора плати'), plug: L('Solder to the board\'s battery pads; clones differ, check yours.', 'Припаяйте к площадкам аккумулятора платы; клоны отличаются, проверьте свою.', 'Припаяти до контактів акумулятора; клони відрізняються, перевірте свою плату.'), solar: false, wifi: false, ant: 'ufl', conn: L('IPEX (U.FL) on the module, or a coax soldered to its ANT pad', 'IPEX (U.FL) на модуле или коаксиальный кабель, припаянный к его площадке ANT', 'IPEX (U.FL) на модулі або коаксіальний кабель, припаяний до його площадки ANT'), tx: 30, txText: L('22 or 30 dBm, by module', '22 или 30 дБм, в зависимости от модуля', '22 або 30 дБм, залежно від модуля'),
    pop: 0,
    wiring: L('Wiring is in the firmware variant (variants/nrf52840/diy/nrf52_promicro_diy_tcxo/variant.h). On the E22, link TXEN to DIO2.', 'Схема подключения — в варианте прошивки (variants/nrf52840/diy/nrf52_promicro_diy_tcxo/variant.h). На E22 соедините TXEN с DIO2.', 'Схема підключення — у варіанті прошивки (variants/nrf52840/diy/nrf52_promicro_diy_tcxo/variant.h). На E22 з’єднайте TXEN з DIO2.'),
    note: L('The cheapest low-power build: an nRF52840 Pro Micro clone and an Ebyte module.', 'Самая дешёвая экономичная сборка: клон Pro Micro на nRF52840 и модуль Ebyte.', 'Найдешевша економна збірка: клон Pro Micro на nRF52840 і модуль Ebyte.'),
    cav: [L('Power a 1 W module straight from the battery, not from the board\'s 3.3 V pin: it draws 600–700 mA on transmit.', 'Модуль на 1 Вт питайте прямо от аккумулятора, а не от пина 3,3 В платы: на передаче он берёт 600–700 мА.', 'Живлення модуля на 1 Вт беріть прямо від акумулятора, а не від піна 3,3 В плати: під час передавання модуль споживає 600–700 мА.'), L('With a 1 W module the antenna gets about 8 dB more than the TX power setting. Set TX power to your region\'s limit minus 8 dB.', 'С модулем на 1 Вт на антенну уходит примерно на 8 дБ больше, чем выставлено в настройке. Ставьте мощность на 8 дБ ниже лимита региона.', 'З модулем на 1 Вт на антену йде приблизно на 8 дБ більше, ніж виставлено в налаштуванні. Ставте потужність на 8 дБ нижче за ліміт регіону.')] },
  { id: 'ebytes3', name: 'ESP32-S3 DevKit + Ebyte E22', kind: 'diy', wire: 'ebyte_s3', flash: 'EBYTE_ESP32-S3', pio: true, mcu: 'ESP32-S3', lp: false, chip: 'SX1262 / SX1268 (E22)',
    bands: ['lf', 'hf'], ver: { lf: L('E22-400M30S module (SX1268, 410–493 MHz)', 'модуль E22-400M30S (SX1268, 410–493 МГц)', 'з модулем E22-400M30S (SX1268, 410–493 МГц)'), hf: L('E22-900M30S module (SX1262, 850–930 MHz)', 'модуль E22-900M30S (SX1262, 850–930 МГц)', 'з модулем E22-900M30S (SX1262, 850–930 МГц)') },
    module: { lf: L('Ebyte E22-400M30S: SX1268, 410–493 MHz, 1 W, 2.5–5.5 V, 600–700 mA on transmit.', 'Ebyte E22-400M30S: SX1268, 410–493 МГц, 1 Вт, 2,5–5,5 В, 600–700 мА на передаче.', 'Ebyte E22-400M30S: SX1268, 410–493 МГц, 1 Вт, 2,5–5,5 В, 600–700 мА під час передавання.'), hf: L('Ebyte E22-900M30S: SX1262, 850–930 MHz, 1 W, 2.5–5.5 V, 600–700 mA on transmit.', 'Ebyte E22-900M30S: SX1262, 850–930 МГц, 1 Вт, 2,5–5,5 В, 600–700 мА на передаче.', 'Ebyte E22-900M30S: SX1262, 850–930 МГц, 1 Вт, 2,5–5,5 В, 600–700 мА під час передавання.') },
    gps: 'opt', gpsAdd: L('UART GPS module on GPIO 16/17, enable on GPIO 15.', 'GPS-модуль по UART на GPIO 16/17, включение на GPIO 15.', 'GPS-модуль через UART на GPIO 16/17, увімкнення на GPIO 15.'), screen: 'no', kbd: false, batt: 'no', battNote: L('5 V USB or your own supply', '5 В USB или своё питание', '5 В USB або власне живлення'), solar: false, wifi: true, ant: 'ufl', conn: L('IPEX (U.FL) on the module, or a coax soldered to its ANT pad', 'IPEX (U.FL) на модуле или коаксиальный кабель, припаянный к его площадке ANT', 'IPEX (U.FL) на модулі або коаксіальний кабель, припаяний до його площадки ANT'), tx: 30,
    psu: L('5 V, 2 A. Feed the module from 5 V: it takes 2.5–5.5 V and draws 600–700 mA on transmit.', '5 В, 2 А. Модуль питайте от 5 В: он принимает 2,5–5,5 В и берёт 600–700 мА на передаче.', '5 В, 2 А. Модуль підключайте до 5 В: він приймає 2,5–5,5 В і бере 600–700 мА під час передавання.'),
    pop: -1, baseSt: true, flags: { lf: ['-D TCXO_OPTIONAL', L('The flag makes the firmware start the E22-400M30S (SX1268) with its TCXO; without it the radio does not start (meshtastic/firmware#12657).', 'С этим флагом прошивка запускает E22-400M30S (SX1268) с его TCXO; без него радио не запускается (meshtastic/firmware#12657).', 'З цим прапорцем прошивка запускає E22-400M30S (SX1268) з його TCXO; без нього радіо не запускається (meshtastic/firmware#12657).')] },
    wiring: L('NSS 14, SCK 21, MOSI 38, MISO 39, NRST 40, BUSY 41, DIO1 42, RXEN 10; on the E22 link TXEN to DIO2.', 'NSS 14, SCK 21, MOSI 38, MISO 39, NRST 40, BUSY 41, DIO1 42, RXEN 10; на E22 соедините TXEN с DIO2.', 'NSS 14, SCK 21, MOSI 38, MISO 39, NRST 40, BUSY 41, DIO1 42, RXEN 10; на E22 з’єднайте TXEN з DIO2.'),
    note: L('Mains-powered DIY station with a 1 W Ebyte module and Wi-Fi.', 'Самодельная станция от сети: модуль Ebyte на 1 Вт и Wi-Fi.', 'Саморобна станція з живленням від мережі: модуль Ebyte на 1 Вт і Wi-Fi.'),
    cav: [L('The antenna gets about 8 dB more than the TX power setting. Set TX power to your region\'s limit minus 8 dB.', 'На антенну уходит примерно на 8 дБ больше, чем выставлено в настройке. Ставьте мощность на 8 дБ ниже лимита региона.', 'На антену йде приблизно на 8 дБ більше, ніж виставлено в налаштуванні. Ставте потужність на 8 дБ нижче за ліміт регіону.'), L('No screen: the EBYTE_ESP32-S3 build compiles the display out (HAS_SCREEN 0 in its variant.h), so an OLED would stay dark.', 'Без экрана: в сборке EBYTE_ESP32-S3 дисплей отключён (HAS_SCREEN 0 в её variant.h), так что OLED останется тёмным.', 'Без екрана: збірка EBYTE_ESP32-S3 збирається без дисплея (HAS_SCREEN 0 у її variant.h), OLED лишиться темним.')] },
];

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

// ---- parts list ----
function bom(b, fam, calc) {
  const P = [], portable = ['pocket', 'standalone', 'tracker'].includes(S.u), outdoor = ['solar', 'base'].includes(S.u);
  const need = k => S.m.includes(k) || (k === 'gps' && S.u === 'tracker');
  P.push([L(b.name, b.name, b.name), L(`Version: ${T(b.ver?.[fam] ?? FAM[fam])}.`, `Версия: ${T(b.ver?.[fam] ?? FAM[fam])}.`, `Версія: ${T(b.ver?.[fam] ?? FAM[fam])}.`), b.incl]);
  if (b.module) P.push([L('Radio module', 'Радиомодуль', 'Радіомодуль'), b.module[fam] || b.module.any, L('The module\'s frequency version must match your region.', 'Частотная версия модуля должна совпадать с регионом.', 'Частотна версія модуля має збігатися з регіоном.')]);
  if (b.ant === 'int') {
    if (outdoor) P.push([L('No external antenna possible', 'Внешнюю антенну не поставить', 'Зовнішню антену не поставити'), L('The antenna is inside the case. Place the node high and in the open.', 'Антенна внутри корпуса. Ставьте узел повыше и на открытом месте.', 'Антена всередині корпусу. Ставте вузол вище й на відкритому місці.'), null]);
  } else if (outdoor) {
    P.push([L(`Outdoor antenna for ${FAM[fam].en}`, `Наружная антенна на ${FAM[fam].ru}`, `Зовнішня антена на ${FAM[fam].uk}`), L('Fibreglass collinear, about 3–6 dBi, with an N-type connector. Mount it above the roof line, clear of other antennas and metal.', 'Стеклопластиковый коллинеар, примерно 3–6 дБи, разъём N. Ставьте выше конька крыши, подальше от других антенн и металла.', 'Склопластиковий колінеар, приблизно 3–6 дБі, роз’єм N. Ставте вище за гребінь даху, подалі від інших антен і металу.'), L('Height matters more than power: a few metres higher beats more watts.', 'Высота важнее мощности: несколько метров вверх дают больше, чем лишние ватты.', 'Висота важливіша за потужність: кілька метрів угору дають більше, ніж зайві вати.')]);
    P.push([L('Low-loss 50 Ω coax', 'Коаксиальный кабель 50 Ом с малыми потерями', 'Коаксіальний кабель 50 Ом з малими втратами'), L('As short as possible, with connectors to match the antenna and the board.', 'Как можно короче, с разъёмами под антенну и плату.', 'Якомога коротший, з роз’ємами під антену й плату.'), L('At 868/915 MHz thin cable loses half the power in a few metres.', 'На 868/915 МГц тонкий кабель теряет половину мощности уже на нескольких метрах.', 'На 868/915 МГц тонкий кабель втрачає половину потужності вже на кількох метрах.')]);
    P.push([L('Lightning arrester and mast grounding', 'Грозоразрядник и заземление мачты', 'Грозорозрядник і заземлення щогли'), L('Inline arrester at the entry point, mast bonded to ground.', 'Разрядник на вводе кабеля, мачта соединена с заземлением.', 'Розрядник на вводі кабелю, щогла з’єднана із заземленням.'), null]);
  } else {
    const where = S.u === 'home' ? L(' Put it at a window, as high as you can.', ' Поставьте у окна, как можно выше.', ' Поставте біля вікна, якомога вище.') : L('', '', '');
    P.push([L(`Antenna for ${FAM[fam].en}`, `Антенна на ${FAM[fam].ru}`, `Антена на ${FAM[fam].uk}`), L(`Tuned to your band. Connector: ${b.conn?.en || 'the same as on the device'}.${where.en}`, `Настроенная на ваш диапазон. Разъём: ${b.conn?.ru || 'как на устройстве'}.${where.ru}`, `Налаштована на ваш діапазон. Роз’єм: ${b.conn?.uk || 'як на пристрої'}.${where.uk}`), L('Stock antennas are often weak; a tuned one is the cheapest range upgrade.', 'Штатные антенны часто слабые; настроенная антенна — самый дешёвый способ добавить дальность.', 'Штатні антени часто слабкі; налаштована антена — найдешевший спосіб додати дальності.')]);
  }
  if (b.ant === 'ufl' && (outdoor || S.u === 'home')) P.push([L('U.FL (IPEX) to SMA bulkhead pigtail', 'Переходник-пигтейл U.FL (IPEX) → SMA на корпус', 'Перехідник-пігтейл U.FL (IPEX) → SMA на корпус'), L('Brings the antenna socket out through the case wall.', 'Выводит антенный разъём через стенку корпуса.', 'Виводить антенний роз’єм крізь стінку корпусу.'), L('U.FL sockets survive only a few dozen reconnections.', 'Разъём U.FL выдерживает лишь несколько десятков подключений.', 'Роз’єм U.FL витримує лише кілька десятків підключень.')]);
  if (S.u === 'solar') {
    if (b.panelIn) P.push([L('Solar panel', 'Солнечная панель', 'Сонячна панель'), b.solarIn, L(`For your numbers the calculator below suggests about ${calc.w} W.`, `Для ваших цифр расчёт ниже даёт около ${calc.w} Вт.`, `Для ваших цифр розрахунок нижче дає близько ${calc.w} Вт.`)]);
    else P.push([L(`Solar panel, about ${calc.w} W`, `Солнечная панель, около ${calc.w} Вт`, `Сонячна панель, близько ${calc.w} Вт`), b.solar ? (b.solarIn || L('Into the board\'s solar input.', 'В солнечный вход платы.', 'У сонячний вхід плати.')) : L('Through a 1S Li-ion solar charger module; the board has no solar input.', 'Через модуль солнечной зарядки для 1S Li-ion: на плате нет солнечного входа.', 'Через модуль сонячного заряджання для 1S Li-ion: на платі немає сонячного входу.'), L('Sized by the calculator below.', 'Размер из расчёта ниже.', 'Розмір за розрахунком нижче.')]);
    if (b.battKit) P.push([L('Battery', 'Аккумулятор', 'Акумулятор'), b.battKit, null]);
    else if (b.cellsText) P.push([L('18650 cells', 'Аккумуляторы 18650', 'Акумулятори 18650'), b.cellsText, L(`For your numbers the calculator suggests about ${calc.mah} mAh. Li-ion does not charge below 0 °C.`, `Для ваших цифр расчёт даёт около ${calc.mah} мА·ч. Li-ion не заряжается ниже 0 °C.`, `Для ваших цифр розрахунок дає близько ${calc.mah} мА·год. Li-ion не заряджається нижче 0 °C.`)]);
    else if (b.batt !== 'in' || b.extBatt) P.push([L(`Li-ion battery, about ${calc.mah} mAh`, `Li-ion аккумулятор, около ${calc.mah} мА·ч`, `Li-ion акумулятор, близько ${calc.mah} мА·год`), L(`${T(UI.pow.cells)(calc.cells)}, protected. ${b.plug ? b.plug.en : ''}`, `${T(UI.pow.cells)(calc.cells)}, с защитой. ${b.plug ? b.plug.ru : ''}`, `${T(UI.pow.cells)(calc.cells)}, із захистом. ${b.plug ? b.plug.uk : ''}`), L('Li-ion does not charge below 0 °C; in a cold climate keep the battery inside the building or insulated.', 'Li-ion нельзя заряжать ниже 0 °C; в холодном климате держите аккумулятор в утеплённом месте.', 'Li-ion не можна заряджати нижче 0 °C; у холодному кліматі тримайте акумулятор в утепленому місці.')]);
  } else if ((b.batt === 'jst' || b.batt === 'pads') && S.u !== 'home' && S.u !== 'base') {
    P.push([L('1S Li-ion/LiPo battery, 3.7 V', 'Аккумулятор 1S Li-ion/LiPo, 3,7 В', 'Акумулятор 1S Li-ion/LiPo, 3,7 В'), b.plug, L('Check polarity before plugging in: battery leads are not standardised, and a reversed plug can burn the charger.', 'Проверьте полярность до подключения: распиновка проводов не стандартизирована, и перевёрнутый разъём может сжечь контроллер заряда.', 'Перевірте полярність до підключення: розпіновка проводів не стандартизована, і перевернутий роз’єм може спалити контролер заряду.')]);
  } else if (b.batt === '18650' && S.u !== 'home' && S.u !== 'base') {
    P.push([L('18650 Li-ion cell', 'Аккумулятор 18650 Li-ion', 'Акумулятор 18650 Li-ion'), L('Fits the holder on the board. Mind the polarity marks.', 'Ставится в держатель на плате. Соблюдайте полярность.', 'Ставиться в тримач на платі. Дотримуйтеся полярності.'), L('Buy a known brand: fake high-capacity cells are common.', 'Берите известный бренд: подделок с завышенной ёмкостью много.', 'Беріть відомий бренд: підробок із завищеною ємністю багато.')]);
  }
  if (S.u === 'home' || S.u === 'base') P.push([L('Power supply', 'Блок питания', 'Блок живлення'), b.psu || L('5 V USB, 1 A or more, with a good cable.', '5 В USB, от 1 А, с хорошим кабелем.', '5 В USB, від 1 А, з добрим кабелем.'), null]);
  if (need('gps') && b.gps === 'opt') P.push([L('GPS module', 'GPS-модуль', 'GPS-модуль'), b.gpsAdd, null]);
  if (need('screen') && b.screen === 'opt') P.push([L('Screen', 'Экран', 'Екран'), b.screenAdd, null]);
  if (outdoor && !b.rugged) P.push([L('Weatherproof box, IP65 or better', 'Герметичный корпус, IP65 или выше', 'Герметичний корпус, IP65 або вище'), L('Cable glands, a breathable vent against condensation, a clamp for the mast.', 'Кабельные вводы, дышащий клапан от конденсата, хомут на мачту.', 'Кабельні вводи, дихальний клапан від конденсату, хомут на щоглу.'), null]);
  if (portable && b.kind !== 'ready') {
    const href = `../meshtastic-cases/#b=${b.id}`; // the fourth field marks a part whose text holds a link
    P.push([L('Case', 'Корпус', 'Корпус'), L(`Printed for this board: the <a href="${href}">cases page</a> lists models that fit it, with their licences, and makes a plain box to your sizes.`, `Напечатанный под эту плату: на <a href="${href}">странице корпусов</a> — подходящие модели с их лицензиями и простая коробка под ваши размеры.`, `Надрукований під цю плату: на <a href="${href}">сторінці корпусів</a> — моделі, що пасують, з їхніми ліцензіями, і проста коробка під ваші розміри.`), null, true]);
  }
  if (b.kind === 'diy') P.push([L('Wire, header pins, soldering iron', 'Провода, штыревые разъёмы, паяльник', 'Проводи, штирові роз’єми, паяльник'), b.wiring, null]);
  if (b.cable) P.push([L('Cable', 'Кабель', 'Кабель'), b.cable, null]); else P.push([L('USB-C data cable', 'Кабель USB-C с передачей данных', 'Кабель USB-C з передаванням даних'), L('For flashing and charging.', 'Для прошивки и зарядки.', 'Для прошивки й заряджання.'), L('Some cables only charge; with one of those the flasher sees no device.', 'Некоторые кабели только заряжают; с таким флешер не увидит устройство.', 'Деякі кабелі лише заряджають; із таким флешер не побачить пристрій.')]);
  return P;
}

// ---- setup steps ----
function steps(b, r) {
  const st = [];
  st.push([L('Antenna first', 'Сначала антенна', 'Спершу антена'), b.ant === 'int' ? L('The antenna is built in.', 'Антенна встроена.', 'Антена вбудована.') : L('Fit the antenna before the first power-up. Transmitting without one can damage the radio.', 'Подключите антенну до первого включения. Передача без антенны может повредить радиомодуль.', 'Під’єднайте антену до першого ввімкнення. Передавання без антени може пошкодити радіомодуль.')]);
  if (b.wire) {
    // The module the parts list suggests for this use: the 3.3 V M22S runs from the board's 3.3 V rail, the 1 W M30S straight from the battery
    const small = b.m22 && ['pocket', 'standalone', 'tracker'].includes(S.u);
    const href = `../meshtastic-wiring/#b=${b.wire}&m=e22_${r[5] === 'lf' ? 400 : 900}m${small ? 22 : 30}s`;
    st.push([L('Wire it', 'Распаяйте', 'Розпаяйте'), L(`Every wire, the E22's TXEN–DIO2 link and the right power rail are on the <a href="${href}">wiring page</a>, with each pin taken from the firmware source.`, `Каждый провод, перемычка TXEN–DIO2 у E22 и правильное питание — на <a href="${href}">странице распайки</a>, каждый вывод взят из исходников прошивки.`, `Кожен провід, перемичка TXEN–DIO2 на E22 і правильне живлення — на <a href="${href}">сторінці розпаювання</a>, кожен вивід узято з вихідного коду прошивки.`)]);
  }
  if (b.pio) {
    const [flag, why] = b.flags?.[r[5]] || [], cmd = `${flag ? `PLATFORMIO_BUILD_FLAGS="${esc(flag)}" ` : ''}pio run -e ${esc(b.flash)} -t upload`; // quotes left as they are, for the copied plain text
    st.push([L('Build the firmware', 'Соберите прошивку', 'Зберіть прошивку'), L(`This target is not in the web flasher. Build and upload it with PlatformIO from the firmware repository: <code>${cmd}</code>.${why ? ` ${esc(why.en)}` : ''}`, `Этой цели нет в веб-флешере. Соберите и залейте её через PlatformIO из репозитория прошивки: <code>${cmd}</code>.${why ? ` ${esc(why.ru)}` : ''}`, `Цієї цілі немає у вебфлешері. Зберіть і залийте її через PlatformIO з репозиторію прошивки: <code>${cmd}</code>.${why ? ` ${esc(why.uk)}` : ''}`)]);
  } else {
    const boot = b.boot || (b.lp ? L('On nRF52840 boards: double-press reset so the board appears as a USB drive, then copy the .uf2 file the flasher gives you onto it.', 'На платах с nRF52840: дважды нажмите reset, чтобы плата появилась как USB-диск, и скопируйте на неё .uf2-файл из флешера.', 'На платах з nRF52840: двічі натисніть reset, плата з’явиться як USB-диск, скопіюйте на неї .uf2-файл із флешера.') : null);
    st.push([L('Flash Meshtastic', 'Прошейте Meshtastic', 'Прошийте Meshtastic'), L(`Open flasher.meshtastic.org in Chrome or Edge, connect over USB and pick ${flashHtml(b, 'en')}.${boot ? ` ${esc(boot.en)}` : ''}${b.kind === 'ready' ? ' Ready devices usually ship with Meshtastic; update it anyway.' : ''}`, `Откройте flasher.meshtastic.org в Chrome или Edge, подключите по USB и выберите ${flashHtml(b, 'ru')}.${boot ? ` ${esc(boot.ru)}` : ''}${b.kind === 'ready' ? ' Готовые устройства обычно уже с Meshtastic, но обновите прошивку.' : ''}`, `Відкрийте flasher.meshtastic.org у Chrome або Edge, підключіть через USB і виберіть ${flashHtml(b, 'uk')}.${boot ? ` ${esc(boot.uk)}` : ''}${b.kind === 'ready' ? ' Готові пристрої зазвичай уже з Meshtastic, але оновіть прошивку.' : ''}`)]);
  }
  st.push([L('Pair the app', 'Подключите приложение', 'Підключіть застосунок'), L(`Install the Meshtastic app and pair over Bluetooth. ${b.screen === 'no' ? 'This board has no screen, so the PIN is 123456.' : b.screen === 'opt' ? 'With a screen fitted, the PIN appears on it; without one, it is 123456.' : 'The PIN appears on the screen.'}`, `Установите приложение Meshtastic и подключитесь по Bluetooth. ${b.screen === 'no' ? 'Экрана нет, поэтому PIN — 123456.' : b.screen === 'opt' ? 'Если экран установлен, PIN появится на нём; если нет, PIN — 123456.' : 'PIN появится на экране.'}`, `Встановіть застосунок Meshtastic і підключіться через Bluetooth. ${b.screen === 'no' ? 'Екрана немає, тому PIN — 123456.' : b.screen === 'opt' ? 'Якщо екран встановлено, PIN з’явиться на ньому; якщо ні, PIN — 123456.' : 'PIN з’явиться на екрані.'}`)]);
  const since = r[8] ? L(` This region needs firmware ${r[8]} or later.`, ` Этот регион есть в прошивке ${r[8]} и новее.`, ` Цей регіон є в прошивці ${r[8]} і новіших.`) : L('', '', '');
  st.push([L(`Set the region to ${r[0]}`, `Выставьте регион ${r[0]}`, `Встановіть регіон ${r[0]}`), L(`In LoRa settings.${since.en} Until the region is set the radio does not transmit at all.`, `В настройках LoRa.${since.ru} Пока регион не задан, радио вообще не передаёт.`, `У налаштуваннях LoRa.${since.uk} Доки регіон не задано, радіо взагалі не передає.`)]);
  // LongFast with no slot set: EU_433 slot 4 of 4, 433.875 MHz; UA_433 slot 6 (of 7 in 2.8, of 6 in 2.7), 434.375 MHz
  const lfAt = r[0] === 'UA_433' ? ['434.375', '434,375'] : ['433.875', '433,875'];
  // The network's QR code sets UA_433, slot 1 and its own channels with their keys (meshtastic.kyiv.ua/join); the slot alone gives only the public default channel
  const ua = r[0] === 'EU_433' || r[0] === 'UA_433';
  if (ua) st.push([L('Join the national network', 'Подключитесь к общей сети', 'Приєднайтеся до загальної мережі'), L(`In Ukraine, scan the QR code at meshtastic.kyiv.ua/join: it sets the region, Frequency slot 1 (433.125 MHz) and the network's channels with their keys. Setting LongFast and Frequency slot = 1 by hand only puts the node on 433.125 MHz with the public default channel: it relays the network's packets but cannot read its channels. With no slot set, LongFast here sits on ${lfAt[0]} MHz and does not hear the national network.`, `В Украине отсканируйте QR-код на meshtastic.kyiv.ua/join: он задаёт регион, «Частотный слот» 1 (433,125 МГц) и каналы сети с их ключами. Если вручную оставить LongFast и указать «Частотный слот» = 1, узел будет на 433,125 МГц только с публичным каналом по умолчанию: пакеты сети он ретранслирует, но её каналы не прочитает. Без слота LongFast здесь работает на ${lfAt[1]} МГц и общую сеть не слышит.`, `В Україні відскануйте QR-код на meshtastic.kyiv.ua/join: він задає регіон, «Частотний слот» 1 (433,125 МГц) і канали мережі з їхніми ключами. Якщо вручну залишити LongFast і вказати «Частотний слот» = 1, вузол буде на 433,125 МГц лише з публічним каналом за замовчуванням: пакети мережі він ретранслює, але її каналів не прочитає. Без слота LongFast тут працює на ${lfAt[1]} МГц і загальної мережі не чує.`)]);
  const pre = r[7] || 'LongFast', keep = ua ? L(`${pre} and the channels the QR code set.`, `${pre} и каналы, которые задал QR-код.`, `${pre} і канали, які задав QR-код.`) : L(`${pre} and the default channel, unless your local mesh uses others.`, `${pre} и канал по умолчанию, если местная сеть не использует другие.`, `${pre} і канал за замовчуванням, якщо місцева мережа не використовує інших.`);
  st.push([L('Keep the preset and channel', 'Оставьте пресет и канал', 'Залиште пресет і канал'), L(`${keep.en} Nodes only hear nodes on the same frequency and preset; to read their messages they also need the same channel name and key.`, `${keep.ru} Узлы слышат только узлы на той же частоте и с тем же пресетом; чтобы читать их сообщения, нужны ещё то же имя канала и тот же ключ.`, `${keep.uk} Вузли чують лише вузли на тій самій частоті й з тим самим пресетом; щоб читати їхні повідомлення, потрібні ще та сама назва каналу й той самий ключ.`)]);
  const role = {
    pocket: L('Keep CLIENT. It is the default and right for a node you carry.', 'Оставьте CLIENT. Это значение по умолчанию, и оно правильное для носимого узла.', 'Залиште CLIENT. Це значення за замовчуванням, і воно правильне для кишенькового вузла.'),
    standalone: L('Keep CLIENT.', 'Оставьте CLIENT.', 'Залиште CLIENT.'),
    tracker: L('TRACKER sends position first; with power saving on it sleeps between fixes. Use CLIENT if you also chat with it.', 'TRACKER шлёт координаты в первую очередь; с энергосбережением спит между отправками. Если с него ещё и переписываетесь, оставьте CLIENT.', 'TRACKER шле координати насамперед; з енергозбереженням спить між надсиланнями. Якщо з нього ще й листуєтеся, залиште CLIENT.'),
    home: L('Keep CLIENT.', 'Оставьте CLIENT.', 'Залиште CLIENT.'),
    solar: L('ROUTER only for a high site your local mesh agrees on; ROUTER_LATE to fill a gap; otherwise CLIENT. REPEATER is deprecated since firmware 2.7.11.', 'ROUTER только для высокой точки, о которой договорились с местной сетью; ROUTER_LATE, чтобы закрыть дыру в покрытии; иначе CLIENT. Роль REPEATER устарела с прошивки 2.7.11.', 'ROUTER лише для високої точки, про яку домовилися з місцевою мережею; ROUTER_LATE, щоб закрити прогалину в покритті; інакше CLIENT. Роль REPEATER застаріла з прошивки 2.7.11.'),
    base: L('CLIENT_BASE if this roof node serves your own indoor nodes (mark them as favourites); otherwise CLIENT.', 'CLIENT_BASE, если узел на крыше обслуживает ваши же домашние узлы (отметьте их избранными); иначе CLIENT.', 'CLIENT_BASE, якщо вузол на даху обслуговує ваші ж домашні вузли (позначте їх обраними); інакше CLIENT.'),
  }[S.u];
  st.push([L('Choose the role', 'Выберите роль', 'Виберіть роль'), role]);
  if (b.wifi && (S.u === 'home' || S.u === 'base' || S.m.includes('wifi'))) st.push([L('Wi-Fi, if you want it', 'Wi-Fi, если нужен', 'Wi-Fi, якщо потрібен'), L('Enter your network in the Network settings. Bluetooth switches off while Wi-Fi is on, and since firmware 2.7 the node no longer serves a web page of its own. Open client.meshtastic.org instead, choose an HTTP connection and enter the node\'s IP address or meshtastic.local; that page runs over HTTPS, so first open the node\'s address with https:// once and accept its certificate. Leave Wi-Fi off if you would rather keep Bluetooth for the phone app.', 'Укажите сеть Wi-Fi в настройках «Сеть» (Network). Пока Wi-Fi включён, Bluetooth выключен, а с прошивки 2.7 узел больше не отдаёт свою веб-страницу. Вместо неё откройте client.meshtastic.org, выберите подключение по HTTP и введите IP-адрес узла или meshtastic.local; эта страница работает по HTTPS, поэтому сначала один раз откройте адрес узла через https:// и примите его сертификат. Если нужен Bluetooth для приложения на телефоне, оставьте Wi-Fi выключенным.', 'Вкажіть мережу Wi-Fi у налаштуваннях «Мережа» (Network). Поки Wi-Fi увімкнено, Bluetooth вимкнено, а з прошивки 2.7 вузол більше не віддає власної вебсторінки. Натомість відкрийте client.meshtastic.org, виберіть підключення через HTTP і введіть IP-адресу вузла або meshtastic.local; ця сторінка працює через HTTPS, тож спершу один раз відкрийте адресу вузла через https:// і прийміть його сертифікат. Якщо потрібен Bluetooth для застосунку на телефоні, залиште Wi-Fi вимкненим.')]);
  st.push([L('If it will not start', 'Если не запускается', 'Якщо не запускається'), L('Copy the serial log and paste it into the <a href="../meshtastic-boot-log-doctor/">Boot log doctor</a>.', 'Скопируйте лог из последовательного порта и вставьте в <a href="../meshtastic-boot-log-doctor/">Разбор лога загрузки</a>.', 'Скопіюйте лог із послідовного порту та вставте в <a href="../meshtastic-boot-log-doctor/">Розбір журналу завантаження</a>.')]);
  return st;
}

// ---- power ----
// The panel covers each day's use and refills what the sunless days took within this many days (UI.pow.assume says three).
const REFILL_DAYS = 3;
// The web flasher's name for a board, or two names joined by a translated "or", with a note on which is which
const OR = { en: 'or', ru: 'или', uk: 'або' };
const flashHtml = (b, l) => [].concat(b.flash).map(n => `<code>${esc(n)}</code>`).join(` ${OR[l]} `) + (b.flashNote ? ` (${esc(b.flashNote[l])})` : '');
const flashText = b => [].concat(b.flash).join(` ${OR[lang]} `) + (b.flashNote ? ` (${T(b.flashNote)})` : '');
function power(b) {
  const ma = S.ma ?? (b.lp ? 10 : 70), sun = S.sun, days = S.days;
  const day = ma * 24;
  const mah = Math.ceil(day * (days + 1) / 0.8 / 500) * 500;
  const cells = Math.max(1, Math.ceil(mah / 3000));
  const w = Math.max(1, Math.ceil((day + day * days / REFILL_DAYS) / 1000 * 3.7 / (sun * 0.6) * 2) / 2);
  return { ma, day, mah, cells, w, life: 3000 * 0.8 / ma / 24 };
}

// ---- render ----
let ranked = [];
// Screen readers hear one short line when the plan changes (the panel itself is not a live region): what and for whom.
let liveText = '';
function render() {
  renderPlan();
  const v = `${$('#kicker').textContent}: ${$('#verdict').textContent}`;
  if (v !== liveText) { liveText = v; $('#planLive').textContent = v; }
}
function renderPlan() {
  const r = region(), fam = r[5];
  $('#rinfo').innerHTML = UI.regionInfo[lang](r);
  ranked = BOARDS.map(b => judge(b));
  const fit = ranked.filter(j => !j.out.length).sort((a, b) => b.s - a.s);
  let top = fit[0], picked = false;
  if (S.pick) { const j = fit.find(j => j.b.id === S.pick); if (j) { top = j; picked = j !== fit[0]; } }
  if (!picked) S.pick = null; // the link and the saved state keep only a pick that is shown as one
  if (top && !picked && top.s < MIN_FIT) top = null;
  const alts = fit.filter(j => j !== top && j.s >= MIN_FIT && j.s >= fit[0].s - 6).slice(0, 3);
  const useName = T(USES.find(u => u[0] === S.u)[1]), buildName = T(BUILDS.find(x => x[0] === S.b)[1]);
  $('#kicker').textContent = `${top ? `${picked ? T(UI.yourPick) : T(UI.best)} · ` : ''}${r[0]} · ${useName} · ${buildName}`;
  const show = !!top;
  ['#partsband', '#stepsband', '#powerband'].forEach(s => $(s).hidden = !show);
  if (!show) {
    const weak = fit.length > 0;
    $('#lede').textContent = '';
    $('#facts').innerHTML = '';
    if (weak) {
      // Boards fit the choices but only poorly: say so and point to the other build type if it has a real fit.
      const other = { ready: 'kit', kit: 'diy', diy: 'kit' }[S.b], otherName = T(BUILDS.find(x => x[0] === other)[1]);
      const better = BOARDS.map(b => judge(b, other)).filter(j => !j.out.length).sort((a, b) => b.s - a.s)[0];
      $('#verdict').textContent = T(S.b === 'ready' ? UI.weakReady : UI.weak);
      $('#lede').textContent = T(UI.weakLede)(fit[0].b.name);
      $('#why').innerHTML = `<div class="empty">${better && better.s >= MIN_FIT ? `<p>${esc(T(UI.weakTry)(otherName, better.b.name))}</p><p><button class="btn" type="button" data-build="${other}">${esc(T(UI.weakShow)(otherName))}</button></p>` : `<p>${esc(T(UI.relax))}</p>`}</div>`;
    } else {
      $('#verdict').textContent = T(UI.none);
      const c = clash();
      // A clash no build type or band solves: name it rather than count what each board lacks
      const need = k => T(S.m.includes(k) ? MUSTS.find(x => x[0] === k)[1] : USES.find(x => x[0] === S.u)[1]);
      if (c && !c.length) $('#why').innerHTML = `<div class="empty"><p>${esc(T(UI.clashAll))}</p></div>`;
      else if (c) {
        const [a, bs] = c, one = bs.length === 1 ? bs[0] : null;
        $('#why').innerHTML = `<div class="empty"><p>${esc(T(UI.clash)(need(a), bs.map(need)))}</p>${[a, ...bs].includes('lp') && [a, ...bs].some(k => k === 'wifi' || k === 'kbd') ? `<p>${esc(T(UI.clashLp))}</p>` : ''}<p>${esc(T(UI.untick)(need(a), one && S.m.includes(one) ? need(one) : null, !!one && !S.m.includes(one)))}</p></div>`;
      }
      const counts = {};
      ranked.forEach(j => j.out.forEach(o => { const k = o[0]; counts[k] = (counts[k] || 0) + 1; }));
      if (!c) $('#why').innerHTML = `<div class="empty"><p>${esc(T(UI.noneWhy))}</p><ul>${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${esc(UI.out[k][lang](fam))}: ${n}</li>`).join('')}</ul><p>${esc(T(UI.relax))}</p></div>`;
    }
    $('#alts').innerHTML = '';
    table(null, fit, fam);
    $('#jumpT').textContent = T(weak ? (S.b === 'ready' ? UI.weakReady : UI.weak) : UI.none);
    jump();
    save();
    return;
  }
  const b = top.b, tx = byFam(b.tx, fam);
  $('#verdict').textContent = b.name;
  $('#lede').textContent = T(b.note);
  const facts = [
    ['f_buy', T(b.ver?.[fam] ?? FAM[fam]), true],
    ['f_chip', `${T(byFam(b.chip, fam))} · ${b.mcu}`],
    ['f_gps', T(UI.gps[b.gps]) + (b.gpsNote ? ` (${T(b.gpsNote)})` : '')],
    ['f_screen', b.screen === 'no' ? T(UI.screen.no) : T(UI.screen[b.screen]) + (b.kbd ? T(L(' + keyboard', ' + клавиатура', ' + клавіатура')) : '')],
    ['f_power', T(b.battNote)],
    ['f_tx', b.txText ? T(b.txText) : tx ? `${tx} ${T(L('dBm', 'дБм', 'дБм'))}` : ''],
    [b.pio ? 'f_pio' : 'f_flash', b.pio ? b.flash : flashText(b)],
  ].filter(f => f[1]);
  $('#facts').innerHTML = facts.map(([k, v, hot]) => `<div${hot ? ' class="hot"' : ''}><dt>${esc(T(UI[k]))}</dt><dd>${esc(v)}</dd></div>`).join('');
  const regionCap = !b.module && !b.paNoComp && r[4] < (tx || 0) ? [L(`Your region allows ${r[4]} dBm and the firmware limits output to that, so this board's extra power goes unused here.`, `Ваш регион разрешает ${r[4]} дБм, и прошивка ограничит мощность этим значением: запас платы здесь не используется.`, `Ваш регіон дозволяє ${r[4]} дБм, і прошивка обмежить потужність цим значенням: запас плати тут не використовується.`)] : [];
  const cav = [...(b.badFam?.[fam] ? [b.badFam[fam]] : []), ...(b.cav || []), ...(b.pa ? [paNote(b.pa, r[4])] : []), ...regionCap];
  $('#why').innerHTML = `<div><h3>${esc(T(UI.whyH))}</h3><ul>${[...new Set(top.why)].map(k => `<li>${esc(T(WHY[k]))}</li>`).join('')}</ul></div>` +
    (cav.length ? `<div class="warn"><h3>${esc(T(UI.watchH))}</h3><ul>${cav.map(c => `<li>${esc(T(c))}</li>`).join('')}</ul></div>` : '');
  const altList = picked ? [fit[0], ...alts.filter(j => j !== fit[0])].slice(0, 3) : alts;
  $('#alts').innerHTML = altList.length ? `<h3>${esc(T(UI.altH))}</h3>` + altList.map(j => `<div class="alt"><div><b>${esc(j.b.name)}</b><p>${esc(T(j.b.note))}</p></div><button class="btn" type="button" data-pick="${esc(j.b.id)}">${esc(T(j === fit[0] && picked ? UI.backTop : UI.use))}</button></div>`).join('') : '';
  const calc = power(b);
  const P = bom(b, fam, calc);
  $('#parts').innerHTML = P.map(([t, d, w, h]) => `<li><b>${esc(T(t))}</b><span>${h ? T(d) : esc(T(d))}</span>${w ? `<em>${esc(T(w))}</em>` : ''}</li>`).join('');
  $('#steps').innerHTML = steps(b, r).map(([t, d]) => `<li><b>${esc(T(t))}</b><span>${T(d)}</span></li>`).join('');
  for (const [id, v] of [['#ma', calc.ma], ['#sun', S.sun], ['#days', S.days]]) if (document.activeElement !== $(id)) { $(id).value = v; markPow(id.slice(1), ''); }
  $('#maNote').textContent = S.ma == null ? T(b.lp ? UI.pow.lowNote : UI.pow.hiNote)(calc.ma) : '';
  $('#sunNote').innerHTML = T(UI.pow.sunSrc);
  const u = { mah: T(L('mAh', 'мА·ч', 'мА·год')), w: T(L('W', 'Вт', 'Вт')) };
  // Solar and base nodes get the battery and panel sizing; carried and mains nodes only how long a charge lasts
  const solarUse = ['solar', 'base'].includes(S.u), own = b.batt === 'in' && b.mah;
  for (const id of ['#sunF', '#daysF', '#sunNote']) $(id).hidden = !solarUse;
  $('#powres').innerHTML = `<div class="row"><span>${esc(T(UI.pow.day))}</span><span class="big">${calc.day.toLocaleString(lang)}<small> ${u.mah}</small></span></div>` +
    (solarUse
      ? `<div class="row"><span>${esc(T(UI.pow.batt))}</span><span class="big">${calc.mah.toLocaleString(lang)}<small> ${u.mah}</small></span></div>` +
        `<div class="row"><span>${esc(T(UI.pow.panel))}</span><span class="big">${String(calc.w).replace('.', lang !== 'en' ? ',' : '.')}<small> ${u.w}</small></span></div>` +
        (own && b.mah < calc.mah ? `<p class="callout warn">${esc(T(UI.pow.small)(b.name, b.mah.toLocaleString(lang), calc.mah.toLocaleString(lang)))}</p>` : '') +
        `<p>${esc(T(UI.pow.cells)(calc.cells))}. ${esc(T(UI.pow.life)(T(UI.pow.days)(calc.life)))}</p><p>${esc(T(UI.pow.assume))}</p>`
      : `<p>${esc(own ? T(UI.pow.charge)(b.name, b.mah.toLocaleString(lang), T(UI.pow.days)(b.mah * 0.8 / calc.ma / 24)) : T(UI.pow.life)(T(UI.pow.days)(calc.life)))}</p><p>${esc(T(UI.pow.assumeBatt))}</p>`);
  $('#powerband').hidden = !['solar', 'base', 'home'].includes(S.u) && !S.m.includes('lp') && S.u !== 'tracker';
  const mhz = x => RH.fmt(x, (String(x).split('.')[1] || '').length); // as many decimals as the region table gives
  window._text = () => [`${T(L('Meshtastic node plan', 'План узла Meshtastic', 'План вузла Meshtastic'))} · ${r[0]} (${mhz(r[1])}–${mhz(r[2])} ${T(L('MHz', 'МГц', 'МГц'))}) · ${T(USES.find(x => x[0] === S.u)[1])}`, '', `${b.name} — ${T(b.ver?.[fam] ?? FAM[fam])}`, `${T(b.pio ? UI.f_pio : UI.f_flash)}: ${b.pio ? b.flash : flashText(b)}`, '', T(UI.partsH) + ':', ...P.map(([t, d, , h], i) => `${i + 1}. ${T(t)} — ${h ? T(d).replace(/<[^>]+>/g, '') : T(d)}`), '', T(UI.stepsH) + ':', ...steps(b, r).map(([t, d], i) => `${i + 1}. ${T(t)}: ${T(d).replace(/<[^>]+>/g, '')}`), '', location.href].join('\n');
  table(top, fit, fam, picked);
  $('#jumpT').textContent = `${T(picked ? UI.yourPick : UI.best)}: ${b.name}`;
  jump();
  save();
}
// A TX power setting of 0 means the region's limit; the radio caps it at pa.max and the amplifier adds pa.gain on top.
// The setting that keeps to the limit is the limit minus the gain; below 1 dBm the board cannot keep to it.
function paNote(pa, lim) {
  const g = pa.gain, out = Math.min(lim, pa.max) + g, set = lim - g, low = 1 + g;
  const lv = pa.level ? T(L(' at the default PA level', ' на уровне PA по умолчанию', ' на рівні PA за замовчуванням')) : '';
  const head = T(L(`The firmware does not take the amplifier's gain off the TX power setting, so${lv} the antenna gets about ${g} dB more than the setting: left at 0, the default, it puts out about ${out} dBm here.`,
    `Прошивка не вычитает усиление усилителя из настройки мощности, поэтому${lv} на антенну уходит примерно на ${g} дБ больше, чем выставлено: при 0, значении по умолчанию, здесь выходит около ${out} дБм.`,
    `Прошивка не віднімає підсилення підсилювача від налаштування потужності, тому${lv} на антену йде приблизно на ${g} дБ більше, ніж виставлено: за 0, значення за замовчуванням, тут виходить близько ${out} дБм.`));
  return T(set >= 1
    ? L(`${head} Set TX power to ${set} dBm: your region's limit, ${lim} dBm, minus ${g} dB.`,
      `${head} Ставьте мощность ${set} дБм: лимит региона, ${lim} дБм, минус ${g} дБ.`,
      `${head} Ставте потужність ${set} дБм: ліміт регіону, ${lim} дБм, мінус ${g} дБ.`)
    : L(`${head} Even at the lowest setting, 1 dBm, it puts out about ${low} dBm, above your region's limit of ${lim} dBm: this board cannot keep to that limit.`,
      `${head} Даже при самой низкой настройке, 1 дБм, выходит около ${low} дБм, больше лимита региона в ${lim} дБм: в него эта плата не укладывается.`,
      `${head} Навіть за найнижчого налаштування, 1 дБм, виходить близько ${low} дБм, більше за ліміт регіону в ${lim} дБм: у нього ця плата не вкладається.`));
}

function jump() { const r = $('#out').getBoundingClientRect(); $('#jump').hidden = !$('#jumpT').textContent || r.top < innerHeight - 60; }
addEventListener('scroll', jump, { passive: true });
const toOut = () => $('#out').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
$('#jump').addEventListener('click', e => { e.preventDefault(); toOut(); });
function table(top, fit, fam, picked = false) {
  const th = T(UI.th), q = ($('#q').value || '').trim().toLowerCase();
  const rows = ranked.filter(j => !q || [j.b.name, T(byFam(j.b.chip, fam)), j.b.mcu, j.b.flash, ...j.b.bands.map(famShort), T(UI.kind[j.b.kind])].join(' ').toLowerCase().includes(q));
  const status = j => j === top ? T(picked ? UI.yourPick : UI.topPick) : picked && j === fit[0] ? T(UI.topPick) : j.out.length ? UI.out[j.out[0][0]][lang](fam) : j.s < MIN_FIT ? T(UI.poor) : fit.indexOf(j) > 0 && fit.indexOf(j) < 4 ? T(UI.alt) : T(UI.fits);
  $('#tbl').innerHTML = `<thead><tr>${th.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` + rows.map(j => {
    const b = j.b;
    return `<tr${j === top ? ' class="pick"' : ''}><td>${esc(b.name)}</td><td>${esc(T(UI.kind[b.kind]))}</td><td>${esc(T(byFam(b.chip, fam)))} · ${esc(b.mcu)}</td><td>${esc(b.bands.map(famShort).join(', '))}</td><td>${esc(T(UI.gps[b.gps]))}</td><td>${esc(T(UI.screen[b.screen]))}${b.kbd ? ' + ⌨' : ''}</td><td>${esc(T(b.battNote))}</td><td>${b.pio ? `<code>${esc(b.flash)}</code>` : flashHtml(b, lang)}</td><td${j.out.length ? ' class="no"' : ''}>${esc(status(j))}</td></tr>`;
  }).join('') + '</tbody>';
}

// ---- controls ----
// The use and build questions are radio groups: only the checked option is a Tab stop, arrow keys move and select
function opts(el, list, key) {
  $(el).innerHTML = list.map(([v, t, d]) => `<button type="button" class="opt" role="radio" id="${key}-${v}" data-v="${v}" aria-checked="${S[key] === v}" tabindex="${S[key] === v ? 0 : -1}"><b>${esc(T(t))}</b><small>${esc(T(d))}</small></button>`).join('');
}
function choose(el, key, v) {
  S[key] = v; S.pick = null;
  $(el).querySelectorAll('.opt').forEach(x => { const on = x.dataset.v === v; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
  render();
}
function build() {
  $('#region').innerHTML = REGIONS.map(r => `<option value="${r[0]}"${r[0] === S.r ? ' selected' : ''}>${r[0]} — ${esc(T(r[6]))}</option>`).join('');
  opts('#use', USES, 'u'); opts('#build', BUILDS, 'b');
  $('#musts').innerHTML = MUSTS.map(([v, t]) => `<label for="m-${v}"><input type="checkbox" id="m-${v}" value="${v}"${S.m.includes(v) ? ' checked' : ''}>${esc(T(t))}</label>`).join('');
}
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i]').forEach(e => { const v = UI[e.dataset.i]; if (v) e.textContent = T(v); });
  document.querySelectorAll('[data-ip]').forEach(e => e.placeholder = T(UI[e.dataset.ip]));
  document.querySelectorAll('[data-il]').forEach(e => { const v = UI[e.dataset.il]; if (v) e.setAttribute('aria-label', T(v)); });
  build(); render();
}
$('#region').addEventListener('change', e => { S.r = e.target.value; S.pick = null; render(); });
for (const [el, key, list] of [['#use', 'u', USES], ['#build', 'b', BUILDS]]) {
  $(el).addEventListener('click', e => { const o = e.target.closest('.opt'); if (o) choose(el, key, o.dataset.v); });
  $(el).addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return;
    e.preventDefault();
    const v = list[(list.findIndex(x => x[0] === S[key]) + step + list.length) % list.length][0];
    choose(el, key, v); $(`#${key}-${v}`).focus();
  });
}
$('#musts').addEventListener('change', () => { S.m = [...$('#musts').querySelectorAll('input:checked')].map(i => i.value); S.pick = null; render(); });
$('#why').addEventListener('click', e => { const p = e.target.closest('[data-build]'); if (p) choose('#build', 'b', p.dataset.build); });
$('#alts').addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (!p) return; S.pick = p.dataset.pick; render();
  // render() rebuilds the button that had the focus: hand it to the plan, which now shows the pick.
  $('#out').focus({ preventScroll: true }); toOut(); });
// The power fields' limits, as in body.html; a value outside them is marked and the result keeps the last good one
const PLIM = { ma: [1, 2000, false], sun: [0.1, 12, false], days: [1, 14, true] };
function markPow(key, msg) {
  if (msg) $('#' + key).setAttribute('aria-invalid', 'true'); else $('#' + key).removeAttribute('aria-invalid');
  $('#' + key + 'Err').textContent = msg; $('#' + key + 'Err').hidden = !msg;
}
for (const [id, key] of [['#ma', 'ma'], ['#sun', 'sun'], ['#days', 'days']]) $(id).addEventListener('input', e => {
  const raw = e.target.value, v = +raw, [lo, hi, whole] = PLIM[key];
  if (raw === '' || !isFinite(v) || v < lo || v > hi || (whole && !Number.isInteger(v))) {
    const n = x => String(x).replace('.', lang !== 'en' ? ',' : '.');
    markPow(key, T(UI.pow.bad)(n(lo), n(hi), whole)); return;
  }
  markPow(key, ''); S[key] = v; render();
});
$('#q').addEventListener('input', () => render());
RH.onLang(() => { lang = RH.lang; applyLang(); });
$('#copy').addEventListener('click', async () => {
  const txt = window._text ? window._text() : '';
  try { await navigator.clipboard.writeText(txt); $('#copied').textContent = T(UI.copied); $('#fallback').hidden = true; }
  catch (e) { $('#fallback').hidden = false; $('#fallback').value = txt; $('#fallback').select(); $('#copied').textContent = T(UI.copyFail); }
});
load(); applyLang();
// A planner link opened while the page is open changes only the address: read it again (save() uses replaceState, which does not fire this).
addEventListener('hashchange', () => { load(); build(); render(); });

}
