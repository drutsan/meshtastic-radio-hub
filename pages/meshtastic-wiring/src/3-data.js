// ---- boards, modules and builds ----
// Pin numbers come from 2-pins.js (generated from the firmware). This file only says how each board labels
// its pins, what each radio module needs, and which firmware build pairs with which board and modules.

// Raspberry Pi 40-pin header: BCM GPIO -> physical pin (same on every 40-pin Pi).
const PI_HEADER = { 2: 3, 3: 5, 4: 7, 14: 8, 15: 10, 17: 11, 18: 12, 27: 13, 22: 15, 23: 16, 24: 18, 10: 19, 9: 21, 25: 22, 11: 23,
  8: 24, 7: 26, 0: 27, 1: 28, 5: 29, 6: 31, 12: 32, 13: 33, 19: 35, 16: 36, 26: 37, 20: 38, 21: 40 };
const PI_POWER = { 1: '3V3', 17: '3V3', 2: '5V', 4: '5V', 6: 'GND', 9: 'GND', 14: 'GND', 20: 'GND', 25: 'GND', 30: 'GND', 34: 'GND', 39: 'GND' };
// Raspberry Pi Pico, Pico W, Pico 2, Pico 2 W: GPn -> physical pin.
const PICO_PHYS = { 0: 1, 1: 2, 2: 4, 3: 5, 4: 6, 5: 7, 6: 9, 7: 10, 8: 11, 9: 12, 10: 14, 11: 15, 12: 16, 13: 17, 14: 19, 15: 20,
  16: 21, 17: 22, 18: 24, 19: 25, 20: 26, 21: 27, 22: 29, 26: 31, 27: 32, 28: 34 };
// Seeed XIAO RP2040 / RP2350: GPIO -> Dn printed on the board.
const XIAO_RP2040 = { 26: 0, 27: 1, 28: 2, 29: 3, 6: 4, 7: 5, 0: 6, 1: 7, 2: 8, 4: 9, 3: 10 };
const XIAO_RP2350 = { 26: 0, 27: 1, 28: 2, 5: 3, 6: 4, 7: 5, 0: 6, 1: 7, 2: 8, 4: 9, 3: 10 };

// Lilka v2 extension header J2: GPIO -> pin (single row of 12; pins 1, 12 GND and 2, 11 3V3).
const LILKA_PIN = { 44: 3, 43: 4, 48: 5, 47: 6, 21: 7, 14: 8, 13: 9, 12: 10 };

// A pin on a numbered header, in each language: 'GPIO 21 · pin 40', or 'GND · pin 1 or 12' when any of them will do.
// pins keeps the physical pin numbers for the header diagram and the picture.
const PIN = L('pin', 'вывод', 'вивід'), OR = L('or', 'или', 'або');
const phys = (name, ...pins) => {
  const say = l => `${name} · ${PIN[l]} ${pins.join(` ${OR[l]} `)}`;
  return Object.assign(L(say('en'), say('ru'), say('uk')), { pins });
};
const nrfP = n => `P${n >> 5}.${String(n & 31).padStart(2, '0')}`;
const gpio = n => `GPIO ${n}`;
const xiaoD = map => n => (n in map ? `D${map[n]}` : null);

// label(n): what is printed next to the pin, or null when the pin is not on the board's edge.
// pwr: where module power comes from. warn: pins with a catch on this board.
const MCUS = {
  promicro: {
    name: L('Pro Micro nRF52840 (nice!nano clone, SuperMini)', 'Pro Micro nRF52840 (клон nice!nano, он же SuperMini)', 'Pro Micro nRF52840 (клон nice!nano, він же SuperMini)'), label: nrfP,
    pwr: { batt: 'B+', v5: null, v3: 'VCC', gnd: 'GND' },
    notes: [L('The VCC pin is switched by P0.13; the firmware turns it on at boot.', 'Вывод VCC включается через P0.13; прошивка включает его при старте.', 'Вивід VCC вмикається через P0.13; прошивка вмикає його під час старту.'),
      L('Flash it like other nRF52 boards: double-press reset, then copy the .uf2 file to the USB drive that appears.', 'Прошивается как другие nRF52: дважды нажмите reset и скопируйте файл .uf2 на появившийся USB-диск.', 'Прошивається як інші nRF52: двічі натисніть reset і скопіюйте файл .uf2 на USB-диск, що з’явиться.')],
  },
  xiao_nrf: {
    name: 'Seeed XIAO nRF52840', label: n => (n <= 10 ? `D${n}` : null),
    pwr: { batt: L('BAT+ pad (underside)', 'площадка BAT+ (снизу)', 'площадка BAT+ (знизу)'), v5: '5V', v3: '3V3', gnd: 'GND' },
    notes: [L('The battery solders to the BAT+ and BAT− pads underneath; the board charges it from USB.', 'Аккумулятор паяется к площадкам BAT+ и BAT− снизу; плата заряжает его от USB.', 'Акумулятор припаюється до площадок BAT+ і BAT− знизу; плата заряджає його від USB.')],
  },
  esp32s3: {
    name: 'ESP32-S3 DevKit', label: gpio,
    pwr: { batt: null, v5: '5V', v3: '3V3', gnd: 'GND' },
    warn: [
      { pins: [43, 44], text: L('GPIO 43 and 44 are UART0, wired to the USB-serial chip on most DevKits; a GPS here can clash with it. Use the board\'s native USB port.', 'GPIO 43 и 44 — это UART0, на большинстве DevKit к ним подключён USB-UART чип; GPS на этих выводах может с ним конфликтовать. Подключайтесь к нативному USB-порту платы.', 'GPIO 43 і 44 — це UART0, на більшості DevKit до них під’єднано чип USB-UART; GPS на цих виводах може з ним конфліктувати. Під’єднуйтеся до нативного USB-порту плати.') },
      { pins: [0], text: L('GPIO 0 is the BOOT button already on the DevKit; no extra button is needed.', 'GPIO 0 — это кнопка BOOT, которая уже есть на DevKit; отдельная кнопка не нужна.', 'GPIO 0 — це кнопка BOOT, яка вже є на DevKit; окрема кнопка не потрібна.') },
      { pins: [48], text: L('Many ESP32-S3 DevKits drive an on-board RGB LED from GPIO 48. If the radio is not found, disconnect the LED (some boards have an RGB solder jumper).', 'На многих ESP32-S3 DevKit от GPIO 48 работает RGB-светодиод. Если радио не находится, отключите светодиод (на некоторых платах для этого есть перемычка RGB).', 'На багатьох ESP32-S3 DevKit від GPIO 48 працює RGB-світлодіод. Якщо радіо не знайдено, від’єднайте світлодіод (на деяких платах для цього є перемичка RGB).') },
      { pins: [38], text: L('On the ESP32-S3-DevKitC-1 v1.1 GPIO 38 drives the on-board RGB LED (earlier boards use GPIO 48), so the LED will flicker with the radio signal on this pin.', 'На ESP32-S3-DevKitC-1 v1.1 встроенный RGB-светодиод работает от GPIO 38 (на ранних платах — от GPIO 48), поэтому он будет мигать в такт сигналу радио на этом выводе.', 'На ESP32-S3-DevKitC-1 v1.1 вбудований RGB-світлодіод працює від GPIO 38 (на ранніх платах — від GPIO 48), тому він блиматиме в такт сигналу радіо на цьому виводі.') },
      { pins: [19, 20], text: L('GPIO 19 and 20 are the USB data lines.', 'GPIO 19 и 20 — линии данных USB.', 'GPIO 19 і 20 — лінії даних USB.') },
      { pins: [33, 34, 35, 36, 37], text: L('GPIO 33–37 belong to the octal PSRAM on R8 modules (N8R8, N16R8).', 'GPIO 33–37 заняты восьмибитной PSRAM на модулях R8 (N8R8, N16R8).', 'GPIO 33–37 зайняті восьмибітною PSRAM на модулях R8 (N8R8, N16R8).') },
    ],
  },
  lilka: {
    name: L('Lilka (ESP32-S3)', 'Лилка (ESP32-S3)', 'Лілка (ESP32-S3)'), label: n => (n in LILKA_PIN ? phys(`GPIO ${n}`, LILKA_PIN[n]) : null),
    pwr: { batt: null, v5: null, v3: phys('3V3', 2, 11), gnd: phys('GND', 1, 12) },
    notes: [L('Lilka is a Ukrainian open-source DIY game console; the module wires to its extension header.', 'Лилка — украинская открытая самодельная игровая консоль; модуль подключается к её разъёму расширения.', 'Лілка — українська відкрита саморобна ігрова консоль; модуль під’єднується до її роз’єму розширення.')],
  },
  esp32: {
    name: 'ESP32 DevKit (ESP32-WROOM-32)', label: gpio,
    pwr: { batt: null, v5: 'VIN / 5V', v3: '3V3', gnd: 'GND' },
    warn: [
      { pins: [0], text: L('GPIO 0 is the BOOT button already on the DevKit; no extra button is needed.', 'GPIO 0 — это кнопка BOOT, которая уже есть на DevKit; отдельная кнопка не нужна.', 'GPIO 0 — це кнопка BOOT, яка вже є на DevKit; окрема кнопка не потрібна.') },
      { pins: [34, 35, 36, 37, 38, 39], text: L('GPIO 34–39 are inputs only and have no internal pull-up: a button here needs a 10 kΩ resistor to 3.3 V.', 'GPIO 34–39 работают только на вход и без внутренней подтяжки: кнопке на них нужен резистор 10 кОм к 3,3 В.', 'GPIO 34–39 працюють лише на вхід і без внутрішньої підтяжки: кнопці на них потрібен резистор 10 кОм до 3,3 В.') },
      { pins: [12], text: L('GPIO 12 sets the flash voltage at power-up and must be low then. If the board will not boot with the GPS connected, this is why.', 'GPIO 12 при включении задаёт напряжение флеш-памяти и должен быть в низком уровне. Если плата не загружается с подключённым GPS, причина в этом.', 'GPIO 12 під час увімкнення задає напругу флеш-пам’яті й має бути на низькому рівні. Якщо плата не завантажується з під’єднаним GPS, причина в цьому.') },
      { pins: [6, 7, 8, 9, 10, 11], text: L('GPIO 6–11 belong to the flash chip.', 'GPIO 6–11 заняты флеш-памятью.', 'GPIO 6–11 зайняті флеш-пам’яттю.') },
    ],
  },
  pico: {
    name: 'Raspberry Pi Pico / Pico W / Pico 2 / Pico 2 W', label: n => (n in PICO_PHYS ? phys(`GP${n}`, PICO_PHYS[n]) : null),
    pwr: { batt: null, v5: phys('VSYS', 39), v3: phys('3V3(OUT)', 36), gnd: phys('GND', 38) },
    notes: [L('Flash it by holding BOOTSEL while plugging in USB, then copy the .uf2 file to the drive that appears.', 'Прошивка: держите BOOTSEL при подключении USB и скопируйте файл .uf2 на появившийся диск.', 'Прошивка: тримайте BOOTSEL під час під’єднання USB і скопіюйте файл .uf2 на диск, що з’явиться.')],
  },
  xiao_rp2040: {
    name: 'Seeed XIAO RP2040', label: xiaoD(XIAO_RP2040),
    pwr: { batt: null, v5: '5V', v3: '3V3', gnd: 'GND' },
  },
  xiao_rp2350: {
    name: 'Seeed XIAO RP2350', label: xiaoD(XIAO_RP2350),
    pwr: { batt: null, v5: '5V', v3: '3V3', gnd: 'GND' },
  },
  rpi: {
    name: L('Raspberry Pi (40-pin header)', 'Raspberry Pi (разъём на 40 выводов)', 'Raspberry Pi (роз’єм на 40 виводів)'), label: n => (n in PI_HEADER ? phys(`GPIO ${n}`, PI_HEADER[n]) : null),
    pwr: { batt: null, v5: phys('5V', 2), v3: phys('3V3', 1), gnd: phys('GND', 6) },
    notes: [L('Enable SPI first: sudo raspi-config → Interface Options → SPI.', 'Сначала включите SPI: sudo raspi-config → Interface Options → SPI.', 'Спочатку увімкніть SPI: sudo raspi-config → Interface Options → SPI.')],
  },
};

// E22 M30S/M33S footprint pad numbers (variants/nrf52840/diy/xiao_ble/README.md, Ebyte pin table).
const M30S_PADS = { NSS: 19, SCK: 18, MOSI: 17, MISO: 16, NRST: 15, BUSY: 14, DIO1: 13, TXEN: 7, RXEN: 6 };

// fam: driver family. sw: RF switch — ext (TXEN/RXEN pins), ext_inv (the same pins with the opposite meaning: RXEN high
// transmits, TXEN high receives), int (inside the module), wio (DIO2–TXEN inside, RXEN on RF_SW), hat (plugs on, no wiring). hi: 1 W class, needs battery or 5 V. Capabilities follow the firmware's module table
// (variants/nrf52840/diy/nrf52_promicro_diy_tcxo/readme.md) and the makers' datasheets.
const MODULES = {
  e22_900m30s: { name: 'Ebyte E22-900M30S', chip: 'SX1262', fam: 'sx126x', band: '850–930 MHz', dbm: 30, tcxo: true, sw: 'ext', hi: true, pads: M30S_PADS },
  e22_400m30s: { name: 'Ebyte E22-400M30S', chip: 'SX1268', fam: 'sx126x', band: '410–493 MHz', dbm: 30, tcxo: true, sw: 'ext', hi: true, pads: M30S_PADS },
  e22_900m33s: { name: 'Ebyte E22-900M33S', chip: 'SX1262', fam: 'sx126x', band: '850–930 MHz', dbm: 33, tcxo: true, sw: 'ext', hi: true, pads: M30S_PADS, max8: true },
  e22_900m22s: { name: 'Ebyte E22-900M22S', chip: 'SX1262', fam: 'sx126x', band: '850–930 MHz', dbm: 22, tcxo: true, sw: 'ext', hi: false },
  e22_400m22s: { name: 'Ebyte E22-400M22S', chip: 'SX1268', fam: 'sx126x', band: '410–493 MHz', dbm: 22, tcxo: true, sw: 'ext', hi: false },
  e220_900m22s: { name: 'Ebyte E220-900M22S', chip: 'LLCC68', fam: 'sx126x', band: '850–930 MHz', dbm: 22, tcxo: false, sw: 'ext', hi: false,
    // Semtech LLCC68: SF7–9 at 125 kHz, SF7–10 at 250 kHz, SF7–11 at 500 kHz; RadioLib's LLCC68 class refuses the rest.
    warns: [L('LLCC68 chip: Semtech rates it only up to SF9 at 125 kHz, SF10 at 250 kHz and SF11 at 500 kHz. If the firmware detects it as an LLCC68, LongFast (the default preset), LongModerate, LongSlow, LiteSlow and the Narrow and Tiny presets fail with Critical Error #3; MediumSlow, MediumFast, LiteFast, LongTurbo and the Short presets work. Some E220s report themselves as an SX1262 and run LongFast anyway, but for a LongFast mesh an E22-900M22S is the safe choice.', 'Чип LLCC68: по данным Semtech он работает только до SF9 при 125 кГц, SF10 при 250 кГц и SF11 при 500 кГц. Если прошивка определит его как LLCC68, пресеты LongFast (пресет по умолчанию), LongModerate, LongSlow, LiteSlow, а также Narrow и Tiny не запустятся (Critical Error #3); MediumSlow, MediumFast, LiteFast, LongTurbo и пресеты Short работают. Некоторые E220 представляются как SX1262 и всё же работают на LongFast, но для сети на LongFast надёжнее взять E22-900M22S.', 'Чип LLCC68: за даними Semtech він працює лише до SF9 на 125 кГц, SF10 на 250 кГц і SF11 на 500 кГц. Якщо прошивка визначить його як LLCC68, пресети LongFast (пресет за замовчуванням), LongModerate, LongSlow, LiteSlow, а також Narrow і Tiny не запустяться (Critical Error #3); MediumSlow, MediumFast, LiteFast, LongTurbo і пресети Short працюють. Деякі E220 представляються як SX1262 і все ж працюють на LongFast, але для мережі на LongFast надійніше взяти E22-900M22S.')] },
  ra01sh: { name: 'AI-Thinker Ra-01SH', chip: 'SX1262', fam: 'sx126x', band: '868/915 MHz', dbm: 22, tcxo: false, sw: 'int', hi: false },
  htra62: { name: 'Heltec HT-RA62', chip: 'SX1262', fam: 'sx126x', band: '868/915 MHz', dbm: 22, tcxo: true, sw: 'int', hi: false },
  lora1262: { name: 'NiceRF LoRa1262', chip: 'SX1262', fam: 'sx126x', band: '868/915 MHz', dbm: 22, tcxo: true, sw: 'int', hi: false },
  // Waveshare Core1262 wiki: 'RXEN high level, TXEN low level, SX1262 is in transmitting mode'; 'DIO2 is connected to RXEN'.
  core1262: { name: 'Waveshare Core1262-HF', chip: 'SX1262', fam: 'sx126x', band: '850–930 MHz', dbm: 22, tcxo: true, sw: 'ext_inv', hi: false,
    notes: [L('Waveshare documents this module\'s RF switch the other way round from an E22: RXEN high selects transmit and TXEN high selects receive, so the wiring here swaps them (Waveshare Core1262 wiki).', 'По документации Waveshare ВЧ-ключ этого модуля работает наоборот по сравнению с E22: высокий уровень на RXEN включает передачу, а на TXEN — приём, поэтому здесь они поменяны местами (вики Waveshare Core1262).', 'За документацією Waveshare ВЧ-ключ цього модуля працює навпаки порівняно з E22: високий рівень на RXEN вмикає передачу, а на TXEN — прийом, тому тут їх поміняно місцями (вікі Waveshare Core1262).')],
    warns: [L('One reading of its schematic disagrees with the wiki. Test the range against a second node before you rely on it: if it reaches only a few metres, swap the two pads, so the DIO2 link (or the transmit pin) goes to TXEN and the receive pin to RXEN.', 'При одном из прочтений схема модуля расходится с вики. Проверьте дальность со вторым узлом, прежде чем полагаться на модуль: если связь есть только на несколько метров, поменяйте две площадки местами, чтобы перемычка с DIO2 (или вывод передачи) шла на TXEN, а вывод приёма — на RXEN.', 'Одне прочитання його схеми з вікі не узгоджується. Перевірте дальність із другим вузлом, перш ніж на неї покладатися: якщо зв’язок є лише на кілька метрів, поміняйте дві площадки місцями, щоб перемичка з DIO2 (або вивід передачі) йшла на TXEN, а вивід прийому — на RXEN.')] },
  wio_sx1262: { name: 'Seeed Wio-SX1262', chip: 'SX1262', fam: 'sx126x', band: '862–930 MHz', dbm: 22, tcxo: true, sw: 'wio', hi: false,
    notes: [L('Its RXEN is the pin marked RF_SW; DIO2 and TXEN are linked inside the module.', 'Его RXEN — вывод с пометкой RF_SW; DIO2 и TXEN соединены внутри модуля.', 'Його RXEN — вивід із позначкою RF_SW; DIO2 і TXEN з’єднані всередині модуля.')] },
  ra02: { name: 'AI-Thinker Ra-02', chip: 'SX1278', fam: 'sx127x', band: '410–525 MHz', dbm: 18, tcxo: false, sw: 'int', hi: false,
    notes: [L('SX1278: older chip, 433 MHz band only.', 'SX1278: старый чип, только диапазон 433 МГц.', 'SX1278: старий чип, лише діапазон 433 МГц.')] },
  rfm95: { name: 'HopeRF RFM95W', chip: 'SX1276', fam: 'sx127x', band: '868/915 MHz', dbm: 20, tcxo: false, sw: 'int', hi: false,
    notes: [L('SX1276: older chip; the firmware\'s module table lists it as untested on this build.', 'SX1276: старый чип; в таблице модулей прошивки он отмечен как непроверенный на этой сборке.', 'SX1276: старий чип; у таблиці модулів прошивки він позначений як неперевірений на цій збірці.')] },
  e80: { name: 'Ebyte E80-900M2213S', chip: 'LR1121', fam: 'lr11x0', band: 'sub-GHz + 2.4 GHz', dbm: 22, tcxo: true, sw: 'int', hi: false,
    notes: [L('LR1121: the default LR1121 module of this build. Another LR1121 module needs its own build flag (see the variant\'s readme).', 'LR1121: модуль LR1121 по умолчанию для этой сборки. Другому модулю LR1121 нужен свой флаг сборки (см. readme варианта).', 'LR1121: типовий модуль LR1121 для цієї збірки. Іншому модулю LR1121 потрібен свій прапорець збірки (див. readme варіанта).')] },
  e22p_868m30s: { name: 'Ebyte E22P-868M30S', chip: 'SX1262', fam: 'sx126x', band: '868 MHz', dbm: 30, tcxo: true, sw: 'rfen', hi: true, pads: M30S_PADS,
    notes: [L('E22P: the newer E22. Pad 6 is EN (RF enable), which must stay high in both receive and transmit; pad 7 T/R CTRL picks transmit or receive and is not linked to DIO2 inside. Supply 3.3–5.25 V (Ebyte E22P datasheet v1.3).', 'E22P — новая версия E22. Площадка 6 — это EN (включение радиотракта), на ней должен быть высокий уровень и на приём, и на передачу; площадка 7 T/R CTRL выбирает передачу или приём и внутри с DIO2 не соединена. Питание 3,3–5,25 В (даташит Ebyte E22P v1.3).', 'E22P — нова версія E22. Площадка 6 — це EN (увімкнення радіотракту), на ній має бути високий рівень і на прийом, і на передачу; площадка 7 T/R CTRL вибирає передачу або прийом і всередині з DIO2 не з’єднана. Живлення 3,3–5,25 В (даташит Ebyte E22P v1.3).')] },
  ws_pico_hat: { name: 'Waveshare Pico-LoRa-SX1262 (HAT)', chip: 'SX1262', fam: 'sx126x', band: '868/915 MHz', dbm: 22, tcxo: true, sw: 'hat', hi: false },
};

// Radio signals in wiring order and the macros that carry them, first defined one wins.
const SIGNALS = {
  sx126x: [
    ['NSS', ['SX126X_CS', 'LORA_CS']], ['SCK', ['LORA_SCK', 'SX126X_SCK', 'PIN_SPI_SCK']], ['MOSI', ['LORA_MOSI', 'SX126X_MOSI', 'PIN_SPI_MOSI']],
    ['MISO', ['LORA_MISO', 'SX126X_MISO', 'PIN_SPI_MISO']], ['NRST', ['SX126X_RESET', 'LORA_RESET']], ['BUSY', ['SX126X_BUSY']],
    ['DIO1', ['SX126X_DIO1', 'LORA_DIO1']], ['TXEN', ['SX126X_TXEN']], ['RXEN', ['SX126X_RXEN']],
  ],
  sx127x: [
    ['NSS', ['LORA_CS']], ['SCK', ['LORA_SCK', 'PIN_SPI_SCK']], ['MOSI', ['LORA_MOSI', 'PIN_SPI_MOSI']], ['MISO', ['LORA_MISO', 'PIN_SPI_MISO']],
    ['RESET', ['LORA_RESET']], ['DIO0', ['LORA_DIO0']], ['DIO1', ['LORA_DIO1']],
  ],
  lr11x0: [
    ['NSS', ['LR1121_SPI_NSS_PIN']], ['SCK', ['LR1121_SPI_SCK_PIN']], ['MOSI', ['LR1121_SPI_MOSI_PIN']], ['MISO', ['LR1121_SPI_MISO_PIN']],
    ['NRESET', ['LR1121_NRESET_PIN']], ['BUSY', ['LR1121_BUSY_PIN']], ['DIO9', ['LR1121_IRQ_PIN']],
  ],
};
// meshtasticd config keys for the same signals (bin/config.d).
const PI_KEYS = [['NSS', 'CS'], ['DIO1', 'IRQ'], ['BUSY', 'Busy'], ['NRST', 'Reset'], ['TXEN', 'TXen'], ['RXEN', 'RXen']];
const PI_SPI0 = [['SCK', 11], ['MOSI', 10], ['MISO', 9]];

// Optional parts: wire name on the part, the macros, and the direction note.
const EXTRAS = {
  oled: { name: L('OLED screen (I2C, SSD1306 or SH1106)', 'OLED-экран (I2C, SSD1306 или SH1106)', 'OLED-екран (I2C, SSD1306 або SH1106)'), v: 'v3',
    sigs: [['SDA', ['I2C_SDA', 'PIN_WIRE_SDA']], ['SCL', ['I2C_SCL', 'PIN_WIRE_SCL']]] },
  gps: { name: L('GPS module (UART, 3.3 V)', 'GPS-модуль (UART, 3,3 В)', 'Модуль GPS (UART, 3,3 В)'), v: 'v3',
    sigs: [['TX', ['GPS_RX_PIN'], L('GPS sends, board receives', 'GPS передаёт, плата принимает', 'GPS передає, плата приймає')], ['RX', ['GPS_TX_PIN'], L('board sends, GPS receives', 'плата передаёт, GPS принимает', 'плата передає, GPS приймає')],
      ['EN', ['PIN_GPS_EN'], L('power switch, if your module has one', 'включение, если у модуля есть такой вывод', 'увімкнення, якщо модуль має такий вивід'), true]] },
  button: { name: L('User button (to GND)', 'Кнопка (на GND)', 'Кнопка (до GND)'), sigs: [['BTN', ['BUTTON_PIN'], L('one leg here, the other to GND', 'один вывод сюда, второй на GND', 'один вивід сюди, другий на GND')]] },
  buzzer: { name: L('Buzzer', 'Пищалка', 'Пищалка'), sigs: [['+', ['PIN_BUZZER'], L('buzzer +; its − goes to GND', 'плюс пищалки; минус на GND', 'плюс пищалки; мінус на GND')]] },
  eth: { name: L('W5500 Ethernet module', 'Модуль Ethernet W5500', 'Ethernet-модуль W5500'), v: 'v3',
    sigs: [['CS', ['PIN_ETHERNET_SS']], ['SCK', ['ETH_SPI0_SCK']], ['MOSI', ['ETH_SPI0_MOSI']], ['MISO', ['ETH_SPI0_MISO']], ['RST', ['PIN_ETHERNET_RESET']]] },
};

const SX126X_ALL = ['e22_900m30s', 'e22_400m30s', 'e22_900m33s', 'e22_900m22s', 'e22_400m22s', 'ra01sh', 'htra62', 'lora1262', 'core1262', 'wio_sx1262'];
const E22S = ['e22_900m30s', 'e22_400m30s', 'e22_900m33s', 'e22_900m22s', 'e22_400m22s'];
const PICO_MODS = ['ws_pico_hat', 'htra62', 'ra01sh', 'lora1262', 'e22_900m30s'];

// group: board family in the picker. env: PlatformIO env (pins from 2-pins.js); pi: meshtasticd config (PICONF).
const BUILDS = {
  promicro: { group: 'nrf52', env: 'nrf52_promicro_diy_tcxo', mcu: 'promicro', name: L('Pro Micro nRF52840 + module', 'Pro Micro nRF52840 + модуль', 'Pro Micro nRF52840 + радіомодуль'),
    modules: [...SX126X_ALL, 'e220_900m22s', 'ra02', 'rfm95', 'e80'] },
  xiao_e22_30s: { group: 'nrf52', env: 'seeed_xiao_nrf52840_e22_900m30s', mcu: 'xiao_nrf', name: L('XIAO nRF52840 + E22-900M30S', 'XIAO nRF52840 + E22-900M30S', 'XIAO nRF52840 + E22-900M30S'), modules: ['e22_900m30s'] },
  xiao_e22_33s: { group: 'nrf52', env: 'seeed_xiao_nrf52840_e22_900m33s', mcu: 'xiao_nrf', name: L('XIAO nRF52840 + E22-900M33S', 'XIAO nRF52840 + E22-900M33S', 'XIAO nRF52840 + E22-900M33S'), modules: ['e22_900m33s'], caps8: true },
  xiao_ble: { group: 'nrf52', env: 'xiao_ble', mcu: 'xiao_nrf', name: L('XIAO nRF52840 + E22 (older pinout)', 'XIAO nRF52840 + E22 (старая разводка)', 'XIAO nRF52840 + E22 (стара розводка)'), modules: ['e22_900m30s', 'e22_900m22s'] },
  ebyte_s3: { group: 'esp32s3', env: 'EBYTE_ESP32-S3', mcu: 'esp32s3', name: L('ESP32-S3 DevKit + module (EBYTE_ESP32-S3 build)', 'ESP32-S3 DevKit + модуль (сборка EBYTE_ESP32-S3)', 'ESP32-S3 DevKit + модуль (збірка EBYTE_ESP32-S3)'), modules: SX126X_ALL },
  tenergy: { group: 'esp32s3', env: 't-energy-s3_e22', mcu: 'esp32s3', name: L('ESP32-S3 DevKit + E22 (T-Energy-S3 E22 build)', 'ESP32-S3 DevKit + E22 (сборка T-Energy-S3 E22)', 'ESP32-S3 DevKit + E22 (збірка T-Energy-S3 E22)'), modules: E22S,
    // Its platformio.ini sets board_upload.flash_size = 16MB, default_16MB.csv and memory_type qio_opi.
    warns: [L('Made for the LILYGO T-Energy-S3 with an E22. The build expects an ESP32-S3 with 16 MB flash and octal PSRAM (a DevKitC-1 N16R8, for example); on a 4 or 8 MB DevKit it boot-loops, so use the EBYTE_ESP32-S3 build there.', 'Сделана для LILYGO T-Energy-S3 с E22. Сборка рассчитана на ESP32-S3 с 16 МБ флеш-памяти и восьмибитной PSRAM (например, DevKitC-1 N16R8); на DevKit с 4 или 8 МБ плата будет постоянно перезагружаться, поэтому для неё берите сборку EBYTE_ESP32-S3.', 'Зроблена для LILYGO T-Energy-S3 з E22. Збірка розрахована на ESP32-S3 з 16 МБ флеш-пам’яті й восьмибітною PSRAM (наприклад, DevKitC-1 N16R8); на DevKit з 4 або 8 МБ плата постійно перезавантажуватиметься, тому для неї беріть збірку EBYTE_ESP32-S3.')] },
  lilka: { group: 'esp32s3', env: 'lilka', mcu: 'lilka', name: L('Lilka console + module', 'Консоль Лилка + модуль', 'Консоль Лілка + радіомодуль'), modules: SX126X_ALL },
  diy_v1: { group: 'esp32', env: 'meshtastic-diy-v1', mcu: 'esp32', name: L('ESP32 DevKit + module (DIY V1 build)', 'ESP32 DevKit + модуль (сборка DIY V1)', 'ESP32 DevKit + модуль (збірка DIY V1)'),
    // No Ra-01SH / HT-RA62: they switch to transmit with DIO2, and the DIY builds do not drive DIO2.
    modules: [...E22S, 'e220_900m22s', 'ra02', 'rfm95'],
    extNote: L('DIY V1 drives TXEN only; its source says defining RXEN broke switching on the E22-900M30S. For a new build use DIY V1.1, which drives TXEN on GPIO 13 and RXEN on GPIO 14.', 'DIY V1 управляет только TXEN; в её исходниках сказано, что объявление RXEN ломало переключение на E22-900M30S. Для новой сборки берите DIY V1.1: там TXEN на GPIO 13 и RXEN на GPIO 14.', 'DIY V1 керує лише TXEN; у її вихідному коді сказано, що оголошення RXEN ламало перемикання на E22-900M30S. Для нової збірки беріть DIY V1.1: там TXEN на GPIO 13 і RXEN на GPIO 14.') },
  diy_v1_1: { group: 'esp32', env: 'meshtastic-diy-v1_1', mcu: 'esp32', name: L('ESP32 DevKit + module (DIY V1.1 build)', 'ESP32 DevKit + модуль (сборка DIY V1.1)', 'ESP32 DevKit + модуль (збірка DIY V1.1)'),
    modules: [...E22S, 'e220_900m22s', 'ra02', 'rfm95'] },
  pico: { group: 'rp2', env: 'pico', mcu: 'pico', name: L('Raspberry Pi Pico + SX1262', 'Raspberry Pi Pico + SX1262', 'Raspberry Pi Pico + SX1262'), modules: PICO_MODS },
  picow: { group: 'rp2', env: 'picow', mcu: 'pico', name: L('Raspberry Pi Pico W + SX1262', 'Raspberry Pi Pico W + SX1262', 'Raspberry Pi Pico W + SX1262'), modules: PICO_MODS },
  pico2: { group: 'rp2', env: 'pico2', mcu: 'pico', name: L('Raspberry Pi Pico 2 + SX1262', 'Raspberry Pi Pico 2 + SX1262', 'Raspberry Pi Pico 2 + SX1262'), modules: PICO_MODS },
  pico2w: { group: 'rp2', env: 'pico2w', mcu: 'pico', name: L('Raspberry Pi Pico 2 W + SX1262', 'Raspberry Pi Pico 2 W + SX1262', 'Raspberry Pi Pico 2 W + SX1262'), modules: PICO_MODS },
  pico2_eth: { group: 'rp2', env: 'pico2_w5500_e22', mcu: 'pico', name: L('Pico 2 + W5500 Ethernet + E22 / E22P', 'Pico 2 + Ethernet W5500 + E22 / E22P', 'Pico 2 + Ethernet W5500 + E22 / E22P'), modules: ['e22_900m30s', 'e22p_868m30s'], always: ['eth'] },
  w5500_pico2: { group: 'rp2', env: 'wiznet_5500_evb_pico2_e22p', mcu: 'pico', board: 'WIZnet W5500-EVB-Pico2', name: L('WIZnet W5500-EVB-Pico2 + E22 / E22P', 'WIZnet W5500-EVB-Pico2 + E22 / E22P', 'WIZnet W5500-EVB-Pico2 + E22 / E22P'), modules: ['e22p_868m30s', 'e22_900m30s'],
    notes: [L('Ethernet is built into this board; only the radio needs wiring.', 'Ethernet уже есть на плате; паять нужно только радио.', 'Ethernet уже є на платі; паяти треба лише радіо.')] },
  xiao_rp2040: { group: 'rp2', env: 'seeed_xiao_rp2040', mcu: 'xiao_rp2040', name: L('XIAO RP2040 + SX1262', 'XIAO RP2040 + SX1262', 'XIAO RP2040 + SX1262'), modules: ['wio_sx1262', 'e22_900m30s', 'e22_900m22s'] },
  xiao_rp2350: { group: 'rp2', env: 'seeed_xiao_rp2350', mcu: 'xiao_rp2350', name: L('XIAO RP2350 + SX1262', 'XIAO RP2350 + SX1262', 'XIAO RP2350 + SX1262'), modules: ['wio_sx1262', 'e22_900m30s', 'e22_900m22s'] },
  pi_meshadv: { group: 'rpi', pi: 'lora-MeshAdv-900M30S.yaml', mcu: 'rpi', name: L('Raspberry Pi + E22 (1 W), wired like the MeshAdv Pi Hat', 'Raspberry Pi + E22 (1 Вт), разводка как у MeshAdv Pi Hat', 'Raspberry Pi + E22 (1 Вт), розводка як у MeshAdv Pi Hat'),
    modules: ['e22_900m30s', 'e22_400m30s', 'e22_900m33s'] },
  pi_meshadv_mini: { group: 'rpi', pi: 'lora-MeshAdv-Mini-900M22S.yaml', mcu: 'rpi', name: L('Raspberry Pi + E22-M22S, wired like the MeshAdv Mini', 'Raspberry Pi + E22-M22S, разводка как у MeshAdv Mini', 'Raspberry Pi + E22-M22S, розводка як у MeshAdv Mini'),
    modules: ['e22_900m22s', 'e22_400m22s'] },
};
const GROUPS = [['nrf52', 'nRF52840'], ['esp32s3', 'ESP32-S3'], ['esp32', 'ESP32'], ['rp2', 'RP2040 / RP2350'], ['rpi', L('Raspberry Pi (meshtasticd)', 'Raspberry Pi (meshtasticd)', 'Raspberry Pi (meshtasticd)')]];
const DEFAULT_BUILD = 'promicro';
const FW_REPO = 'https://github.com/meshtastic/firmware';
