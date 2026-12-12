new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-label])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.label=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => n < 0 ? '−' + (-n) : String(n);
const ISSUE = 'https://github.com/meshtastic/firmware/issues/12657';
const PR = 'https://github.com/meshtastic/firmware/pull/12658';

let lang = RH.lang;
const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en);
const EN = x => x == null ? '' : typeof x === 'string' ? x : x.en;

const UI = {
  tag: {en: 'For Meshtastic nodes · unofficial', ru: 'Для нод Meshtastic · неофициально'},
  sub: {en: "Paste a Meshtastic node's serial boot log. The page explains why the LoRa radio did or did not start. It runs entirely in your browser; nothing is uploaded.", ru: 'Вставьте лог загрузки ноды Meshtastic из последовательного порта. Страница объяснит, почему LoRa-радио запустилось или нет. Всё работает в вашем браузере, лог никуда не отправляется.'},
  logLabel: {en: 'Serial log', ru: 'Лог из порта'},
  open: {en: 'Open file', ru: 'Открыть файл'},
  clear: {en: 'Clear', ru: 'Очистить'},
  samples: {en: 'Examples:', ru: 'Примеры:'},
  sampleNote: {en: 'The log shown is a made-up example. Paste your own to replace it.', ru: 'Сейчас показан выдуманный пример. Вставьте свой лог вместо него.'},
  ph: {en: 'Paste the log here, or drop a .txt or .log file', ru: 'Вставьте лог сюда или перетащите файл .txt или .log'},
  ladder: {en: 'Radio probes, in the order the firmware tried them', ru: 'Пробы радио в том порядке, в каком их делала прошивка'},
  copy: {en: 'Copy report (English, for GitHub or a forum)', ru: 'Скопировать отчёт (на английском, для GitHub или форума)'},
  copied: {en: 'Copied', ru: 'Скопировано'},
  copyFail: {en: 'Copying was blocked: select the text below and copy it.', ru: 'Браузер не дал скопировать: выделите текст ниже и скопируйте вручную.'},
  refH: {en: 'Error code reference', ru: 'Справочник кодов'},
  q: {en: 'Search a code or a word, e.g. -707 or TCXO', ru: 'Поиск по коду или слову, например -707 или TCXO'},
  rlH: {en: 'RadioLib result codes', ru: 'Коды результата RadioLib'},
  ceH: {en: 'Meshtastic critical errors', ru: 'Критические ошибки Meshtastic'},
  foot1: {en: 'Unofficial community tool, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.', ru: 'Неофициальный инструмент сообщества, не связан с Meshtastic LLC и не одобрен ею. Meshtastic® — зарегистрированный товарный знак Meshtastic LLC.'},
  foot2: {en: "The rules follow the firmware source (src/mesh/RadioInterface.cpp, src/mesh/SX126xInterface.cpp, mesh.proto) and RadioLib's src/TypeDef.h as of December 2026. A diagnosis is a starting point, not a verdict: check it against your hardware.", ru: 'Правила написаны по исходникам прошивки (src/mesh/RadioInterface.cpp, src/mesh/SX126xInterface.cpp, mesh.proto) и src/TypeDef.h из RadioLib по состоянию на декабрь 2026. Диагноз — отправная точка, а не приговор: сверяйте его со своим железом.'},
  docs: {en: 'Official list of critical error codes', ru: 'Официальный список критических ошибок'},
  src: {en: 'Source code and bug reports on GitHub', ru: 'Исходный код и сообщения об ошибках на GitHub'},
  plan: {en: 'Choosing hardware? Node planner', ru: 'Выбираете железо? Конструктор узла'},
  empty: {en: 'Paste a boot log to start', ru: 'Вставьте лог загрузки, чтобы начать'},
  allOk: {en: 'The radio is up and nothing looks wrong', ru: 'Радио работает, проблем не видно'},
  means: {en: 'What it means', ru: 'Что это значит'},
  todo: {en: 'What to do', ru: 'Что делать'},
  ev: {en: 'From your log', ru: 'Из вашего лога'},
  thCode: {en: 'Code', ru: 'Код'}, thName: {en: 'Name', ru: 'Имя'}, thMean: {en: 'Meaning', ru: 'Значение'},
  noMatch: {en: 'No code matches.', ru: 'Ничего не найдено.'},
  fault: {en: 'Fault', ru: 'Неисправность'}, check: {en: 'Check', ru: 'Проверить'}, ok: {en: 'OK', ru: 'В порядке'},
  nFault: {en: n => n === 1 ? '1 fault' : n + ' faults', ru: n => n + ' ' + plural(n, 'неисправность', 'неисправности', 'неисправностей')},
  nCheck: {en: n => n + ' to check', ru: n => n + ' ' + plural(n, 'пункт', 'пункта', 'пунктов') + ' проверить'},
  nOk: {en: n => n + ' OK', ru: n => n + ' в порядке'},
  f_fw: {en: 'Firmware', ru: 'Прошивка'}, f_env: {en: 'Build env', ru: 'Сборка (env)'}, f_region: {en: 'Region', ru: 'Регион'},
  f_freq: {en: 'Frequency', ru: 'Частота'}, f_chan: {en: 'Channel · preset', ru: 'Канал · пресет'}, f_power: {en: 'Tx power', ru: 'Мощность'},
  f_radio: {en: 'Radio', ru: 'Радио'}, f_spi: {en: 'LoRa SPI pins', ru: 'Пины SPI радио'}, f_reset: {en: 'Reset reason', ru: 'Причина сброса'}
};
function plural(n, one, few, many) { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many; }

const PRESETS = ['LongFast','LongSlow','VeryLongSlow','MediumSlow','MediumFast','ShortSlow','ShortFast','LongModerate','ShortTurbo','LongTurbo','LiteFast','LiteSlow','NarrowFast','NarrowSlow','TinyFast','TinySlow','MediumTurbo'];

const RL = {
  '0': ['NONE', {en: 'Success.', ru: 'Успех.'}],
  '-1': ['UNKNOWN', {en: 'Unspecified failure.', ru: 'Неуточнённая ошибка.'}],
  '-2': ['CHIP_NOT_FOUND', {en: "The chip did not answer with the version string this driver expects: nothing answered on SPI, or it is another chip type. Normal for the earlier probes of a build that supports several radios.", ru: 'Чип не ответил строкой версии, которую ждёт этот драйвер: по SPI никто не ответил или это чип другого типа. Для первых проб в сборке с несколькими типами радио это нормально.'}],
  '-3': ['MEMORY_ALLOCATION_FAILED', {en: 'Out of memory.', ru: 'Не хватило памяти.'}],
  '-4': ['PACKET_TOO_LONG', {en: 'Packet longer than the radio allows.', ru: 'Пакет длиннее, чем допускает радио.'}],
  '-5': ['TX_TIMEOUT', {en: 'A transmission did not finish in time; often the DIO1 (IRQ) pin is wrong.', ru: 'Передача не завершилась вовремя; часто неверно подключён DIO1 (IRQ).'}],
  '-6': ['RX_TIMEOUT', {en: 'Nothing was received in the receive window.', ru: 'В окне приёма ничего не пришло.'}],
  '-7': ['CRC_MISMATCH', {en: 'A received packet was corrupted.', ru: 'Принятый пакет повреждён.'}],
  '-8': ['INVALID_BANDWIDTH', {en: 'Bandwidth not supported by this chip.', ru: 'Полоса не поддерживается этим чипом.'}],
  '-9': ['INVALID_SPREADING_FACTOR', {en: 'Spreading factor not supported.', ru: 'Коэффициент расширения (SF) не поддерживается.'}],
  '-10': ['INVALID_CODING_RATE', {en: 'Coding rate not supported.', ru: 'Скорость кодирования (CR) не поддерживается.'}],
  '-12': ['INVALID_FREQUENCY', {en: 'Frequency outside the chip range: SX1268 covers 410–810 MHz, SX1262 and LLCC68 cover 150–960 MHz.', ru: 'Частота вне диапазона чипа: SX1268 — 410–810 МГц, SX1262 и LLCC68 — 150–960 МГц.'}],
  '-13': ['INVALID_OUTPUT_POWER', {en: 'Tx power outside what the chip accepts.', ru: 'Мощность передачи вне допустимого для чипа диапазона.'}],
  '-16': ['SPI_WRITE_FAILED', {en: 'A register write did not read back the same value: SPI wiring or noise.', ru: 'Запись в регистр не подтвердилась при чтении: проводка SPI или помехи.'}],
  '-17': ['INVALID_CURRENT_LIMIT', {en: 'Over-current limit not accepted.', ru: 'Ограничение тока не принято.'}],
  '-18': ['INVALID_PREAMBLE_LENGTH', {en: 'Preamble length not accepted.', ru: 'Длина преамбулы не принята.'}],
  '-20': ['WRONG_MODEM', {en: 'Command for a modem (LoRa or FSK) that is not active.', ru: 'Команда для модема (LoRa или FSK), который сейчас не активен.'}],
  '-24': ['LORA_HEADER_DAMAGED', {en: 'A received LoRa header was damaged.', ru: 'Заголовок принятого LoRa-пакета повреждён.'}],
  '-25': ['UNSUPPORTED', {en: 'Not supported by this chip.', ru: 'Не поддерживается этим чипом.'}],
  '-28': ['NULL_POINTER', {en: 'Internal error: null pointer.', ru: 'Внутренняя ошибка: нулевой указатель.'}],
  '-701': ['INVALID_CRC_CONFIGURATION', {en: 'CRC settings not accepted.', ru: 'Настройки CRC не приняты.'}],
  '-702': ['LORA_DETECTED', {en: 'Not an error: a LoRa signal was detected while checking the channel.', ru: 'Не ошибка: при проверке канала обнаружен LoRa-сигнал.'}],
  '-703': ['INVALID_TCXO_VOLTAGE', {en: 'The TCXO voltage is not one the chip supports (1.6–3.3 V).', ru: 'Такое напряжение TCXO чип не поддерживает (допустимо 1,6–3,3 В).'}],
  '-704': ['INVALID_MODULATION_PARAMETERS', {en: 'Modulation parameters do not fit together.', ru: 'Параметры модуляции несовместимы.'}],
  '-705': ['SPI_CMD_TIMEOUT', {en: 'The chip kept BUSY high too long: BUSY pin wrong, chip held in reset, or its oscillator did not start.', ru: 'Чип слишком долго держал BUSY: неверный пин BUSY, чип в сбросе или не запустился генератор.'}],
  '-706': ['SPI_CMD_INVALID', {en: 'The chip received a garbled command: SPI wiring, swapped MISO and MOSI, long wires.', ru: 'Чип получил искажённую команду: проводка SPI, перепутаны MISO и MOSI, длинные провода.'}],
  '-707': ['SPI_CMD_FAILED', {en: 'The chip could not execute a command. Almost always a TCXO and crystal mismatch: a TCXO set up on a crystal module, or no TCXO voltage on a TCXO module.', ru: 'Чип не смог выполнить команду. Почти всегда это несовпадение TCXO и кварца: TCXO включён на модуле с кварцем или на модуль с TCXO не подано напряжение.'}],
  '-708': ['INVALID_SLEEP_PERIOD', {en: 'Sleep period too short.', ru: 'Слишком короткий период сна.'}],
  '-709': ['INVALID_RX_PERIOD', {en: 'Receive period not accepted.', ru: 'Период приёма не принят.'}]
};

const CE = {
  1: ['TX_WATCHDOG', {en: 'A transmit did not complete in time. Check the DIO1 (IRQ) pin and the radio supply.', ru: 'Передача не завершилась вовремя. Проверьте пин DIO1 (IRQ) и питание радио.'}],
  2: ['SLEEP_ENTER_WAIT', {en: 'A software problem when entering sleep.', ru: 'Программная проблема при уходе в сон.'}],
  3: ['NO_RADIO', {en: 'No LoRa radio could be found. The radio findings above say why.', ru: 'LoRa-радио не найдено. Причину ищите в находках про радио.'}],
  4: ['UNSPECIFIED', {en: 'Not normally used.', ru: 'Обычно не используется.'}],
  5: ['UBLOX_UNIT_FAILED', {en: 'Configuring a u-blox GPS failed.', ru: 'Не удалось настроить GPS u-blox.'}],
  6: ['NO_AXP192', {en: 'The power-management chip this board should have is missing or broken. Often a wrong build env.', ru: 'Нет или не отвечает микросхема питания, которая должна быть на этой плате. Часто это неверная сборка (env).'}],
  7: ['INVALID_RADIO_SETTING', {en: 'The radio rejected a setting (region, preset, frequency or power) it does not support.', ru: 'Радио отвергло настройку (регион, пресет, частоту или мощность), которую не поддерживает.'}],
  8: ['TRANSMIT_FAILED', {en: 'Data went to the radio but it never signalled the end of transmit. Check DIO1 and the supply.', ru: 'Данные ушли в радио, но оно не сообщило о конце передачи. Проверьте DIO1 и питание.'}],
  9: ['BROWNOUT', {en: 'The CPU supply dropped below its minimum.', ru: 'Напряжение питания процессора упало ниже допустимого.'}],
  10: ['SX1262_FAILURE', {en: 'The SX126x self-test failed.', ru: 'Самотест SX126x не прошёл.'}],
  11: ['RADIO_SPI_BUG', {en: 'A failure while sending packets, likely software. Report it with the log.', ru: 'Сбой при отправке пакетов, скорее программный. Сообщите о нём с логом.'}],
  12: ['FLASH_CORRUPTION_RECOVERABLE', {en: 'The flash filesystem was damaged and repaired.', ru: 'Файловая система во флеше была повреждена и восстановлена.'}],
  13: ['FLASH_CORRUPTION_UNRECOVERABLE', {en: 'The flash filesystem was damaged beyond repair; settings such as the region will be lost.', ru: 'Файловая система во флеше повреждена безвозвратно; настройки, включая регион, будут потеряны.'}]
};
const rlName = c => (RL[String(c)] || ['?'])[0];

const L = (en, ru) => ({en, ru});
const SAMPLES = [
  {id: 'tcxo', label: L('SX1268 without TCXO', 'SX1268 без TCXO'), text:
`ESP-ROM:esp32s3-20210327
rst:0x1 (POWERON),boot:0x8 (SPI_FAST_FLASH_BOOT)
INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset
INFO  | ??:??:?? 0 S:B:54,2.8.2.0a1b2c3,t-energy-s3_e22,meshtastic/firmware
INFO  | ??:??:?? 0 Init NodeDB
INFO  | ??:??:?? 0 Wanted region 2, using EU_433
DEBUG | ??:??:?? 0 SPI.begin(SCK=6, MISO=4, MOSI=13, NSS=5)
INFO  | ??:??:?? 0 Start meshradio init
INFO  | ??:??:?? 0 Radio freq=433.875, config.lora.frequency_offset=0.000
INFO  | ??:??:?? 0 Set radio: region=EU_433, name=LongFast, config=0, ch=0, power=10
INFO  | ??:??:?? 0 Final Tx power: 10 dBm
INFO  | ??:??:?? 0 SX126x init result -2
WARN  | ??:??:?? 0 No SX1262 radio
INFO  | ??:??:?? 0 Start meshradio init
INFO  | ??:??:?? 0 Radio freq=433.875, config.lora.frequency_offset=0.000
INFO  | ??:??:?? 0 Set radio: region=EU_433, name=LongFast, config=0, ch=0, power=10
INFO  | ??:??:?? 0 Final Tx power: 10 dBm
INFO  | ??:??:?? 0 SX126x init result -707
WARN  | ??:??:?? 0 No SX1268 radio
ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1246
INFO  | ??:??:?? 0 Not using WIFI`},
  {id: 'wiring', label: L('Wiring fault', 'Ошибка проводки'), text:
`INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset
INFO  | ??:??:?? 0 S:B:115,2.8.2.0a1b2c3,EBYTE_ESP32-S3,meshtastic/firmware
INFO  | ??:??:?? 0 Wanted region 3, using EU_868
DEBUG | ??:??:?? 0 SPI.begin(SCK=12, MISO=13, MOSI=11, NSS=10)
INFO  | ??:??:?? 0 Start meshradio init
INFO  | ??:??:?? 0 Radio freq=869.525, config.lora.frequency_offset=0.000
INFO  | ??:??:?? 0 Set radio: region=EU_868, name=LongFast, config=0, ch=0, power=27
INFO  | ??:??:?? 0 SX126x init result -2
WARN  | ??:??:?? 0 No SX1262 radio
INFO  | ??:??:?? 0 SX126x init result -2
WARN  | ??:??:?? 0 No SX1268 radio
ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1246`},
  {id: 'unset', label: L('Region not set', 'Регион не задан'), text:
`INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset
INFO  | ??:??:?? 0 S:B:43,2.8.2.0a1b2c3,heltec-v3,meshtastic/firmware
INFO  | ??:??:?? 0 Wanted region 0, using UNSET
DEBUG | ??:??:?? 0 SPI.begin(SCK=9, MISO=11, MOSI=10, NSS=8)
INFO  | ??:??:?? 0 Start meshradio init
INFO  | ??:??:?? 0 Radio freq=906.875, config.lora.frequency_offset=0.000
INFO  | ??:??:?? 0 Set radio: region=UNSET, name=LongFast, config=0, ch=19, power=30
INFO  | ??:??:?? 0 SX126x init result 0
INFO  | ??:??:?? 0 Frequency set to 906.875000
INFO  | ??:??:?? 0 Bandwidth set to 250.000000
INFO  | ??:??:?? 0 Power output set to 22
INFO  | ??:??:?? 0 SX1262 init success
WARN  | ??:??:?? 0 lora rx disabled: Region unset`},
  {id: 'brown', label: L('Brownout loop', 'Сбросы по питанию'), text:
`ESP-ROM:esp32s3-20210327
rst:0x1 (POWERON),boot:0x8 (SPI_FAST_FLASH_BOOT)
INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset
INFO  | ??:??:?? 0 S:B:115,2.8.2.0a1b2c3,EBYTE_ESP32-S3,meshtastic/firmware
INFO  | ??:??:?? 0 Wanted region 3, using EU_868
INFO  | ??:??:?? 0 Set radio: region=EU_868, name=LongFast, config=0, ch=0, power=27
DEBUG | ??:??:?? 0 TCXO start-up delay 1000 us
INFO  | ??:??:?? 0 SX126x init result 0
INFO  | ??:??:?? 0 Frequency set to 869.525000
INFO  | ??:??:?? 0 Bandwidth set to 250.000000
INFO  | ??:??:?? 0 Power output set to 22
INFO  | ??:??:?? 0 SX1262 init success
ESP-ROM:esp32s3-20210327
rst:0xf (BROWN_OUT_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)
INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=brownout
INFO  | ??:??:?? 0 S:B:115,2.8.2.0a1b2c3,EBYTE_ESP32-S3,meshtastic/firmware
DEBUG | ??:??:?? 0 TCXO start-up delay 1000 us
INFO  | ??:??:?? 0 SX126x init result 0
INFO  | ??:??:?? 0 SX1262 init success
ESP-ROM:esp32s3-20210327
rst:0xf (BROWN_OUT_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)
INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=brownout`}
];

const CHIPS = /^(SX1262|SX1268|LLCC68|LR1110|LR1120|LR1121|LR2021|RF95|SX1280|STM32WL)$/;

function parse(text) {
  const lines = text.split(/\r?\n/).map(s => s.replace(/\x1b\[[0-9;]*m/g, ''));
  const P = {lines, at: [], crit: [], fx: {}, boots: [], rom: [], unset: [], crash: [], down: [], no24: [], xosc: [], tcxoRetry: []};
  let tcxoSeen = false, cur = null, m;
  lines.forEach((s, i) => {
    if ((m = s.match(/S:B:(\d+),([^,\s]+),([^,\s]+)/))) { P.fx.fw = m[2]; P.fx.env = m[3]; P.fx.fwLine = i; }
    if ((m = s.match(/Booted, wake cause \d+.*reset_reason=(\w+)/))) P.boots.push({i, why: m[1]});
    if ((m = s.match(/^\s*rst:0x[0-9a-f]+ \(([A-Z0-9_]+)\)/i))) P.rom.push({i, why: m[1]});
    if ((m = s.match(/Wanted region (\d+), (?:using|regulatory override to) (\S+)/))) { P.fx.region = m[2]; P.fx.regionLine = i; }
    if ((m = s.match(/Set radio: region=([^,]+), name=([^,]+), config=(\d+), ch=(\d+), power=(-?\d+)/))) { P.fx.region = m[1]; P.fx.chan = m[2]; P.fx.preset = PRESETS[+m[3]] || m[3]; P.fx.power = +m[5]; }
    if ((m = s.match(/Radio freq=([\d.]+)/))) P.fx.freq = +m[1];
    if ((m = s.match(/Final Tx power: (-?\d+) dBm/))) P.fx.power = +m[1];
    if ((m = s.match(/SPI\.begin\(([^)]*)\)/))) { P.fx.spi = m[1]; P.fx.spiLine = i; }
    if (/TCXO start-up delay|Keep TCXO on in standby/.test(s)) tcxoSeen = true;
    if ((m = s.match(/\b(SX126x|SX128x|RF95|LR11x0|LR20x0|LR2021) init result (-?\d+)/))) {
      if (cur && cur.done == null && cur.code === 0) cur.osc = cur.osc || (tcxoSeen ? 'TCXO' : '');
      cur = {fam: m[1], code: +m[2], lines: [i], tcxo: tcxoSeen};
      P.at.push(cur);
      tcxoSeen = false;
    }
    if ((m = s.match(/Frequency set to ([\d.]+)/)) && cur) cur.freq = +m[1];
    if ((m = s.match(/Bandwidth set to ([\d.]+)/)) && cur) cur.bw = +m[1];
    if ((m = s.match(/Power output set to (-?\d+)/)) && cur) cur.pwr = +m[1];
    if ((m = s.match(/\bNo (\w+) radio(?: with (TCXO|XTAL))?/)) && CHIPS.test(m[1])) {
      if (cur && cur.done == null) { cur.name = m[1]; cur.done = false; cur.osc = m[2] || ''; cur.lines.push(i); }
      else P.at.push(cur = {name: m[1], done: false, osc: m[2] || '', lines: [i]});
    }
    if ((m = s.match(/\b(\w+) init success(?:, (TCXO|XTAL), Vref ([\d.]+)V)?/)) && CHIPS.test(m[1])) {
      const osc = m[2] || (cur && cur.tcxo ? 'TCXO' : '');
      if (cur && cur.done == null) { cur.name = m[1]; cur.done = true; cur.osc = osc; cur.lines.push(i); }
      else P.at.push(cur = {name: m[1], done: true, osc, lines: [i]});
    }
    if ((m = s.match(/[Rr]ecord critical error (\d+)/) || s.match(/critical error (\d+)/i))) P.crit.push({code: +m[1], i});
    if (/Region unset/.test(s)) P.unset.push(i);
    if (/does not support 2\.4GHz/.test(s)) P.no24.push(i);
    if (/Guru Meditation|^Backtrace:|abort\(\) was called|panic'ed/.test(s)) P.crash.push(i);
    if (/SX126x unrecoverable|re-init failed|radio down until reboot/.test(s)) P.down.push(i);
    if (/XOSC_START_ERR/.test(s)) P.xosc.push(i);
    if (/retrying without TCXO/.test(s)) P.tcxoRetry.push(i);
  });
  const okA = P.at.find(a => a.done);
  if (okA) { P.fx.radio = okA.name + (okA.osc ? ' · ' + okA.osc : ''); if (okA.freq) P.fx.freq = okA.freq; if (okA.pwr != null) P.fx.power = okA.pwr; }
  P.fx.reset = (P.boots[P.boots.length - 1] || {}).why;
  return P;
}

function diagnose(P) {
  const F = [], at = P.at, ok = at.find(a => a.done);
  const name = a => a.name || a.fam || '?';
  const hadNF = idx => at.slice(0, idx).some(a => a.code === -2);
  const covered = new Set();
  const regionAdvice = L('Pick the region that is legal where you are and matches your module’s band: 433 MHz modules need a 433 region (EU_433, UA_433…), 868/915 MHz modules an 868 or 915 one.', 'Выберите регион, который разрешён у вас и подходит под диапазон модуля: модулям на 433 МГц нужен регион 433 (EU_433, UA_433…), модулям на 868/915 МГц — 868 или 915.');

  at.forEach((a, idx) => {
    if (a.code !== -707 || covered.has(-707)) return;
    if (a.name === 'SX1268' && !a.osc && hadNF(idx)) {
      covered.add(-707); covered.add(-2);
      F.push({sev: 'fault', big: num(-707),
        title: L('The SX1268 was started without its TCXO', 'SX1268 запущен без своего TCXO'),
        means: L('Your chip identifies itself as SX1268, so the SX1262 probe returns −2 and the firmware falls back to its SX1268 path. Since firmware 2.5.21 that path does not apply the DIO3 TCXO voltage. The chip then waits for a crystal it does not have and returns −707. EBYTE E22-400M30S modules are known to hit this; chips that still identify as SX1261 hide it.',
                 'Чип называет себя SX1268, поэтому проба SX1262 даёт −2, и прошивка переходит к ветке SX1268. Начиная с версии 2.5.21 эта ветка не подаёт напряжение TCXO через DIO3. Чип ждёт кварц, которого на модуле нет, и возвращает −707. Так точно ломаются модули EBYTE E22-400M30S; чипы, которые представляются как SX1261, проблему скрывают.'),
        todo: [L('Use a build that includes the fix proposed in meshtastic/firmware PR #12658, or apply its change (a few lines in src/mesh/RadioInterface.cpp) and build yourself.', 'Используйте сборку с исправлением из PR #12658 в meshtastic/firmware или внесите его изменение (несколько строк в src/mesh/RadioInterface.cpp) и соберите сами.'),
               L('If you build yourself, adding -D TCXO_OPTIONAL to build_flags also works: the firmware then tries the SX1268 with the TCXO first.', 'Если собираете сами, поможет и флаг -D TCXO_OPTIONAL в build_flags: тогда прошивка сначала пробует SX1268 с TCXO.'),
               L('Nothing in the app changes this: the TCXO voltage is set at build time.', 'Из приложения это не исправить: напряжение TCXO задаётся при сборке.')],
        ev: at.slice(0, idx + 1).flatMap(x => x.lines),
        links: [[ISSUE, L('Issue #12657', 'Issue #12657')], [PR, L('Fix: PR #12658', 'Исправление: PR #12658')]]});
    } else if (a.name === 'LLCC68' && !a.osc && hadNF(idx)) {
      covered.add(-707); covered.add(-2);
      F.push({sev: 'fault', big: num(-707),
        title: L('The LLCC68 was probably started without its TCXO', 'LLCC68, вероятно, запущен без TCXO'),
        means: L('Same pattern as the known SX1268 problem: the firmware’s LLCC68 path never applies the TCXO voltage either. This case has not been confirmed on hardware yet.', 'Та же картина, что и в известной проблеме SX1268: ветка LLCC68 в прошивке тоже не подаёт напряжение TCXO. На железе этот случай пока не подтверждён.'),
        todo: [L('Post this log on issue #12657: it shows the fix should cover the LLCC68 path too.', 'Выложите этот лог в issue #12657: он покажет, что исправление нужно и для ветки LLCC68.'),
               L('Check that your module really has a TCXO and which voltage it needs (usually 1.8 V).', 'Проверьте, что на модуле действительно TCXO и какое напряжение ему нужно (обычно 1,8 В).')],
        ev: at.slice(0, idx + 1).flatMap(x => x.lines), links: [[ISSUE, L('Issue #12657', 'Issue #12657')]]});
    } else {
      covered.add(-707);
      F.push({sev: 'fault', big: num(-707),
        title: L('The oscillator setting does not match the module', 'Настройка генератора не совпадает с модулем'),
        means: L('−707 (SPI_CMD_FAILED) almost always means the firmware set up a TCXO on a module that has a plain crystal, the other way round, or used the wrong TCXO voltage.' + (a.osc ? ' This attempt used ' + a.osc + '.' : ''), '−707 (SPI_CMD_FAILED) почти всегда значит, что прошивка включила TCXO на модуле с обычным кварцем, наоборот, или задала не то напряжение TCXO.' + (a.osc ? ' Эта попытка шла в режиме ' + a.osc + '.' : '')),
        todo: [L('Check SX126X_DIO3_TCXO_VOLTAGE in your board’s variant.h: modules with a DIO3-powered TCXO, EBYTE E22 included, mostly use 1.8 V; a crystal module must leave it undefined.', 'Проверьте SX126X_DIO3_TCXO_VOLTAGE в variant.h вашей платы: модулям с TCXO от DIO3, включая EBYTE E22, обычно нужно 1,8 В; для модуля с кварцем макрос не задаётся.'),
               L('Not sure which your module has? Build with -D TCXO_OPTIONAL so the firmware tries both.', 'Не знаете, что стоит на модуле? Соберите с -D TCXO_OPTIONAL, и прошивка попробует оба варианта.'),
               L('Make sure you flashed the build env made for your board.', 'Убедитесь, что прошита сборка (env) именно для вашей платы.')],
        ev: [...a.lines, ...P.xosc]});
    }
  });

  const tried = at.filter(a => a.code != null);
  if (!ok && tried.length && tried.every(a => a.code === -2)) {
    covered.add(-2);
    F.push({sev: 'fault', big: num(-2),
      title: L('Nothing on the SPI bus answered as a radio', 'По шине SPI радио не ответило'),
      means: L('Every probe returned −2 (CHIP_NOT_FOUND): the firmware read the chip’s version string and got nothing it recognises, usually because nothing answered at all.', 'Все пробы вернули −2 (CHIP_NOT_FOUND): прошивка прочитала строку версии чипа и не узнала её — обычно потому, что не ответил никто.'),
      todo: [L('Check that the build env matches your board: the pin map comes from it.', 'Проверьте, что сборка (env) соответствует плате: распиновка берётся из неё.'),
             L('Compare the pins the firmware used' + (P.fx.spi ? ' (' + P.fx.spi + ')' : '') + ' with your wiring, plus RESET and BUSY.', 'Сравните пины, которые использовала прошивка' + (P.fx.spi ? ' (' + P.fx.spi + ')' : '') + ', со своей проводкой, а также RESET и BUSY.'),
             L('Swapped MISO and MOSI is a common DIY mistake.', 'Перепутанные MISO и MOSI — частая ошибка в самоделках.'),
             L('Check that the module gets 3.3 V and shares ground with the board; shorten long jumper wires.', 'Проверьте, что на модуль приходит 3,3 В и земля общая с платой; укоротите длинные провода.')],
      ev: [...(P.fx.spiLine != null ? [P.fx.spiLine] : []), ...tried.flatMap(a => a.lines)]});
  }

  const tips = {
    '-705': [L('The radio held BUSY too long', 'Радио слишком долго держало BUSY'), [L('Check the BUSY pin in your variant against the wiring.', 'Сверьте пин BUSY в variant.h с проводкой.'), L('Check the RESET pin: a chip held in reset never answers.', 'Проверьте пин RESET: чип, удерживаемый в сбросе, не отвечает.'), L('An oscillator that does not start gives this too: check the TCXO setting as for −707.', 'То же бывает, если не запускается генератор: проверьте настройку TCXO, как для −707.')]],
    '-706': [L('The radio did not understand the SPI commands', 'Радио не поняло команды по SPI'), [L('Check SCK, MISO and MOSI; keep wires short.', 'Проверьте SCK, MISO и MOSI; провода должны быть короткими.'), L('Make sure no other device on the same bus drives MISO.', 'Убедитесь, что никакое другое устройство на шине не тянет MISO.'), L('Check that the grounds are joined.', 'Проверьте, что земли соединены.')]],
    '-703': [L('The TCXO voltage in the build is not valid', 'Напряжение TCXO в сборке недопустимо'), [L('Set SX126X_DIO3_TCXO_VOLTAGE to a value the chip supports (1.6–3.3 V; usually 1.8 V).', 'Задайте SX126X_DIO3_TCXO_VOLTAGE в допустимых пределах (1,6–3,3 В; обычно 1,8 В).')]],
    '-12': [L('The frequency is outside this chip’s range', 'Частота вне диапазона этого чипа'), [regionAdvice, L('Check any frequency override in the LoRa settings.', 'Проверьте ручную подстройку частоты в настройках LoRa.')]]
  };
  const seen = new Set();
  at.forEach(a => {
    if (a.code == null || a.code === 0 || covered.has(a.code) || seen.has(a.code)) return;
    if (a.code === -2) return;
    seen.add(a.code);
    const r = RL[String(a.code)], tip = tips[String(a.code)];
    F.push({sev: 'fault', big: num(a.code),
      title: tip ? tip[0] : L(`Radio start-up returned ${a.code} (${r ? r[0] : 'unknown code'})`, `Запуск радио вернул ${a.code} (${r ? r[0] : 'неизвестный код'})`),
      means: r ? L(`${r[0]}: ${r[1].en}` + (a.code === -12 && P.fx.freq ? ` The firmware asked for ${P.fx.freq} MHz.` : ''), `${r[0]}: ${r[1].ru}` + (a.code === -12 && P.fx.freq ? ` Прошивка запросила ${P.fx.freq} МГц.` : '')) : L('This code is not in the reference below.', 'Этого кода нет в справочнике ниже.'),
      todo: tip ? tip[1] : [L('Search the code in the RadioLib documentation or post the log with your board details.', 'Поищите код в документации RadioLib или выложите лог с описанием платы.')],
      ev: a.lines});
  });

  if (ok && at.some(a => a.code === -2) && !covered.has(-2)) {
    F.push({sev: 'ok', big: num(-2),
      title: L('The earlier −2 is normal here', 'Ранний −2 здесь в порядке вещей'),
      means: L(`The firmware tries radio types in a fixed order. Your ${ok.name} answered to its own probe, so the earlier probes failing with −2 is expected.`, `Прошивка перебирает типы радио в фиксированном порядке. Ваш ${ok.name} ответил на свою пробу, поэтому −2 на более ранних пробах — ожидаемо.`),
      ev: at.filter(a => a.code === -2).flatMap(a => a.lines)});
  }

  if (P.down.length) F.push({sev: 'fault', big: '↓',
    title: L('The radio went down after start-up', 'Радио отказало после запуска'),
    means: L('The SX126x stopped accepting settings and a re-initialisation failed. It stays down until reboot.', 'SX126x перестал принимать настройки, и повторная инициализация не удалась. Радио не работает до перезагрузки.'),
    todo: [L('Check the radio supply under transmit load and the wiring.', 'Проверьте питание радио под нагрузкой передачи и проводку.'), L('If it repeats, report it with this log.', 'Если повторяется, сообщите об этом с логом.')], ev: P.down});

  const brown = [...P.boots.filter(b => /brownout/i.test(b.why)), ...P.rom.filter(r => /BROWN_?OUT/i.test(r.why))];
  if (brown.length) F.push({sev: 'fault', big: 'Vcc',
    title: L('The board reset on low supply voltage', 'Плата сбрасывается из-за просадки питания'),
    means: L('A brownout reset means the supply dipped below the CPU minimum. 30 dBm modules such as E22-xxxM30S draw several hundred mA while transmitting.', 'Сброс по brownout значит, что напряжение просело ниже минимума процессора. Модули на 30 дБм вроде E22-xxxM30S потребляют при передаче сотни миллиампер.'),
    todo: [L('Power the node from a solid 5 V source or a charged battery, not a weak USB port or a long thin cable.', 'Питайте ноду от надёжного источника 5 В или заряженного аккумулятора, а не от слабого USB-порта или длинного тонкого кабеля.'),
           L('Add a low-ESR capacitor (100–470 µF) close to the radio module’s supply pins.', 'Поставьте конденсатор с низким ESR (100–470 мкФ) у выводов питания радиомодуля.'),
           L('To confirm, lower the Tx power: if the resets stop, it is the supply.', 'Для проверки снизьте мощность передачи: если сбросы прекратятся, дело в питании.')],
    ev: brown.map(b => b.i)});

  const nBoots = Math.max(P.boots.length, P.rom.length), whys = [...new Set((P.boots.length ? P.boots : P.rom).map(b => b.why))].join(', ');
  if (nBoots > 1) F.push({sev: brown.length ? 'check' : 'fault', big: '×' + nBoots,
    title: L(`The node started ${nBoots} times in this capture`, `В этом логе нода стартовала ${nBoots} раз${nBoots % 10 >= 2 && nBoots % 10 <= 4 && (nBoots % 100 < 10 || nBoots % 100 >= 20) ? 'а' : ''}`),
    means: L('It keeps rebooting. Reset reasons seen: ' + whys + '.', 'Нода перезагружается по кругу. Причины сброса: ' + whys + '.'),
    todo: [L('brownout points to power; a watchdog reason to a hang, often a radio pin the firmware waits on forever; panic to a crash.', 'brownout указывает на питание; watchdog — на зависание, часто из-за пина радио, которого прошивка ждёт вечно; panic — на падение прошивки.')],
    ev: [...P.boots, ...P.rom].map(b => b.i).sort((a, b) => a - b)});

  if (P.crash.length) F.push({sev: 'fault', big: '!',
    title: L('The firmware crashed', 'Прошивка упала'),
    means: L('The log contains a panic or a backtrace.', 'В логе есть panic или backtrace.'),
    todo: [L('Decode the backtrace with the .elf from the same build: PlatformIO’s esp32_exception_decoder monitor filter does it for you.', 'Расшифруйте backtrace с помощью .elf той же сборки: это делает фильтр монитора esp32_exception_decoder в PlatformIO.'),
           L('Attach the decoded trace and the firmware version to a bug report.', 'Приложите расшифрованный trace и версию прошивки к отчёту об ошибке.')], ev: P.crash});

  if (P.no24.length) F.push({sev: 'check', big: '2.4',
    title: L('This chip cannot do 2.4 GHz', 'Этот чип не работает на 2,4 ГГц'),
    means: L('The region was LORA_24 but the radio is sub-GHz, so the firmware reverted the region to UNSET.', 'Был выбран регион LORA_24, но радио работает ниже 1 ГГц, поэтому прошивка сбросила регион в UNSET.'),
    todo: [regionAdvice], ev: P.no24});

  if (P.unset.length || P.fx.region === 'UNSET') F.push({sev: 'check', big: 'UNSET',
    title: L('The LoRa region is not set', 'Регион LoRa не задан'),
    means: L('With the region UNSET the node neither transmits nor receives, even though the radio itself works.', 'Пока регион UNSET, нода не передаёт и не принимает, хотя само радио исправно.'),
    todo: [L('Set it in the app: Settings → LoRa → Region.', 'Задайте его в приложении: Настройки → LoRa → Регион.'), regionAdvice],
    ev: [...(P.fx.regionLine != null ? [P.fx.regionLine] : []), ...P.unset]});

  const critSeen = new Set();
  P.crit.forEach(c => {
    if (critSeen.has(c.code)) return; critSeen.add(c.code);
    const e = CE[c.code];
    F.push({sev: c.code === 3 && F.some(f => f.sev === 'fault') ? 'check' : 'fault', big: String(c.code),
      title: L(`Critical error ${c.code}: ${e ? e[0] : 'unknown'}`, `Критическая ошибка ${c.code}: ${e ? e[0] : 'неизвестная'}`),
      means: e ? e[1] : L('This code is not in the list below.', 'Этого кода нет в списке ниже.'),
      ev: P.crit.filter(x => x.code === c.code).map(x => x.i)});
  });

  if (ok) F.push({sev: 'ok', big: ok.freq ? String(+ok.freq.toFixed(3)) : 'OK',
    title: L(`The ${ok.name} radio started`, `Радио ${ok.name} запустилось`),
    means: L([ok.osc && ('oscillator: ' + ok.osc), ok.freq && (ok.freq + ' MHz'), ok.bw && ('bandwidth ' + ok.bw + ' kHz'), ok.pwr != null && (ok.pwr + ' dBm')].filter(Boolean).join(' · ') || 'Init success.',
             [ok.osc && ('генератор: ' + ok.osc), ok.freq && (ok.freq + ' МГц'), ok.bw && ('полоса ' + ok.bw + ' кГц'), ok.pwr != null && (ok.pwr + ' дБм')].filter(Boolean).join(' · ') || 'Инициализация прошла успешно.'),
    ev: ok.lines});

  if (!at.length && !F.length) F.push({sev: 'check', big: '?',
    title: L('No radio start-up lines in this log', 'В логе нет строк запуска радио'),
    means: L('There is no “init result” or “init success” line, so the capture probably started too late.', 'Нет строк «init result» или «init success» — скорее всего, запись начата слишком поздно.'),
    todo: [L('Open a serial monitor at 115200 baud first, then press the board’s reset button, and copy everything from the first line.', 'Сначала откройте монитор порта на 115200 бод, затем нажмите кнопку сброса на плате и скопируйте всё с первой строки.'),
           L('Some apps filter device logs; a plain serial monitor (for example pio device monitor) shows everything.', 'Некоторые приложения фильтруют логи; обычный монитор порта (например, pio device monitor) показывает всё.')], ev: []});

  const rank = {fault: 0, check: 1, ok: 2};
  return F.map((f, i) => ({...f, i})).sort((a, b) => rank[a.sev] - rank[b.sev] || a.i - b.i);
}

let P = null, F = [], sampleId = 'tcxo';

function evHtml(ev) {
  const u = [...new Set(ev)].sort((a, b) => a - b).slice(0, 14);
  if (!u.length) return '';
  const w = String(u[u.length - 1] + 1).length;
  return `<h4>${esc(T(UI.ev))}</h4><pre>${u.map(i => `<span class="ln">${String(i + 1).padStart(w, ' ')}</span>  ${esc(P.lines[i].trim())}`).join('\n')}</pre>`;
}

function render() {
  const text = $('#log').value;
  const empty = !text.trim();
  P = parse(text); F = empty ? [] : diagnose(P);
  const n = s => F.filter(f => f.sev === s).length;
  const nf = n('fault'), nc = n('check'), no = n('ok');
  $('#kicker').innerHTML = empty ? '' : [nf && `<b>${esc(UI.nFault[lang](nf))}</b>`, nc && esc(UI.nCheck[lang](nc)), no && esc(UI.nOk[lang](no))].filter(Boolean).join(' · ');
  const top = F.find(f => f.sev !== 'ok');
  $('#verdict').textContent = empty ? T(UI.empty) : top ? T(top.title) : T(UI.allOk);

  const fx = P.fx, facts = [
    ['f_fw', fx.fw], ['f_env', fx.env], ['f_radio', fx.radio], ['f_region', fx.region],
    ['f_freq', fx.freq && fx.freq + (lang === 'ru' ? ' МГц' : ' MHz')], ['f_chan', fx.chan && [...new Set([fx.chan, fx.preset].filter(Boolean))].join(' · ')],
    ['f_power', fx.power != null && fx.power + (lang === 'ru' ? ' дБм' : ' dBm')], ['f_spi', fx.spi], ['f_reset', fx.reset]
  ].filter(f => f[1] != null && f[1] !== false && f[1] !== '');
  $('#facts').hidden = empty || !facts.length;
  $('#facts').innerHTML = facts.map(([k, v]) => `<div><dt>${esc(T(UI[k]))}</dt><dd>${esc(v)}</dd></div>`).join('');

  const steps = P.at.filter(a => a.code != null || a.name);
  $('#ladder').hidden = empty || !steps.length;
  $('#steps').innerHTML = steps.map(a => {
    const cls = a.done ? 'ok' : a.done === false || (a.code != null && a.code !== 0) ? 'bad' : '';
    const c = a.code != null ? a.code : a.done ? 0 : null;
    return `<li><div class="step ${cls}"><b>${esc(a.name || a.fam)}${a.osc ? ' · ' + esc(a.osc) : ''}</b><span class="c">${c != null ? esc(num(c)) : '—'}</span><small>${c != null ? esc(rlName(c)) : ''}</small></div></li>`;
  }).join('');

  $('#findings').innerHTML = F.map(f => `<article class="f ${f.sev}">
    <div class="big${String(f.big).length > 4 ? ' s' : ''}">${esc(f.big)}</div>
    <div><span class="sev">${esc(T(UI[f.sev]))}</span><h3>${esc(T(f.title))}</h3>
    <p>${esc(T(f.means))}</p>
    ${f.todo && f.todo.length ? `<h4>${esc(T(UI.todo))}</h4><ol>${f.todo.map(t => `<li>${esc(T(t))}</li>`).join('')}</ol>` : ''}
    ${evHtml(f.ev || [])}
    ${f.links ? `<div class="links">${f.links.map(([h, l]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(T(l))}</a>`).join('')}</div>` : ''}
    </div></article>`).join('');
  $('#copyrow').hidden = empty;
  $('#fallback').hidden = true; $('#copied').textContent = '';
}

function report() {
  const fx = P.fx, out = ['### Boot log doctor report', ''];
  const row = (k, v) => v != null && v !== '' && out.push(`- ${k}: ${v}`);
  row('Firmware', fx.fw && fx.fw + (fx.env ? ` (${fx.env})` : ''));
  row('Region', fx.region); row('Frequency', fx.freq && fx.freq + ' MHz'); row('Tx power', fx.power != null ? fx.power + ' dBm' : null);
  row('Radio', fx.radio); row('LoRa SPI pins', fx.spi); row('Reset reason', fx.reset);
  if (P.at.length) row('Radio probes', P.at.map(a => `${a.name || a.fam}${a.osc ? ' ' + a.osc : ''} ${a.code != null ? a.code + ' ' + rlName(a.code) : a.done ? 'ok' : 'failed'}`).join(' → '));
  F.forEach(f => {
    out.push('', `**${EN(UI[f.sev])}: ${EN(f.title)}**`, EN(f.means));
    if (f.todo && f.todo.length) f.todo.forEach(t => out.push('- ' + EN(t)));
    const u = [...new Set(f.ev || [])].sort((a, b) => a - b).slice(0, 14);
    if (u.length) out.push('```', ...u.map(i => P.lines[i].trim()), '```');
    if (f.links) out.push(f.links.map(([h, l]) => `${EN(l)}: ${h}`).join(' · '));
  });
  return out.join('\n');
}

function renderRef() {
  const q = $('#q').value.trim().toLowerCase().replace('−', '-');
  const hit = (c, n, m) => !q || (c + ' ' + n + ' ' + m.en + ' ' + m.ru).toLowerCase().includes(q);
  const rl = Object.keys(RL).map(Number).sort((a, b) => b - a).filter(c => hit(c, RL[c][0], RL[c][1]));
  const ce = Object.keys(CE).map(Number).filter(c => hit(c, CE[c][0], CE[c][1]));
  const head = `<thead><tr><th>${esc(T(UI.thCode))}</th><th>${esc(T(UI.thName))}</th><th>${esc(T(UI.thMean))}</th></tr></thead>`;
  const none = `<tr><td colspan="3" class="none">${esc(T(UI.noMatch))}</td></tr>`;
  $('#rl').innerHTML = head + '<tbody>' + (rl.map(c => `<tr><td>${esc(num(c))}</td><td><code>${esc(RL[c][0])}</code></td><td>${esc(T(RL[c][1]))}</td></tr>`).join('') || none) + '</tbody>';
  $('#ce').innerHTML = head + '<tbody>' + (ce.map(c => `<tr><td>${c}</td><td><code>${esc(CE[c][0])}</code></td><td>${esc(T(CE[c][1]))}</td></tr>`).join('') || none) + '</tbody>';
}

function renderSamples() {
  $('#samples').innerHTML = `<span>${esc(T(UI.samples))}</span>` + SAMPLES.map(s => `<button type="button" data-s="${s.id}" aria-pressed="${s.id === sampleId}">${esc(T(s.label))}</button>`).join('');
  $('#snote').hidden = !sampleId;
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i]').forEach(e => { const v = UI[e.dataset.i]; if (v) e.textContent = T(v); });
  document.querySelectorAll('[data-ip]').forEach(e => { const v = UI[e.dataset.ip]; if (v) e.placeholder = T(v); });
  renderSamples(); render(); renderRef();
}

function loadSample(id) {
  const s = SAMPLES.find(x => x.id === id); if (!s) return;
  sampleId = id; $('#log').value = s.text; renderSamples(); render();
}

let tmr;
$('#log').addEventListener('input', () => { if (sampleId) { sampleId = ''; renderSamples(); } clearTimeout(tmr); tmr = setTimeout(render, 200); });
$('#samples').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) loadSample(b.dataset.s); });
$('#clear').addEventListener('click', () => { $('#log').value = ''; sampleId = ''; renderSamples(); render(); $('#log').focus(); });
$('#q').addEventListener('input', renderRef);
RH.onLang(() => { lang = RH.lang; applyLang(); });
const readFile = f => { if (!f) return; const r = new FileReader(); r.onload = () => { $('#log').value = String(r.result); sampleId = ''; renderSamples(); render(); }; r.readAsText(f); };
$('#file').addEventListener('change', e => { readFile(e.target.files[0]); e.target.value = ''; });
const ta = $('#log');
ta.addEventListener('dragover', e => { e.preventDefault(); ta.classList.add('drag'); });
ta.addEventListener('dragleave', () => ta.classList.remove('drag'));
ta.addEventListener('drop', e => { e.preventDefault(); ta.classList.remove('drag'); readFile(e.dataTransfer.files[0]); });
$('#copy').addEventListener('click', async () => {
  const txt = report();
  try { await navigator.clipboard.writeText(txt); $('#copied').textContent = T(UI.copied); $('#fallback').hidden = true; }
  catch (e) { const fb = $('#fallback'); fb.value = txt; fb.hidden = false; fb.focus(); fb.select(); $('#copied').textContent = T(UI.copyFail); }
});

$('#log').value = SAMPLES[0].text;
applyLang();
}
