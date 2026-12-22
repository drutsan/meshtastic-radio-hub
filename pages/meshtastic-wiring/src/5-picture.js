// ---- board picture: every pin and pad on its real edge, seen from the top, with the wires routed ----
// Not to scale: pins and pads sit one pitch apart on every part, so their order and sides are true and the sizes
// are not. Wires run over the top of the board; a dashed stretch runs underneath it.

const PP = 26, LS = 9; // px per pin pitch; px between wire lanes

// Board pictures, seen from the top with the USB end up. cols: pin columns on the board's left ('l') or right
// ('r') edge, x in pitches from the board's left edge, pins top to bottom. A pin is a key: key(n) turns a build's
// pin number into one; power pins are names. inner: pads off the edges, [key, x, y, underside, label side]: 'r' to the
// right of the pad, 't' above it, none above and below in turn.
const XIAO_COLS = [{ side: 'l', x: 0.45, pins: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'] },
  { side: 'r', x: 6.45, pins: ['5V', 'GND', '3V3', 'D10', 'D9', 'D8', 'D7'] }];
const XIAO_DECO = [['usb', 2.25, -0.7, 2.4, 1.7], ['part', 2.4, 2.0, 3.2, 4.4, '']];
const ART_BOARDS = {
  promicro: {
    title: 'Pro Micro nRF52840 (nice!nano, SuperMini)', fill: '#1b2030', w: 7, h: 14.4, y0: 1.3, key: nrfP,
    cols: [{ side: 'l', x: 0.5, pins: ['B-', 'P0.06', 'P0.08', 'GND', 'GND', 'P0.17', 'P0.20', 'P0.22', 'P0.24', 'P1.00', 'P0.11', 'P1.04', 'P1.06'] },
      { side: 'r', x: 6.5, pins: ['B+', 'RAW', 'GND', 'RST', 'VCC', 'P0.31', 'P0.29', 'P0.02', 'P1.15', 'P1.13', 'P1.11', 'P0.10', 'P0.09'] }],
    text: { 'B-': 'B−' },
    inner: [['P1.01', 2.5, 11.3], ['P1.02', 3.5, 11.3], ['P1.07', 4.5, 11.3]],
    rails: { batt: ['B+'], v3: ['VCC'], gnd: ['GND'] },
    deco: [['usb', 2.3, -0.7, 2.4, 1.7], ['part', 2.0, 4.0, 3.0, 3.0, 'nRF52840']],
  },
  xiao_nrf: {
    title: 'Seeed XIAO nRF52840', fill: '#1b2030', w: 6.9, h: 8.4, y0: 1.2, key: n => `D${n}`, cols: XIAO_COLS, deco: XIAO_DECO,
    inner: [['BAT-', 1.8, 3.2, true], ['BAT+', 1.8, 4.2, true]], text: { 'BAT-': 'BAT−' },
    rails: { batt: ['BAT+'], v5: ['5V'], v3: ['3V3'], gnd: ['GND'] },
  },
  esp32s3: {
    title: 'ESP32-S3-DevKitC-1', fill: '#1d1f24', w: 11, h: 23.6, y0: 1.3, key: n => n,
    cols: [{ side: 'l', x: 0.7, pins: ['GND', 'GND', 19, 20, 21, 47, 48, 45, 0, 35, 36, 37, 38, 39, 40, 41, 42, 2, 1, 44, 43, 'GND'] },
      { side: 'r', x: 10.3, pins: ['GND', '5V', 14, 13, 12, 11, 10, 9, 46, 3, 8, 18, 17, 16, 15, 7, 6, 5, 4, 'RST', '3V3', '3V3'] }],
    text: { 43: 'TX', 44: 'RX' },
    rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] },
    deco: [['usb', 2.2, -0.9, 2.6, 2.4], ['usb', 6.2, -0.9, 2.6, 2.4], ['part', 2.4, 12.6, 6.2, 8.8, 'ESP32-S3-WROOM-1'], ['ant', 2.4, 21.4, 6.2, 3.6, L('Wi-Fi antenna', 'антенна Wi-Fi', 'антена Wi-Fi')]],
    note: L('Drawn as the Espressif ESP32-S3-DevKitC-1, turned USB end up. The YD-ESP32-S3 (VCC-GND) has the same pin order on a wider board; there the 5V pin is marked 5Vin and gets USB power only after you bridge its IN-OUT pads.', 'Нарисована Espressif ESP32-S3-DevKitC-1, повёрнутая разъёмами USB вверх. У YD-ESP32-S3 (VCC-GND) тот же порядок выводов на более широкой плате; там вывод 5V подписан 5Vin и получает питание от USB, только если замкнуть площадки IN-OUT.', 'На малюнку — Espressif ESP32-S3-DevKitC-1, повернута роз’ємами USB догори. У YD-ESP32-S3 (VCC-GND) той самий порядок виводів на ширшій платі; там вивід 5V підписаний 5Vin і отримує живлення від USB, лише якщо замкнути площадки IN-OUT.'),
  },
  esp32: {
    title: L('ESP32 DevKit, 38 pins', 'ESP32 DevKit, 38 выводов', 'ESP32 DevKit, 38 виводів'), fill: '#1d1f24', w: 11, h: 20.6, y0: 1.3, key: n => n,
    cols: [{ side: 'l', x: 0.7, pins: [6, 7, 8, 15, 2, 0, 4, 16, 17, 5, 18, 19, 'GND', 21, 3, 1, 22, 23, 'GND'] },
      { side: 'r', x: 10.3, pins: ['5V', 11, 10, 9, 13, 'GND', 12, 14, 27, 26, 25, 33, 32, 35, 34, 39, 36, 'EN', '3V3'] }],
    text: { 6: 'CLK', 7: 'SD0', 8: 'SD1', 9: 'SD2', 10: 'SD3', 11: 'CMD', 1: 'TX', 3: 'RX', 36: 'VP', 39: 'VN' },
    rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] },
    deco: [['usb', 4.4, -0.7, 2.2, 1.7], ['part', 2.4, 10.0, 6.2, 8.2, 'ESP32-WROOM-32'], ['ant', 2.4, 18.4, 6.2, 3.4, L('Wi-Fi antenna', 'антенна Wi-Fi', 'антена Wi-Fi')]],
    note: L('Drawn as the Espressif ESP32-DevKitC V4 (38 pins), turned USB end up. 30-pin boards such as the DOIT DevKit V1 have the same GPIOs in a different order: go by the labels on your board.', 'Нарисована Espressif ESP32-DevKitC V4 (38 выводов), повёрнутая разъёмом USB вверх. На 30-выводных платах вроде DOIT DevKit V1 те же GPIO стоят в другом порядке: ориентируйтесь на подписи на своей плате.', 'На малюнку — Espressif ESP32-DevKitC V4 (38 виводів), повернута роз’ємом USB догори. На 30-вивідних платах на кшталт DOIT DevKit V1 ті самі GPIO стоять в іншому порядку: орієнтуйтеся на підписи на своїй платі.'),
  },
  pico: {
    title: 'Raspberry Pi Pico / Pico 2', fill: '#2f6b40', w: 8.3, h: 20.6, y0: 0.8, key: n => n,
    cols: [{ side: 'l', x: 0.6, pins: [0, 1, 'GND', 2, 3, 4, 5, 'GND', 6, 7, 8, 9, 'GND', 10, 11, 12, 13, 'GND', 14, 15] },
      { side: 'r', x: 7.7, pins: ['VBUS', 'VSYS', 'GND', '3V3_EN', '3V3(OUT)', 'ADC_VREF', 28, 'AGND', 27, 26, 'RUN', 22, 'GND', 21, 20, 19, 18, 'GND', 17, 16] }],
    text: k => (typeof k === 'number' ? `GP${k}` : k), num: p => (p.ci === 0 ? p.i + 1 : 40 - p.i),
    rails: { v5: ['VSYS'], v3: ['3V3(OUT)'], gnd: ['GND'] },
    deco: [['usb', 3.15, -0.6, 2.0, 1.5], ['btn', 2.5, 2.9, 'BOOTSEL'], ['part', 2.65, 8.4, 3.0, 3.0, 'RP2040 / RP2350']],
  },
  esp32c3: {
    title: 'ESP32-C3 Super Mini', fill: '#1d1f24', w: 7, h: 10.4, y0: 1.3, key: n => n,
    cols: [{ side: 'l', x: 0.5, pins: [5, 6, 7, 8, 9, 10, 20, 21] }, { side: 'r', x: 6.5, pins: ['5V', 'GND', '3V3', 4, 3, 2, 1, 0] }],
    text: { GND: 'G', '3V3': '3.3' },
    rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] },
    deco: [['usb', 2.2, -0.7, 2.6, 1.7], ['part', 2.4, 4.4, 2.2, 2.2, 'C3'], ['ant', 1.6, 9.2, 3.8, 0.9, '2.4 GHz']],
    note: L('The board prints the bare GPIO number next to each pin.', 'На плате рядом с выводом напечатан просто номер GPIO.', 'На платі поруч із виводом надруковано просто номер GPIO.'),
  },
  rp2040_zero: {
    title: 'Waveshare RP2040-Zero', fill: '#1d3f78', w: 9.4, h: 12.7, y0: 1.3, key: n => n,
    cols: [{ side: 'l', x: 0.5, pins: ['5V', 'GND', '3V3', 29, 28, 27, 26, 15, 14] }, { side: 'r', x: 8.9, pins: [0, 1, 2, 3, 4, 5, 6, 7, 8] }],
    inner: [...['GNDu', 25, 24, 23, 22, 21, 20, 19, 18, 17].map((k, i) => [k, 2.35, 1.3 + i, true, 'r']), [16, 4.69, 7.3, false, 't'], ...[13, 12, 11, 10, 9].map((k, i) => [k, 2.7 + i, 11.7, false, 't'])],
    text: k => (k === 'GNDu' ? 'GND' : k >= 16 && k <= 25 ? `GP${k}` : String(k)),
    rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] },
    deco: [['usb', 3.4, -0.7, 2.6, 1.7]],
    note: L('The dashed circles are pads on the underside, drawn where they sit when you look through the board from above. GP16 is the data leg of the RGB LED.', 'Пунктирные кружки — площадки на обороте; они нарисованы там, где были бы видны сквозь плату сверху. GP16 — это ножка данных RGB-светодиода.', 'Пунктирні кружки — площадки на звороті; вони намальовані там, де були б видні крізь плату згори. GP16 — це ніжка даних RGB-світлодіода.'),
  },
  xiao_rp2040: { title: 'Seeed XIAO RP2040', fill: '#1b2030', w: 6.9, h: 8.4, y0: 1.2, key: n => `D${XIAO_RP2040[n]}`, cols: XIAO_COLS, deco: XIAO_DECO, rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] } },
  xiao_rp2350: { title: 'Seeed XIAO RP2350', fill: '#1b2030', w: 6.9, h: 8.4, y0: 1.2, key: n => `D${XIAO_RP2350[n]}`, cols: XIAO_COLS, deco: XIAO_DECO, rails: { v5: ['5V'], v3: ['3V3'], gnd: ['GND'] } },
  rpi: {
    title: L('Raspberry Pi, header end', 'Raspberry Pi, край с разъёмом', 'Raspberry Pi, край із роз’ємом'), fill: '#2f6b40', w: 9.4, h: 22, y0: 1, key: n => PI_HEADER[n], sides: ['right'], jog: true, plug: true,
    cols: [{ side: 'r', x: 7.6, pins: Array.from({ length: 20 }, (_, i) => 2 * i + 1) }, { side: 'r', x: 8.6, pins: Array.from({ length: 20 }, (_, i) => 2 * i + 2) }],
    text: () => '', num: p => p.key, short: k => `${T(PIN)} ${k}`,
    rails: { v5: [2, 4], v3: [1, 17], gnd: [6, 9, 14, 20, 25, 30, 34, 39] },
    deco: [['part', 1.6, 5.5, 3.8, 3.8, 'SoC'], ['part', 0.8, 18.8, 2.8, 3.6, 'USB'], ['part', 4.2, 18.8, 3.2, 3.6, 'Ethernet']],
  },
};
ART_BOARDS.lilka = {
  title: L('Lilka v2, extension header (turned)', 'Лилка v2, разъём расширения (повёрнут)', 'Лілка v2, роз’єм розширення (повернутий)'), fill: '#1d1f24', w: 6.4, h: 13, y0: 1, key: n => n, sides: ['right'],
  cols: [{ side: 'r', x: 5.8, pins: ['GND', '3V3', 44, 43, 48, 47, 21, 14, 13, 12, '3V3', 'GND'] }],
  text: { 44: 'RX', 43: 'TX' }, num: p => p.i + 1,
  rails: { v3: ['3V3'], gnd: ['GND'] },
  deco: [['part', 0.6, 2.2, 3.4, 8.6, L('screen', 'экран', 'екран')]],
  note: L('Only the edge of the console with its 12-pin extension header is drawn, turned so the header runs down the right side; pin 1 is the square pad.', 'Нарисован только край консоли с 12-выводным разъёмом расширения, повёрнутый так, чтобы разъём шёл по правой стороне; вывод 1 — квадратная площадка.', 'На малюнку лише край консолі з 12-вивідним роз’ємом розширення, повернутий так, щоб роз’єм ішов уздовж правого боку; вивід 1 — квадратна площадка.'),
};
const NO_ART = new Set();

// Module pictures in the datasheet's own top view: pads on the left and right edges, top to bottom, [number, name];
// null is an empty position. vcc/gnd: the pads the supply wires go to; bridge: VCC pads to join; cap: where the
// bulk capacitor goes; dont: pads to leave unsoldered.
const M30S_L = [[12, 'GND'], [13, 'DIO1'], [14, 'BUSY'], [15, 'NRST'], [16, 'MISO'], [17, 'MOSI'], [18, 'SCK'], [19, 'NSS'], null, null, [20, 'GND'], [21, 'ANT'], [22, 'GND']];
const ART_MODULES = {
  m30s: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX']], left: M30S_L,
    right: [[11, 'GND'], [10, 'VCC'], [9, 'VCC'], [8, 'DIO2'], [7, 'TXEN'], [6, 'RXEN'], [5, 'GND'], [4, 'GND'], null, null, [3, 'GND'], [2, 'GND'], [1, 'GND']],
    vcc: 10, gnd: 11, bridge: [[9, 10]], cap: [10, 11], dont: [21], src: 'Ebyte E22-M series user manual v1.5, §3.3' },
  m22s: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX']], left: M30S_L,
    right: [[11, 'GND'], [10, 'GND'], [9, 'VCC'], [8, 'DIO2'], [7, 'TXEN'], [6, 'RXEN'], [5, 'GND'], [4, 'GND'], null, null, [3, 'GND'], [2, 'GND'], [1, 'GND']],
    vcc: 9, gnd: 10, dont: [21], src: 'Ebyte E22-M series user manual v1.5, §3.2' },
  e220: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX']], left: M30S_L,
    right: [[11, 'GND'], [10, 'GND'], [9, 'VCC'], [8, 'DIO2'], [7, 'TXEN'], [6, 'RXEN'], [5, 'DIO3'], [4, 'GND'], null, null, [3, 'GND'], [2, 'GND'], [1, 'GND']],
    vcc: 9, gnd: 10, dont: [21], src: 'Ebyte E220-900M22S user manual v1.0, §3' },
  dxlr30: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX']], left: M30S_L,
    right: [[11, 'GND'], [10, 'GND'], [9, 'VCC'], [8, 'DIO2'], [7, 'TXEN'], [6, 'RXEN'], [5, 'DIO3'], [4, 'GND'], null, null, [3, 'GND'], [2, 'GND'], [1, 'GND']],
    vcc: 9, gnd: 10, dont: [21], src: L('DX-SMART DX-LR30 pin table (szdx-smart.com)', 'таблица выводов DX-SMART DX-LR30 (szdx-smart.com)', 'таблиця виводів DX-SMART DX-LR30 (szdx-smart.com)') },
  e22p: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX']], left: M30S_L,
    right: [[11, 'GND'], [10, 'VCC'], [9, 'VCC'], [8, 'DIO2'], [7, 'T/R CTRL'], [6, 'EN'], [5, 'GND'], [4, 'GND'], null, null, [3, 'GND'], [2, 'GND'], [1, 'GND']],
    vcc: 10, gnd: 11, bridge: [[9, 10]], cap: [10, 11], dont: [21], src: 'Ebyte E22P-xxxMxxS specification v1.3, §3.2' },
  e80: { w: 10.4, fill: '#2e7d32', ant: [['bl', 'IPEX 2.4G'], ['br', 'IPEX 900M']],
    left: [[1, 'GND'], [2, 'NC'], [3, 'MISO'], [4, 'MOSI'], [5, 'SCK'], [6, 'NSS'], [7, 'BUSY'], [8, 'GND'], null, null, [11, 'GND'], [12, 'ANT 2.4G'], [13, 'GND']],
    right: [[26, 'GND'], [25, 'VCC'], [24, 'DIO7'], [23, 'DIO8'], [22, 'DIO9'], [21, 'NRESET'], [20, 'NC'], [19, 'GND'], null, null, [16, 'GND'], [15, 'ANT 900M'], [14, 'GND']],
    vcc: 25, gnd: 26, dont: [12, 15], src: L('Ebyte E80-xxxM2213S user manual v1.1, ch. 3', 'Ebyte E80-xxxM2213S user manual v1.1, гл. 3', 'Ebyte E80-xxxM2213S user manual v1.1, розд. 3') },
  ra62: { w: 9.4, fill: '#24427a', ant: [['tl', 'IPEX']],
    left: [[1, 'ANT'], [2, 'GND'], [3, '3.3V'], [4, 'RESET'], [5, 'TXEN'], [6, 'DIO1'], [7, 'DIO2'], [8, 'DIO3']],
    right: [[16, 'GND'], [15, 'NSS'], [14, 'MOSI'], [13, 'MISO'], [12, 'SCK'], [11, 'RXEN'], [10, 'BUSY'], [9, 'GND']],
    vcc: 3, gnd: 2, dont: [], src: 'Ai-Thinker Ra-01SH specification v1.1, §4; Heltec HT-RA62 datasheet rev 1.1, §2.1' },
  wio: { w: 9.4, fill: '#24427a', ant: [['br', 'IPEX']],
    left: [[1, 'RF_SW'], [2, 'MISO'], [3, 'MOSI'], [4, 'CLK'], [5, 'RST'], [6, 'NSS'], [7, 'GND'], [8, 'VCC']],
    right: [[12, 'DIO1'], [11, 'BUSY'], [10, 'GND'], [9, 'ANT'], null, null, null, null],
    vcc: 8, gnd: 7, dont: [9], src: L('Seeed Wio-SX1262 module datasheet v1.1, fig. 8–9 (turned a quarter turn, as on the Seeed wiki)', 'Seeed Wio-SX1262 module datasheet v1.1, рис. 8–9 (повёрнут на четверть оборота, как в вики Seeed)', 'Seeed Wio-SX1262 module datasheet v1.1, рис. 8–9 (повернуто на чверть оберту, як у вікі Seeed)') },
  lora1262: { w: 9.4, fill: '#24427a', ant: [],
    left: [[9, 'ANT'], [10, 'GND'], [11, 'DIO3'], [12, 'NC'], [13, 'VCC'], [14, 'NC'], [15, 'DIO1'], [16, 'BUSY']],
    right: [[8, 'GND'], [7, 'NC'], [6, 'NRESET'], [5, 'NSS'], [4, 'SCK'], [3, 'MOSI'], [2, 'MISO'], [1, 'GND']],
    vcc: 13, gnd: 10, dont: [], src: L('NiceRF LoRa126X specification rev 2.3, §8 (turned a quarter turn)', 'NiceRF LoRa126X specification rev 2.3, §8 (повёрнут на четверть оборота)', 'NiceRF LoRa126X specification rev 2.3, §8 (повернуто на чверть оберту)') },
  core1262: { w: 9.4, fill: '#24427a', ant: [['tr', 'IPEX']],
    left: [[1, 'GND'], [2, 'GND'], [3, 'RXEN'], [4, 'TXEN'], [5, 'DIO2'], [6, 'DIO1'], [7, 'GND'], [8, '3V3']],
    right: [[16, 'ANT'], [15, 'GND'], [14, 'CS'], [13, 'CLK'], [12, 'MOSI'], [11, 'MISO'], [10, 'RESET'], [9, 'BUSY']],
    vcc: 8, gnd: 7, dont: [], src: L('Waveshare Core1262 wiki pinout, seen from the top; pad numbers from the Meshtastic Pro Micro DIY pinout sheet', 'Waveshare Core1262 wiki, распиновка, вид сверху; номера площадок — из схемы выводов Meshtastic Pro Micro DIY', 'Waveshare Core1262 wiki, розпіновка, вигляд згори; номери площадок — зі схеми виводів Meshtastic Pro Micro DIY') },
  ra02: { w: 9.4, fill: '#24427a', ant: [['tl', 'IPEX']],
    left: [[1, 'GND'], [2, 'GND'], [3, '3.3V'], [4, 'RESET'], [5, 'DIO0'], [6, 'DIO1'], [7, 'DIO2'], [8, 'DIO3']],
    right: [[16, 'GND'], [15, 'NSS'], [14, 'MOSI'], [13, 'MISO'], [12, 'SCK'], [11, 'DIO5'], [10, 'DIO4'], [9, 'GND']],
    vcc: 3, gnd: 2, dont: [], src: L('Ai-Thinker Ra-02 specification v1.1 and its schematic library v1.4', 'Ai-Thinker Ra-02 specification v1.1 и библиотека схем v1.4 к ней', 'Ai-Thinker Ra-02 specification v1.1 і бібліотека схем v1.4 до неї') },
  rfm95: { w: 9.4, fill: '#24427a', ant: [],
    left: [[1, 'GND'], [2, 'MISO'], [3, 'MOSI'], [4, 'SCK'], [5, 'NSS'], [6, 'RESET'], [7, 'DIO5'], [8, 'GND']],
    right: [[16, 'DIO2'], [15, 'DIO1'], [14, 'DIO0'], [13, '3.3V'], [12, 'DIO4'], [11, 'DIO3'], [10, 'GND'], [9, 'ANT']],
    vcc: 13, gnd: 10, dont: [], src: 'HopeRF RFM95/96/97/98(W) datasheet v1.0, §1.3' },
};
const MOD_ART = { e22_900m30s: 'm30s', e22_400m30s: 'm30s', e22_900m33s: 'm30s', e22_900m22s: 'm22s', e22_400m22s: 'm22s', e220_900m22s: 'e220', dx_lr30_433: 'dxlr30', dx_lr30_900: 'dxlr30',
  e22p_868m30s: 'e22p', e80: 'e80', ra01sh: 'ra62', htra62: 'ra62', lora1262: 'lora1262', core1262: 'core1262', wio_sx1262: 'wio', ra02: 'ra02', rfm95: 'rfm95' };

// Optional parts: a typical pin order (it varies between makers, so the picture says to go by the labels).
const ART_EXTRAS = {
  oled: { title: 'OLED', pads: ['GND', 'VCC', 'SCL', 'SDA'] },
  gps: { title: 'GPS', pads: ['VCC', 'GND', 'TX', 'RX', 'EN'] },
  button: { title: L('Button', 'Кнопка', 'Кнопка'), pads: ['BTN', 'GND'] },
  buzzer: { title: L('Buzzer', 'Пищалка', 'Пищалка'), pads: ['+', 'GND'] },
  eth: { title: 'W5500', pads: ['VCC', 'GND', 'CS', 'SCK', 'MOSI', 'MISO', 'RST'] },
};

const CANON = { CS: 'NSS', CLK: 'SCK', RST: 'NRST', RESET: 'NRST', NRESET: 'NRST', '3.3V': 'VCC', '3V3': 'VCC', RF_SW: 'RXEN', 'T/R CTRL': 'TXEN' };
const canon = s => CANON[s] || s;
const WCOL = { VCC: '#d32f2f', GND: '#1b1c1f', NSS: '#795548', SCK: '#8e24aa', MOSI: '#1e88e5', MISO: '#43a047', NRST: '#e91e63',
  BUSY: '#00897b', DIO1: '#3949ab', DIO0: '#3949ab', DIO9: '#3949ab', TXEN: '#ef6c00', RXEN: '#f9a825', EN: '#f9a825' };
const XCOL = { SDA: '#00acc1', SCL: '#9e9d24', TX: '#5e35b1', RX: '#afb42b', EN: '#78909c', BTN: '#546e7a', '+': '#ad1457',
  NSS: '#a1887f', SCK: '#ba68c8', MOSI: '#64b5f6', MISO: '#81c784', NRST: '#f48fb1' };
const wcol = w => (w.kind === 'power' ? WCOL.VCC : w.kind === 'gnd' ? WCOL.GND : (w.extra ? XCOL[canon(w.to)] : WCOL[canon(w.sig)]) || '#607d8b');

const artText = (art, k) => (typeof art.text === 'function' ? art.text(k) : (art.text && art.text[k]) ?? String(k));
const artShort = (art, k) => (art.short ? art.short(k) : artText(art, k));

function boardPins(art) {
  const out = [];
  art.cols.forEach((c, ci) => c.pins.forEach((key, i) => { if (key !== null) out.push({ key, ci, i, side: c.side, x: c.x, y: art.y0 + i }); }));
  (art.inner || []).forEach(([key, x, y, under, at], k) => out.push({ key, ci: -1, i: k, side: null, x, y, under: !!under, at }));
  return out;
}
// On a numbered header a supply label names its pins ('GND · pin 6'): the wire starts at one of those, so the picture,
// the table and the header diagram show the same pin.
function startPins(art, w) {
  const keys = w.kind === 'power' ? art.rails[w.src] : w.kind === 'gnd' ? art.rails.gnd : [art.key(w.pin)];
  const named = (w.kind === 'power' || w.kind === 'gnd') && art.num && w.from && w.from.pins;
  return keys ? boardPins(art).filter(p => keys.includes(p.key) && (!named || named.includes(art.num(p)))) : [];
}
function modArt(moduleId, rot) {
  const a = ART_MODULES[MOD_ART[moduleId]];
  if (!a || !rot) return a;
  const flip = { bl: 'tr', br: 'tl', tl: 'br', tr: 'bl' };
  return { ...a, left: [...a.right].reverse(), right: [...a.left].reverse(), ant: a.ant.map(([c, t]) => [flip[c], t]) };
}
function endPad(moduleId, w) {
  if (w.extra) {
    const name = w.kind === 'power' ? 'VCC' : w.kind === 'gnd' ? 'GND' : w.to;
    return ART_EXTRAS[w.extra] && ART_EXTRAS[w.extra].pads.includes(name) ? { num: null, name } : null;
  }
  const a = ART_MODULES[MOD_ART[moduleId]];
  if (!a) return null;
  const all = [...a.left, ...a.right].filter(Boolean);
  const want = w.kind === 'power' ? a.vcc : w.kind === 'gnd' ? a.gnd : null;
  const p = want ? all.find(q => q[0] === want) : all.find(q => canon(q[1]) === canon(w.to));
  return p ? { num: p[0], name: p[1] } : null;
}
const padNum = (a, name) => { const p = [...a.left, ...a.right].find(q => q && canon(q[1]) === canon(name)); return p ? p[0] : null; };

// Order wires in a column of lanes so that as few as possible cross; index 0 is the lane nearest the board.
// Each wire runs a horizontal stub at a, its lane from a to b, then a horizontal away from the board at b.
function laneOrder(list, far) {
  const sp = l => [Math.min(l.a, l.b), Math.max(l.a, l.b)];
  const inside = (y, s) => y > s[0] + 0.5 && y < s[1] - 0.5;
  const c = (i, j) => { // i inner, j outer
    if (list[i].net === list[j].net) return 0;
    const si = sp(list[i]), sj = sp(list[j]);
    return (inside(list[j].a, si) ? 1 : 0) + (far ? (inside(list[j].b, si) ? 1 : 0) : (inside(list[i].b, sj) ? 1 : 0));
  };
  const len = i => sp(list[i])[1] - sp(list[i])[0];
  const ord = [];
  for (const i of list.map((_, k) => k).sort((p, q) => len(p) - len(q) || p - q)) {
    let bp = 0, bc = Infinity;
    for (let pos = 0; pos <= ord.length; pos++) {
      let cost = 0;
      for (let k = 0; k < ord.length; k++) cost += k < pos ? c(ord[k], i) : c(i, ord[k]);
      if (cost < bc) { bc = cost; bp = pos; }
    }
    ord.splice(bp, 0, i);
  }
  return ord;
}

const pillText = (w, end, a) => {
  if (w.extra) return w.sig + (w.optional ? ' ?' : '');
  const br = w.kind === 'power' && a.bridge && a.bridge.find(g => g.includes(end.num));
  return `${w.sig} · ${br ? br.join('+') : end.num}${w.optional ? ' ?' : ''}`;
};
const pillW = s => 14 + s.length * 6.4;

const picMemo = new Map();
function pictureLayout(buildId, moduleId, extras = new Set()) {
  const mk = `${buildId}|${moduleId}|${[...extras].sort()}`;
  if (!picMemo.has(mk)) { if (picMemo.size > 40) picMemo.clear(); picMemo.set(mk, layoutOnce(buildId, moduleId, extras)); }
  return picMemo.get(mk);
}
function layoutOnce(buildId, moduleId, extras) {
  const b = BUILDS[buildId], mod = MODULES[moduleId], art = ART_BOARDS[b.mcu];
  if (!art || !ART_MODULES[MOD_ART[moduleId]] || mod.sw === 'hat') return null;
  const all = wires(buildId, moduleId, extras);
  const ws = all.filter(w => w.kind !== 'jumper' && !(w.optional && w.to === '—'));
  const items = ws.map(w => ({ w, cands: startPins(art, w), end: endPad(moduleId, w) }));
  if (items.some(it => !it.cands.length || !it.end)) return null;
  const a0 = ART_MODULES[MOD_ART[moduleId]];
  for (const it of items) { it.text = pillText(it.w, it.end, a0); it.pw = pillW(it.text); }
  // A wire that leaves half a pitch down (header inner row, pad off the edge) has its label one label further out,
  // clear of the labels on the pins next to it.
  const maxPw = Math.max(...items.map(it => it.pw));
  const stag = items.some(it => it.cands.some(p => p.side === null || (art.jog && p.ci === 0)));
  const SL = (stag ? 2 * maxPw + 6 : maxPw) + 14;
  const extraIds = [...new Set(ws.filter(w => w.extra).map(w => w.extra))];
  const pins = boardPins(art), BW = art.w * PP, BH = art.h * PP;
  let best = null;
  for (const side of art.sides || ['right', 'left']) for (const rot of [0, 180]) {
    const dir = side === 'right' ? 1 : -1, U = x => dir * x;
    const a = modArt(moduleId, rot);
    const nearSide = side === 'right' ? 'r' : 'l';
    const nearCols = art.cols.map((c, ci) => [c, ci]).filter(([c]) => c.side === nearSide);
    const outerU = Math.max(...art.cols.map(c => U(c.x * PP)));
    const colsU = art.cols.map(c => U(c.x * PP));
    const midU = (Math.max(...colsU) + Math.min(...colsU)) / 2;
    const isNear = p => (p.ci >= 0 ? nearCols.some(([, ci]) => ci === p.ci) : U(p.x * PP) > midU);
    const nearEdge = Math.max(U(0), U(BW)), farEdge = Math.min(U(0), U(BW));
    for (const it of items) { it.near = it.cands.some(isNear); }
    const nGap = items.filter(it => it.near).length;
    const g0 = nearEdge + SL + 8, mu0 = g0 + nGap * LS + 22;
    const MW = a.w * PP, mu1 = mu0 + MW, f0 = farEdge - SL - 8, r0 = mu1 + 20;
    const nR = Math.max(a.left.length, a.right.length), MH = (nR + 0.8) * PP;
    const nearPads = dir === 1 ? a.left : a.right, farPads = dir === 1 ? a.right : a.left;
    const exH = extraIds.map(id => (ART_EXTRAS[id].pads.length + 1.2) * PP), EW = 6.4 * PP;
    const partsH = MH + 1.7 * PP + exH.reduce((s, h) => s + h + 0.8 * PP, 0);
    const lo = -2 * PP - Math.max(0, partsH - BH), hi = BH - MH + 2 * PP;
    // Pads sit on the board's pin grid or half a pitch off it, so a wire at a pad's height never runs through a pin.
    const grid = art.y0 * PP - 0.9 * PP, first = grid - Math.floor((grid - lo) / (PP / 2)) * (PP / 2);
    for (let top = first; top <= hi; top += PP / 2) {
      const exTop = []; let y = top + MH + 1.7 * PP;
      for (const h of exH) { exTop.push(y); y += h + 0.8 * PP; }
      // ends
      for (const it of items) {
        const { w, end } = it;
        if (w.extra) {
          const k = extraIds.indexOf(w.extra), i = ART_EXTRAS[w.extra].pads.indexOf(end.name);
          it.e = { u: mu0, y: exTop[k] + (1.4 + i) * PP, near: true };
        } else {
          let i = nearPads.findIndex(p => p && p[0] === end.num);
          if (i >= 0) it.e = { u: mu0, y: top + (0.9 + i) * PP, near: true };
          else { i = farPads.findIndex(p => p && p[0] === end.num); it.e = { u: mu1, y: top + (0.9 + i) * PP, near: false }; }
        }
      }
      // starts: a rail with several pins gives each wire its own pin, the nearest one
      const used = new Set();
      for (const it of items) {
        const cs = it.cands.filter(p => isNear(p) === it.near);
        let bp = null, bc = Infinity;
        for (const p of cs) { const c = (used.has(p) ? 1000 : 0) + Math.abs(p.y * PP - it.e.y); if (c < bc) { bc = c; bp = p; } }
        used.add(bp); it.p = bp; it.net = `${bp.ci}:${bp.i}:${bp.key}`;
        const pu = U(bp.x * PP), py = bp.y * PP;
        // A pin off the edge leaves half a pitch down first, so it runs out between the edge pins: diagonally on a
        // header (Pi), straight down for a pad in the middle of the board.
        it.jog = (it.near && art.jog && pu < outerU - 1) || bp.side === null;
        it.s = !it.jog ? [[pu, py]] : bp.side === null ? [[pu, py], [pu, py + PP / 2]] : [[pu, py], [pu + PP / 2, py + PP / 2]];
        it.ys = it.jog ? py + PP / 2 : py;
      }
      // channels above the module for pads on its far edge, nested so they do not cross
      const farEnds = items.filter(it => !it.e.near).sort((p, q) => p.e.y - q.e.y);
      // A channel that crosses the board (wire from the far edge) sits half a pitch between two pin rows.
      const half = (art.y0 + 0.5) * PP;
      let cur = top - 0.6 * PP;
      farEnds.forEach((it, k) => {
        if (!it.near && cur > -0.5 * PP && cur < BH + 0.5 * PP) cur = Math.floor((cur - half) / PP) * PP + half;
        it.yc = cur; it.ru = r0 + k * LS; cur -= LS;
      });
      const tgt = it => (it.e.near ? it.e.y : it.yc);
      const gap = items.filter(it => it.near), far = items.filter(it => !it.near);
      laneOrder(gap.map(it => ({ a: it.ys, b: tgt(it), net: it.net })), false).forEach((k, idx) => { gap[k].lane = g0 + idx * LS; });
      laneOrder(far.map(it => ({ a: it.ys, b: tgt(it), net: it.net })), true).forEach((k, idx) => { far[k].lane = f0 - idx * LS; });
      // paths in (u, y)
      for (const it of items) {
        const last = it.s[it.s.length - 1];
        const pts = [...it.s, [it.lane, last[1]], [it.lane, tgt(it)]];
        if (it.e.near) pts.push([it.e.u, it.e.y]);
        else pts.push([it.ru, it.yc], [it.ru, it.e.y], [it.e.u, it.e.y]);
        it.pts = pts;
      }
      // score
      const segs = [];
      for (const it of items) for (let k = 1; k < it.pts.length; k++) {
        const [x1, y1] = it.pts[k - 1], [x2, y2] = it.pts[k];
        if (x1 === x2 && y1 === y2) continue;
        segs.push({ x1: Math.min(x1, x2), x2: Math.max(x1, x2), y1: Math.min(y1, y2), y2: Math.max(y1, y2), h: y1 === y2, v: x1 === x2, net: it.net, it, k });
      }
      let overlaps = 0, crossings = 0, hits = 0, len = 0, under = 0;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        len += (s.x2 - s.x1) + (s.y2 - s.y1);
        if (s.h && s.k > 1) under += Math.max(0, Math.min(s.x2, Math.max(U(0), U(BW))) - Math.max(s.x1, Math.min(U(0), U(BW))));
        if (s.h) for (const p of pins) {
          if (p === s.it.p) continue;
          const pu = U(p.x * PP);
          if (Math.abs(p.y * PP - s.y1) < 0.45 * PP && pu > s.x1 + 2 && pu < s.x2 - 2) hits++;
        }
        for (let j = i + 1; j < segs.length; j++) {
          const t = segs[j];
          if (s.net === t.net) continue;
          if (s.h && t.h && Math.abs(s.y1 - t.y1) < 1 && Math.min(s.x2, t.x2) - Math.max(s.x1, t.x1) > 1) overlaps++;
          else if (s.v && t.v && Math.abs(s.x1 - t.x1) < 1 && Math.min(s.y2, t.y2) - Math.max(s.y1, t.y1) > 1) overlaps++;
          else if (s.h && t.v ? (t.x1 > s.x1 && t.x1 < s.x2 && s.y1 > t.y1 && s.y1 < t.y2) : s.v && t.h ? (s.x1 > t.x1 && s.x1 < t.x2 && t.y1 > s.y1 && t.y1 < s.y2) : false) crossings++;
        }
      }
      const cost = overlaps * 1e4 + crossings * 10 + hits * 6 + len * 0.01 + under * 0.02 + (side === 'left' ? 2 : 0) + (rot ? 1 : 0);
      if (!best || cost < best.cost - 1e-9) {
        best = {
          cost, overlaps, crossings, hits, side, rot, dir, top, MW, MH, EW, mu0, mu1, exTop, exH, extraIds, art, a, BW, BH, SL, nearEdge, farEdge,
          routes: items.map(it => ({ w: it.w, text: it.text, pw: it.pw, po: it.jog ? maxPw + 6 : 0, near: it.near, start: { key: it.p.key, x: it.p.x * PP, y: it.p.y * PP, p: it.p },
            end: { ...it.end, x: dir * it.e.u, y: it.e.y, near: it.e.near }, net: it.net, pts: it.pts.map(([u, yy]) => [dir * u, yy]), ys: it.ys })),
        };
      }
    }
  }
  const a = best.a;
  best.bridges = (a.bridge || []).filter(() => items.some(it => it.w.kind === 'power' && !it.w.extra));
  best.jumpers = all.filter(w => w.kind === 'jumper').map(w => [padNum(a, w.from), padNum(a, w.to)]).filter(j => j[0] && j[1]);
  best.cap = mod.hi && a.cap ? a.cap : null;
  for (const r of best.routes) r.dashed = routePieces(r, best.BW, best.BH, art.plug).some(q => q[4]);
  return best;
}

// The drawn pieces of a route, [x1, y1, x2, y2, under]. A wire runs under the board where it crosses the board after
// leaving its pin; one from a pad on the underside is under from the start. Header wires (plug) never go under.
function routePieces(r, BW, BH, plug) {
  const out = [], inB = (x, y) => x > 0 && x < BW && y > 0 && y < BH;
  for (let k = 1; k < r.pts.length; k++) {
    const [x1, y1] = r.pts[k - 1], [x2, y2] = r.pts[k];
    const can = !plug && (k > 1 || r.start.p.under);
    if (can && y1 === y2 && y1 > 0 && y1 < BH) {
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2), a1 = Math.max(lo, 0), b1 = Math.min(hi, BW);
      if (b1 > a1) { if (a1 > lo) out.push([lo, y1, a1, y1, false]); out.push([a1, y1, b1, y1, true]); if (hi > b1) out.push([b1, y1, hi, y1, false]); }
      else out.push([x1, y1, x2, y2, false]);
    } else out.push([x1, y1, x2, y2, can && inB((x1 + x2) / 2, (y1 + y2) / 2)]);
  }
  return out;
}

// ---- SVG ----
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
function pictureSVG(buildId, moduleId, extras = new Set()) {
  const Lo = pictureLayout(buildId, moduleId, extras);
  if (!Lo) return null;
  const { art, a, dir, top, MW, MH, EW, mu0, BW, BH } = Lo, mod = MODULES[moduleId];
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x, y) => { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  const tx = (x, y, s, o = '') => { // grow the box by the text's rough width too, so long titles are not cut off
    const w = String(s).length * (/class="pt"/.test(o) ? 9 : 7), mid = /middle/.test(o), end = /"end"/.test(o);
    grow(mid ? x - w / 2 : end ? x - w : x, y - 14); grow(mid ? x + w / 2 : end ? x : x + w, y + 4);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}"${o}>${esc(s)}</text>`;
  };
  const rect = (x, y, w, h, o) => { grow(x, y); grow(x + w, y + h); return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${o}/>`; };
  let g = '';
  // board
  g += rect(0, 0, BW, BH, ` rx="12" fill="${art.fill}" stroke="#0d0e10" stroke-width="1.5"`);
  for (const d of art.deco || []) {
    const [k, x, y, w, h, lab] = d, X = x * PP, Y = y * PP;
    if (k === 'usb') g += rect(X, Y, w * PP, h * PP, ' rx="4" fill="#c8ccd2" stroke="#868c94"') + rect(X + 0.25 * PP, Y + 0.3 * PP, (w - 0.5) * PP, 0.55 * PP, ' rx="3" fill="#4b5058"');
    else if (k === 'btn') g += rect(X, Y, 1.1 * PP, 0.8 * PP, ' rx="3" fill="#e0e2e5" stroke="#868c94"') + tx(X + 1.3 * PP, Y + 0.58 * PP, w, ' class="pd"');
    else if (k === 'ant') g += rect(X, Y, w * PP, h * PP, ' rx="3" fill="#22304d"') + tx(X + w * PP / 2, Y + h * PP / 2 + 4, T(lab), ' class="pd" text-anchor="middle"');
    else g += rect(X, Y, w * PP, h * PP, ' rx="3" fill="#c9cdd3" stroke="#8d939b"') + (lab ? tx(X + w * PP / 2, Y + h * PP / 2 + 4, T(lab), ' class="pm" text-anchor="middle"') : '');
  }
  let titles = tx(BW / 2, -1.3 * PP, BUILDS[buildId].board || T(art.title), ' class="pt" text-anchor="middle"');
  // modules and parts
  const mx = dir === 1 ? mu0 : -(mu0 + MW);
  g += rect(mx, top, MW, MH, ` rx="6" fill="${a.fill}" stroke="#123a16" stroke-width="1.5"`);
  g += rect(mx + 0.62 * PP, top + 0.25 * PP, MW - 1.24 * PP, MH - 0.5 * PP, ' rx="3" fill="#dfe2e6"');
  for (const [c, lab] of a.ant || []) {
    const cx = c[1] === 'l' ? mx + MW * 0.33 : mx + MW * 0.67, cy = c[0] === 'b' ? top + MH - 0.75 * PP : top + 0.75 * PP;
    g += `<circle cx="${cx}" cy="${cy}" r="${0.36 * PP}" fill="#c9a24a" stroke="#7a5e20"/><circle cx="${cx}" cy="${cy}" r="${0.12 * PP}" fill="#7a5e20"/>` + tx(cx, cy + (c[0] === 'b' ? -0.55 * PP : 0.85 * PP), lab, ' class="pm" text-anchor="middle"');
  }
  titles += tx(mx + MW / 2, top + MH + 18, mod.name, ' class="pt" text-anchor="middle"') + tx(mx + MW / 2, top + MH + 34, units(`${mod.chip} · ${mod.band} · ${mod.dbm} dBm`), ' class="pm" text-anchor="middle"');
  Lo.extraIds.forEach((id, k) => {
    const ex = mx + (dir === 1 ? 0 : MW - EW);
    g += rect(ex, Lo.exTop[k], EW, Lo.exH[k], ' rx="6" fill="#37474f" stroke="#1c262b"') + tx(ex + EW / 2, Lo.exTop[k] + 0.62 * PP, T(ART_EXTRAS[id].title), ' class="pe" text-anchor="middle"');
  });
  // wires over the parts: a white casing, then the colour; dashed where the wire runs under the board
  const base = g; g = '';
  let wsvg = '';
  for (const r of Lo.routes) {
    const col = wcol(r.w);
    for (const [x1, y1, x2, y2, d] of routePieces(r, BW, BH, art.plug)) {
      grow(x1, y1); grow(x2, y2);
      const path = `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, dash = d ? ' stroke-dasharray="7 5"' : '';
      wsvg += `<path d="${path}" stroke="#fff" stroke-width="6"${dash}/><path d="${path}" stroke="${col}" stroke-width="3.2"${dash}/>`;
    }
  }
  // pads of the module, with what each connects to
  const padAt = {}; // num -> {x, y, edge}
  const leftX = mx, rightX = mx + MW, used = new Map();
  for (const r of Lo.routes) if (!r.w.extra) used.set(r.end.num, r);
  const jl = new Map(); for (const [p, q] of Lo.jumpers) { jl.set(p, q); jl.set(q, p); }
  const brs = new Set(Lo.bridges.flat());
  const startOf = new Map(); for (const r of Lo.routes) if (!r.w.extra) startOf.set(r.end.num, r);
  [[a.left, leftX, 1], [a.right, rightX, -1]].forEach(([list, ex, inward]) => list.forEach((p, i) => {
    if (!p) return;
    const [num, name] = p, y = top + (0.9 + i) * PP, r = used.get(num);
    padAt[num] = { x: ex, y, inward };
    const col = r ? wcol(r.w) : brs.has(num) ? WCOL.VCC : jl.has(num) ? WCOL.TXEN : null;
    g += rect(ex - 0.28 * PP, y - 0.22 * PP, 0.56 * PP, 0.44 * PP, ` rx="2" fill="#d6b65c" stroke="${col || '#8a6d23'}" stroke-width="${col ? 2.6 : 1}"`);
    const dont = (a.dont || []).includes(num), dim = !r && !jl.has(num) && !brs.has(num) && !dont;
    const tail = r ? ` → ${artShort(art, r.start.key)}` : brs.has(num) ? ` ⇢ ${Lo.bridges.find(b2 => b2.includes(num)).join('+')}` : jl.has(num) ? ` ↔ ${jl.get(num)}` : dont ? ' ×' : '';
    const anchor = inward === 1 ? '' : ' text-anchor="end"', lx = ex + inward * (0.62 * PP + 5);
    g += `<text x="${lx.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="pl${dim ? ' dim' : ''}"${anchor}><tspan class="pn">${num}</tspan> ${esc(name)}${tail ? `<tspan fill="${dont ? '#c62828' : col}" class="pb">${esc(tail)}</tspan>` : ''}</text>`;
  }));
  // extras' pads
  Lo.extraIds.forEach((id, k) => {
    const ex = dir === 1 ? mx : mx + MW, inward = dir;
    ART_EXTRAS[id].pads.forEach((name, i) => {
      const y = Lo.exTop[k] + (1.4 + i) * PP, r = Lo.routes.find(q => q.w.extra === id && q.end.name === name), col = r ? wcol(r.w) : null;
      g += rect(ex - 0.28 * PP, y - 0.22 * PP, 0.56 * PP, 0.44 * PP, ` rx="2" fill="#d6b65c" stroke="${col || '#8a6d23'}" stroke-width="${col ? 2.6 : 1}"`);
      const anchor = inward === 1 ? '' : ' text-anchor="end"', lx = ex + inward * (0.42 * PP + 5);
      g += `<text x="${lx.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="pe${r ? '' : ' dim'}"${anchor}>${esc(name)}${r ? `<tspan class="pb"> → ${esc(artShort(art, r.start.key))}</tspan>` : ''}</text>`;
    });
  });
  // solder bridges, the TXEN–DIO2 link and the bulk capacitor at the module's edge
  for (const br of Lo.bridges) {
    const [p, q] = br.map(n => padAt[n]);
    if (p && q) g += `<path d="M${p.x} ${p.y}L${q.x} ${q.y}" stroke="${WCOL.VCC}" stroke-width="${0.34 * PP}" stroke-linecap="round" opacity=".85"/>`;
  }
  for (const [n1, n2] of Lo.jumpers) {
    const p = padAt[n1], q = padAt[n2]; if (!p || !q) continue;
    const bx = p.x - p.inward * 15;
    grow(bx, p.y);
    g += `<path d="M${p.x} ${p.y}C${bx} ${p.y} ${bx} ${q.y} ${q.x} ${q.y}" fill="none" stroke="#fff" stroke-width="6"/><path d="M${p.x} ${p.y}C${bx} ${p.y} ${bx} ${q.y} ${q.x} ${q.y}" fill="none" stroke="${WCOL.TXEN}" stroke-width="3.2"/>`;
  }
  if (Lo.cap) {
    const p = padAt[Lo.cap[0]], q = padAt[Lo.cap[1]];
    if (p && q && p.inward === q.inward && Math.abs(p.y - q.y) < 1.5 * PP) {
      const cx = p.x - p.inward * 9, m = (p.y + q.y) / 2, s = Math.sign(q.y - p.y);
      g += `<path d="M${cx} ${p.y}V${m - 3 * s}M${cx - 6} ${m - 3 * s}H${cx + 6}M${cx - 6} ${m + 3 * s}H${cx + 6}M${cx} ${m + 3 * s}V${q.y}M${p.x} ${p.y}H${cx}M${q.x} ${q.y}H${cx}" stroke="#37474f" stroke-width="2" fill="none"/>`;
      g += tx(cx - p.inward * 9, m + 4, 'C', ` class="pb" fill="#37474f"${p.inward === 1 ? ' text-anchor="end"' : ''}`);
    }
  }
  // board pins and their printed labels
  const usedPin = new Map(); for (const r of Lo.routes) if (!usedPin.has(r.start.p)) usedPin.set(r.start.p, r);
  for (const p of boardPins(art)) {
    const x = p.x * PP, y = p.y * PP, r = usedPin.get(p), col = r ? wcol(r.w) : null;
    const pw = PI_POWER[p.key] && art === ART_BOARDS.rpi ? PI_POWER[p.key] : null;
    const ring = col || (pw ? (pw === 'GND' ? '#111' : pw === '5V' ? '#e57373' : '#ffb74d') : '#c9a24a');
    g += `<circle cx="${x}" cy="${y}" r="${0.3 * PP}" fill="${r ? '#fff' : p.under ? 'none' : '#151617'}" stroke="${ring}" stroke-width="${r ? 3.4 : 2.2}"${p.under ? ' stroke-dasharray="3 2"' : ''}/>`;
    if (art.num) g += tx(x, y + 3.2, String(art.num(p)), ` class="pnum" text-anchor="middle" fill="${r ? '#111' : '#e8eaed'}"`);
    const lab = artText(art, p.key);
    if (lab) {
      const left = p.side === 'l' || (p.side === null && p.x < art.w / 2);
      const beside = p.at === 'r', lx = beside ? x + 0.5 * PP : p.side === null ? x : left ? x + 0.5 * PP : x - 0.5 * PP;
      const ly = beside ? y + 4 : p.side === null ? y + (p.i % 2 && p.at !== 't' ? 0.8 * PP : -0.45 * PP) : y + 4; // pads off the edge: labels above and below in turn
      g += tx(lx, ly, lab + (p.under ? ' ▫' : ''), ` class="pbl${r ? ' on' : ''}${p.side === null ? ' in' : ''}"${beside ? '' : p.side === null ? ' text-anchor="middle"' : left ? '' : ' text-anchor="end"'}`);
    }
  }
  // labels on the wires next to the board
  const seen = new Set();
  for (const r of Lo.routes) {
    if (seen.has(r.net)) continue; seen.add(r.net);
    const col = wcol(r.w), cy = r.ys, edge = r.near ? Lo.nearEdge : Lo.farEdge, cu = r.near ? edge + 6 + r.po + r.pw / 2 : edge - 6 - r.po - r.pw / 2, cx = dir * cu;
    g += rect(cx - r.pw / 2, cy - 9, r.pw, 18, ` rx="9" fill="${col}" stroke="#fff" stroke-width="1.5"`) + tx(cx, cy + 4, r.text, ` class="pp" text-anchor="middle" fill="${lum(col) > 0.62 ? '#111' : '#fff'}"`);
  }
  const vb = [box[0] - 14, box[1] - 14, box[2] - box[0] + 28, box[3] - box[1] + 28].map(v => v.toFixed(0)).join(' ');
  return `<svg viewBox="${vb}" role="img" aria-label="${esc(BUILDS[buildId].board || T(art.title))} + ${esc(mod.name)}">${base}<g fill="none">${wsvg}</g>${g}<g class="halo">${titles}</g></svg>`;
}
