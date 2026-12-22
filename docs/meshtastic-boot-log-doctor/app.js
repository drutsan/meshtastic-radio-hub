new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-label])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.label=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => n < 0 ? '−' + (-n) : String(n);
const ISSUE = 'https://github.com/meshtastic/firmware/issues/12657';
const PR = 'https://github.com/meshtastic/firmware/pull/12718';
const WIRING = '../meshtastic-wiring/';

let lang = RH.lang;
const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en);
const EN = x => x == null ? '' : typeof x === 'string' ? x : x.en;
// A number for the reader, with as many decimals as it has (up to 3) and the decimal comma in ru and uk (RH.fmt). The English
// text, which also goes into the copied report, keeps the plain number.
const fnum = n => RH.fmt(+n, Math.min(3, (String(+(+n).toFixed(3)).split('.')[1] || '').length));

const UI = {
  tag: {en: 'For Meshtastic nodes · unofficial', ru: 'Для узлов Meshtastic · неофициально', uk: 'Для вузлів Meshtastic · неофіційно'},
  sub: {en: "Paste a Meshtastic node's serial boot log. The page explains why the LoRa radio did or did not start. It runs entirely in your browser; nothing is uploaded.", ru: 'Вставьте лог загрузки узла Meshtastic из последовательного порта. Страница объяснит, почему LoRa-радио запустилось или нет. Всё работает в вашем браузере: лог никуда не отправляется.', uk: 'Вставте журнал завантаження вузла Meshtastic із послідовного порту. Сторінка пояснить, чому LoRa-радіо запустилося чи ні. Усе працює у вашому браузері, журнал нікуди не надсилається.'},
  usb: {en: 'Read over USB', ru: 'Прочитать по USB', uk: 'Прочитати через USB'},
  usbStop: {en: 'Stop reading', ru: 'Остановить чтение', uk: 'Зупинити читання'},
  usbHint: {en: 'Reading over USB restarts an ESP32 board to catch the log from the first line. Close other programs that use the port: the web flasher, a serial monitor, the Meshtastic web client.', ru: 'При чтении по USB плата на ESP32 перезапускается, чтобы лог начался с первой строки. Закройте другие программы, занявшие порт: вебфлешер, монитор порта, веб-клиент Meshtastic.', uk: 'Під час читання через USB плата на ESP32 перезапускається, щоб журнал почався з першого рядка. Закрийте інші програми, що зайняли порт: вебфлешер, монітор порту, вебклієнт Meshtastic.'},
  usbNo: {en: 'This page can read the log over USB itself in Chrome or Edge on a computer. Your browser does not support that.', ru: 'В Chrome или Edge на компьютере эта страница сама читает лог по USB. Ваш браузер этого не умеет.', uk: 'У Chrome або Edge на комп’ютері ця сторінка сама читає журнал через USB. Ваш браузер цього не вміє.'},
  usbOn: {en: 'Reading. If nothing appears within a few seconds, press the reset button on the board.', ru: 'Идёт чтение. Если за несколько секунд ничего не появилось, нажмите кнопку сброса на плате.', uk: 'Триває читання. Якщо за кілька секунд нічого не з’явилося, натисніть кнопку скидання на платі.'},
  usbEnd: {en: 'Reading stopped.', ru: 'Чтение остановлено.', uk: 'Читання зупинено.'},
  usbBusy: {en: 'The port did not open. Another program is probably using it: close it and try again.', ru: 'Порт не открылся. Скорее всего, его занимает другая программа: закройте её и попробуйте снова.', uk: 'Порт не відкрився. Найімовірніше, його займає інша програма: закрийте її та спробуйте знову.'},
  usbLost: {en: 'The board disconnected and did not come back within 10 s. The log so far is kept.', ru: 'Плата отключилась и не вернулась за 10 с. Уже прочитанный лог сохранён.', uk: 'Плата від’єдналася й не повернулася за 10 с. Уже прочитаний журнал збережено.'},
  logLabel: {en: 'Serial log', ru: 'Лог из порта', uk: 'Журнал із порту'},
  open: {en: 'Open file', ru: 'Открыть файл', uk: 'Відкрити файл'},
  clear: {en: 'Clear', ru: 'Очистить', uk: 'Очистити'},
  samples: {en: 'Examples:', ru: 'Примеры:', uk: 'Приклади:'},
  sampleNote: {en: 'The log shown is a made-up example. Paste your own to replace it.', ru: 'Сейчас показан выдуманный пример. Вставьте свой лог вместо него.', uk: 'Зараз показано вигаданий приклад. Вставте свій журнал замість нього.'},
  ph: {en: 'Paste the log here, or drop a .txt or .log file', ru: 'Вставьте лог сюда или перетащите файл .txt или .log', uk: 'Вставте журнал сюди або перетягніть файл .txt чи .log'},
  ladder: {en: 'Radio probes, in the order the firmware tried them', ru: 'Пробы радио в том порядке, в каком их делала прошивка', uk: 'Спроби запуску радіо в тому порядку, у якому їх робила прошивка'},
  ladderLast: {en: 'Radio probes of the last start, in the order the firmware tried them', ru: 'Пробы радио при последнем запуске в том порядке, в каком их делала прошивка', uk: 'Спроби запуску радіо під час останнього запуску в тому порядку, у якому їх робила прошивка'},
  copy: {en: 'Copy report (English, for GitHub or a forum)', ru: 'Скопировать отчёт (на английском, для GitHub или форума)', uk: 'Скопіювати звіт (англійською, для GitHub або форуму)'},
  copied: {en: 'Copied', ru: 'Скопировано', uk: 'Скопійовано'},
  copyFail: {en: 'Copying was blocked: select the text below and copy it.', ru: 'Браузер не дал скопировать: выделите текст ниже и скопируйте вручную.', uk: 'Браузер не дав скопіювати: виділіть текст нижче й скопіюйте вручну.'},
  refH: {en: 'Error code reference', ru: 'Справочник кодов', uk: 'Довідник кодів'},
  q: {en: 'Search a code or a word, e.g. -707 or TCXO', ru: 'Поиск по коду или слову, например -707 или TCXO', uk: 'Пошук за кодом або словом, наприклад -707 чи TCXO'},
  fbL: {en: 'Report', ru: 'Отчёт', uk: 'Звіт'},
  qL: {en: 'Search codes', ru: 'Поиск по кодам', uk: 'Пошук за кодами'},
  rlH: {en: 'RadioLib result codes', ru: 'Коды результата RadioLib', uk: 'Коди результату RadioLib'},
  ceH: {en: 'Meshtastic critical errors', ru: 'Критические ошибки Meshtastic', uk: 'Критичні помилки Meshtastic'},
  foot1: {en: 'Unofficial community tool, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.', ru: 'Неофициальный инструмент сообщества, не связан с Meshtastic LLC и не одобрен ею. Meshtastic® — зарегистрированный товарный знак Meshtastic LLC.', uk: 'Неофіційний інструмент спільноти, не пов’язаний з Meshtastic LLC і не схвалений нею. Meshtastic® — зареєстрована торговельна марка Meshtastic LLC.'},
  foot2: {en: "The rules follow the firmware source (src/mesh/RadioInterface.cpp, src/mesh/SX126xInterface.cpp, mesh.proto) and RadioLib's src/TypeDef.h as of December 2026. A diagnosis is a starting point, not a verdict: check it against your hardware.", ru: 'Правила написаны по исходникам прошивки (src/mesh/RadioInterface.cpp, src/mesh/SX126xInterface.cpp, mesh.proto) и src/TypeDef.h из RadioLib по состоянию на декабрь 2026. Диагноз — отправная точка, а не приговор: сверяйте его со своим железом.', uk: 'Правила складено за вихідним кодом прошивки (src/mesh/RadioInterface.cpp, src/mesh/SX126xInterface.cpp, mesh.proto) і src/TypeDef.h з RadioLib станом на грудень 2026. Діагноз — відправна точка, а не вирок: звіряйте його зі своїм залізом.'},
  docs: {en: 'Official list of critical error codes', ru: 'Официальный список критических ошибок', uk: 'Офіційний список критичних помилок'},
  src: {en: 'Source code and bug reports on GitHub', ru: 'Исходный код и сообщения об ошибках на GitHub', uk: 'Вихідний код і повідомлення про помилки на GitHub'},
  plan: {en: 'Choosing hardware? Node planner', ru: 'Выбираете железо? Конструктор узла', uk: 'Обираєте залізо? Конструктор вузла'},
  empty: {en: 'Paste a boot log to start', ru: 'Вставьте лог загрузки, чтобы начать', uk: 'Вставте журнал завантаження, щоб почати'},
  allOk: {en: 'The radio is up and nothing looks wrong', ru: 'Радио работает, проблем не видно', uk: 'Радіо працює, проблем не видно'},
  means: {en: 'What it means', ru: 'Что это значит', uk: 'Що це означає'},
  todo: {en: 'What to do', ru: 'Что делать', uk: 'Що робити'},
  ev: {en: 'From your log', ru: 'Из вашего лога', uk: 'З вашого журналу'},
  thCode: {en: 'Code', ru: 'Код', uk: 'Код'}, thName: {en: 'Name', ru: 'Имя', uk: 'Назва'}, thMean: {en: 'Meaning', ru: 'Значение', uk: 'Значення'},
  noMatch: {en: 'No code matches.', ru: 'Ничего не найдено.', uk: 'Нічого не знайдено.'},
  fault: {en: 'Fault', ru: 'Неисправность', uk: 'Несправність'}, check: {en: 'Check', ru: 'Проверить', uk: 'Перевірити'}, ok: {en: 'OK', ru: 'В порядке', uk: 'У нормі'},
  nFault: {en: n => n === 1 ? '1 fault' : n + ' faults', ru: n => n + ' ' + plural(n, 'неисправность', 'неисправности', 'неисправностей'), uk: n => n + ' ' + plural(n, 'несправність', 'несправності', 'несправностей')},
  nCheck: {en: n => n + ' to check', ru: n => n + ' ' + plural(n, 'пункт', 'пункта', 'пунктов') + ' проверить', uk: n => n + ' ' + plural(n, 'пункт', 'пункти', 'пунктів') + ' перевірити'},
  nOk: {en: n => n + ' OK', ru: n => n + ' в порядке', uk: n => n + ' у нормі'},
  f_fw: {en: 'Firmware', ru: 'Прошивка', uk: 'Прошивка'}, f_env: {en: 'Build env', ru: 'Сборка (env)', uk: 'Збірка (env)'}, f_region: {en: 'Region', ru: 'Регион', uk: 'Регіон'},
  f_freq: {en: 'Frequency', ru: 'Частота', uk: 'Частота'}, f_chan: {en: 'Channel · preset', ru: 'Канал · пресет', uk: 'Канал · пресет'}, f_power: {en: 'Tx power', ru: 'Мощность', uk: 'Потужність'},
  f_radio: {en: 'Radio', ru: 'Радио', uk: 'Радіо'}, f_spi: {en: 'LoRa SPI pins', ru: 'Выводы SPI радиомодуля', uk: 'Виводи SPI радіомодуля'}, f_reset: {en: 'Reset reason', ru: 'Причина сброса', uk: 'Причина скидання'}
};
function plural(n, one, few, many) { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many; }

const PRESETS = ['LongFast','LongSlow','VeryLongSlow','MediumSlow','MediumFast','ShortSlow','ShortFast','LongModerate','ShortTurbo','LongTurbo','LiteFast','LiteSlow','NarrowFast','NarrowSlow','TinyFast','TinySlow','MediumTurbo'];

const RL = {
  '0': ['NONE', {en: 'Success.', ru: 'Успех.', uk: 'Успіх.'}],
  '-1': ['UNKNOWN', {en: 'Unspecified failure.', ru: 'Неуточнённая ошибка.', uk: 'Неуточнена помилка.'}],
  '-2': ['CHIP_NOT_FOUND', {en: "The chip did not answer with the version string this driver expects: nothing answered on SPI, or it is another chip type. Normal for the earlier probes of a build that supports several radios.", ru: 'Чип не ответил строкой версии, которую ждёт этот драйвер: по SPI никто не ответил или это чип другого типа. Для первых проб в сборке с несколькими типами радио это нормально.', uk: 'Чип не відповів рядком версії, якого очікує цей драйвер: на шині SPI ніхто не відповів або це чип іншого типу. Для перших спроб у збірці з кількома типами радіо це нормально.'}],
  '-3': ['MEMORY_ALLOCATION_FAILED', {en: 'Out of memory.', ru: 'Не хватило памяти.', uk: 'Забракло пам’яті.'}],
  '-4': ['PACKET_TOO_LONG', {en: 'Packet longer than the radio allows.', ru: 'Пакет длиннее, чем допускает радио.', uk: 'Пакет довший, ніж допускає радіо.'}],
  '-5': ['TX_TIMEOUT', {en: 'A transmission did not finish in time; often the DIO1 (IRQ) pin is wrong.', ru: 'Передача не завершилась вовремя; часто неверно подключён DIO1 (IRQ).', uk: 'Передача не завершилася вчасно; часто неправильно під’єднано DIO1 (IRQ).'}],
  '-6': ['RX_TIMEOUT', {en: 'Nothing was received in the receive window.', ru: 'В окне приёма ничего не пришло.', uk: 'У вікні приймання нічого не надійшло.'}],
  '-7': ['CRC_MISMATCH', {en: 'A received packet was corrupted.', ru: 'Принятый пакет повреждён.', uk: 'Прийнятий пакет пошкоджено.'}],
  '-8': ['INVALID_BANDWIDTH', {en: 'Bandwidth not supported by this chip.', ru: 'Полоса не поддерживается этим чипом.', uk: 'Смуга не підтримується цим чипом.'}],
  '-9': ['INVALID_SPREADING_FACTOR', {en: 'Spreading factor not supported.', ru: 'Коэффициент расширения (SF) не поддерживается.', uk: 'Коефіцієнт розширення (SF) не підтримується.'}],
  '-10': ['INVALID_CODING_RATE', {en: 'Coding rate not supported.', ru: 'Скорость кодирования (CR) не поддерживается.', uk: 'Швидкість кодування (CR) не підтримується.'}],
  '-12': ['INVALID_FREQUENCY', {en: 'Frequency outside the chip range: SX1268 covers 410–810 MHz, SX1262 and LLCC68 cover 150–960 MHz.', ru: 'Частота вне диапазона чипа: SX1268 — 410–810 МГц, SX1262 и LLCC68 — 150–960 МГц.', uk: 'Частота поза діапазоном чипа: SX1268 — 410–810 МГц, SX1262 і LLCC68 — 150–960 МГц.'}],
  '-13': ['INVALID_OUTPUT_POWER', {en: 'Tx power outside what the chip accepts.', ru: 'Мощность передачи вне допустимого для чипа диапазона.', uk: 'Потужність передачі поза допустимим для чипа діапазоном.'}],
  '-16': ['SPI_WRITE_FAILED', {en: 'A register write did not read back the same value: SPI wiring or noise.', ru: 'Запись в регистр не подтвердилась при чтении: проводка SPI или помехи.', uk: 'Запис у регістр не підтвердився під час читання: підключення SPI або завади.'}],
  '-17': ['INVALID_CURRENT_LIMIT', {en: 'Over-current limit not accepted.', ru: 'Ограничение тока не принято.', uk: 'Обмеження струму не прийнято.'}],
  '-18': ['INVALID_PREAMBLE_LENGTH', {en: 'Preamble length not accepted.', ru: 'Длина преамбулы не принята.', uk: 'Довжину преамбули не прийнято.'}],
  '-20': ['WRONG_MODEM', {en: 'Command for a modem (LoRa or FSK) that is not active.', ru: 'Команда для модема (LoRa или FSK), который сейчас не активен.', uk: 'Команда для модема (LoRa або FSK), який зараз не активний.'}],
  '-24': ['LORA_HEADER_DAMAGED', {en: 'A received LoRa header was damaged.', ru: 'Заголовок принятого LoRa-пакета повреждён.', uk: 'Заголовок прийнятого LoRa-пакета пошкоджено.'}],
  '-25': ['UNSUPPORTED', {en: 'Not supported by this chip.', ru: 'Не поддерживается этим чипом.', uk: 'Не підтримується цим чипом.'}],
  '-28': ['NULL_POINTER', {en: 'Internal error: null pointer.', ru: 'Внутренняя ошибка: нулевой указатель.', uk: 'Внутрішня помилка: нульовий вказівник.'}],
  '-701': ['INVALID_CRC_CONFIGURATION', {en: 'CRC settings not accepted.', ru: 'Настройки CRC не приняты.', uk: 'Налаштування CRC не прийнято.'}],
  '-702': ['LORA_DETECTED', {en: 'Not an error: a LoRa signal was detected while checking the channel.', ru: 'Не ошибка: при проверке канала обнаружен LoRa-сигнал.', uk: 'Не помилка: під час перевірки каналу виявлено LoRa-сигнал.'}],
  // RadioLib 7.6.0 SX126x::setTCXO (src/modules/SX126x/SX126x_config.cpp) takes these eight values and nothing in between.
  '-703': ['INVALID_TCXO_VOLTAGE', {en: 'The TCXO voltage is not one the chip supports: RadioLib accepts only 1.6, 1.7, 1.8, 2.2, 2.4, 2.7, 3.0 or 3.3 V.', ru: 'Такое напряжение TCXO чип не поддерживает: RadioLib принимает только 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 или 3,3 В.', uk: 'Такої напруги TCXO чип не підтримує: RadioLib приймає лише 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 або 3,3 В.'}],
  '-704': ['INVALID_MODULATION_PARAMETERS', {en: 'Modulation parameters do not fit together.', ru: 'Параметры модуляции несовместимы.', uk: 'Параметри модуляції несумісні.'}],
  '-705': ['SPI_CMD_TIMEOUT', {en: 'The chip kept BUSY high too long: BUSY pin wrong, chip held in reset, or its oscillator did not start.', ru: 'Чип слишком долго держал BUSY: неверный вывод BUSY, чип в сбросе или не запустился генератор.', uk: 'Чип надто довго тримав високий рівень на BUSY: неправильний вивід BUSY, чип у стані скидання або не запустився генератор.'}],
  '-706': ['SPI_CMD_INVALID', {en: 'The chip received a garbled command: SPI wiring, swapped MISO and MOSI, long wires.', ru: 'Чип получил искажённую команду: проводка SPI, перепутаны MISO и MOSI, длинные провода.', uk: 'Чип отримав спотворену команду: підключення SPI, переплутані MISO і MOSI, довгі дроти.'}],
  // RadioLib 7.5.0+ SX126x::modSetup() retries config() on the XTAL when it fails with SPI_CMD_FAILED and XOSC_START_ERR;
  // the firmware uses 7.5.0 from v2.7.18 (platformio.ini), 7.6.0 in v2.7.26.
  '-707': ['SPI_CMD_FAILED', {en: 'The chip could not execute a command. At start-up this means its oscillator did not start. Since firmware 2.7.18 (RadioLib 7.5) that is almost always a TCXO module that got no TCXO voltage or the wrong one; older firmware also fails like this on a crystal module set up for a TCXO.', ru: 'Чип не смог выполнить команду. При запуске это значит, что не запустился генератор. Начиная с прошивки 2.7.18 (RadioLib 7.5) почти всегда на модуль с TCXO не подано напряжение TCXO или подано не то; старые прошивки так же сбоят на модуле с кварцем, если для него включён TCXO.', uk: 'Чип не зміг виконати команду. Під час запуску це означає, що не запустився генератор. Починаючи з прошивки 2.7.18 (RadioLib 7.5) майже завжди на модуль із TCXO не подано напругу TCXO або подано не ту; старіші прошивки так само збоять на модулі з кварцом, якщо для нього ввімкнено TCXO.'}],
  '-708': ['INVALID_SLEEP_PERIOD', {en: 'Sleep period too short.', ru: 'Слишком короткий период сна.', uk: 'Надто короткий період сну.'}],
  '-709': ['INVALID_RX_PERIOD', {en: 'Receive period not accepted.', ru: 'Период приёма не принят.', uk: 'Період приймання не прийнято.'}]
};

const CE = {
  1: ['TX_WATCHDOG', {en: 'A transmit did not complete in time. Check the DIO1 (IRQ) pin and the radio supply.', ru: 'Передача не завершилась вовремя. Проверьте вывод DIO1 (IRQ) и питание радио.', uk: 'Передача не завершилася вчасно. Перевірте вивід DIO1 (IRQ) і живлення радіо.'}],
  2: ['SLEEP_ENTER_WAIT', {en: 'A software problem when entering sleep.', ru: 'Программная проблема при уходе в сон.', uk: 'Програмна проблема під час переходу в сон.'}],
  3: ['NO_RADIO', {en: 'No LoRa radio could be found. The radio findings above say why.', ru: 'LoRa-радио не найдено. Причину ищите в пунктах о радио выше.', uk: 'LoRa-радіо не знайдено. Причину шукайте у висновках щодо радіо вище.'}],
  4: ['UNSPECIFIED', {en: 'Not normally used.', ru: 'Обычно не используется.', uk: 'Зазвичай не використовується.'}],
  5: ['UBLOX_UNIT_FAILED', {en: 'Configuring a u-blox GPS failed.', ru: 'Не удалось настроить GPS u-blox.', uk: 'Не вдалося налаштувати GPS u-blox.'}],
  6: ['NO_AXP192', {en: 'The power-management chip this board should have is missing or broken. Often a wrong build env.', ru: 'Нет или не отвечает микросхема питания, которая должна быть на этой плате. Часто это неверная сборка (env).', uk: 'Немає мікросхеми живлення, яка має бути на цій платі, або вона не відповідає. Часто це неправильна збірка (env).'}],
  7: ['INVALID_RADIO_SETTING', {en: 'The radio rejected a setting (region, preset, frequency or power) it does not support.', ru: 'Радио отвергло настройку (регион, пресет, частоту или мощность), которую не поддерживает.', uk: 'Радіо відхилило налаштування (регіон, пресет, частоту чи потужність), яке не підтримує.'}],
  8: ['TRANSMIT_FAILED', {en: 'Data went to the radio but it never signalled the end of transmit. Check DIO1 and the supply.', ru: 'Данные ушли в радио, но оно не сообщило о конце передачи. Проверьте DIO1 и питание.', uk: 'Дані пішли в радіо, але воно не повідомило про кінець передачі. Перевірте DIO1 і живлення.'}],
  9: ['BROWNOUT', {en: 'The CPU supply dropped below its minimum.', ru: 'Напряжение питания процессора упало ниже допустимого.', uk: 'Напруга живлення процесора впала нижче допустимої.'}],
  10: ['SX1262_FAILURE', {en: 'The SX126x self-test failed.', ru: 'Самотест SX126x не прошёл.', uk: 'Самотестування SX126x не пройдено.'}],
  11: ['RADIO_SPI_BUG', {en: 'A failure while sending packets, likely software. Report it with the log.', ru: 'Сбой при отправке пакетов, скорее программный. Сообщите о нём с логом.', uk: 'Збій під час надсилання пакетів, найімовірніше програмний. Повідомте про нього й додайте журнал.'}],
  12: ['FLASH_CORRUPTION_RECOVERABLE', {en: 'The flash filesystem was damaged and repaired.', ru: 'Файловая система во флеше была повреждена и восстановлена.', uk: 'Файлову систему у флеш-пам’яті було пошкоджено й відновлено.'}],
  13: ['FLASH_CORRUPTION_UNRECOVERABLE', {en: 'The flash filesystem was damaged beyond repair; settings such as the region will be lost.', ru: 'Файловая система во флеше повреждена безвозвратно; настройки, включая регион, будут потеряны.', uk: 'Файлову систему у флеш-пам’яті пошкоджено безповоротно; налаштування, зокрема регіон, буде втрачено.'}]
};
const rlName = c => (RL[String(c)] || ['?'])[0];

const L = (en, ru, uk) => ({en, ru, uk});
const SAMPLES = [
  {id: 'tcxo', label: L('SX1268 without TCXO', 'SX1268 без TCXO', 'SX1268 без живлення TCXO'), text:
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
  {id: 'wiring', label: L('Wiring fault', 'Ошибка проводки', 'Помилка підключення'), text:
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
  {id: 'unset', label: L('Region not set', 'Регион не задан', 'Регіон не задано'), text:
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
  {id: 'brown', label: L('Brownout loop', 'Сбросы по питанию', 'Скидання через живлення'), text:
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
INFO  | ??:??:?? 0 Frequency set to 869.525000
INFO  | ??:??:?? 0 Bandwidth set to 250.000000
INFO  | ??:??:?? 0 Power output set to 22
INFO  | ??:??:?? 0 SX1262 init success
ESP-ROM:esp32s3-20210327
rst:0xf (BROWN_OUT_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)
INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=brownout`},
  {id: 'power', label: L('Hangs while sending', 'Зависает при передаче', 'Зависає під час передавання'), text:
`INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset
INFO  | ??:??:?? 0 S:B:54,2.8.3.0a1b2c3,t-energy-s3_e22,meshtastic/firmware
INFO  | ??:??:?? 0 Wanted region 2, using EU_433
DEBUG | ??:??:?? 0 TCXO start-up delay 1000 us
INFO  | ??:??:?? 0 SX126x init result 0
INFO  | ??:??:?? 0 Frequency set to 433.125000
INFO  | ??:??:?? 0 Bandwidth set to 250.000000
INFO  | ??:??:?? 0 Power output set to 10
INFO  | ??:??:?? 1 SX1268 init success
WARN  | ??:??:?? 1 RadioLib err=0 from getTimeOnAir, use configured modem
WARN  | ??:??:?? 2 RadioLib err=0 from getTimeOnAir, use configured modem
WARN  | ??:??:?? 3 RadioLib err=0 from getTimeOnAir, use configured modem
ERROR | ??:??:?? 34 [RadioIf] NOTE! Record critical error 7 at src/mesh/RadioLibInterface.cpp:1204
ERROR | ??:??:?? 34 [RadioIf] Radio chip state lost mid-operation, re-init
INFO  | ??:??:?? 34 [RadioIf] SX126x init result 0
INFO  | ??:??:?? 34 [RadioIf] Radio re-init succeeded
DEBUG | ??:??:?? 34 [RadioIf] Started Tx (id=0x0a1b2c3d fr=0x11223344 to=0xffffffff, transport = 0, WantAck=0, HopLim=3 Ch=8 encrypted len=50 hopStart=3 relay=0x44)
WARN  | ??:??:?? 41 [RadioIf] Can not send yet, busyTx
WARN  | ??:??:?? 58 [RadioIf] Can not send yet, busyTx
WARN  | ??:??:?? 77 [RadioIf] Can not send yet, busyTx
WARN  | ??:??:?? 94 [RadioIf] Can not send yet, busyTx
ERROR | ??:??:?? 94 [RadioIf] Hardware Failure! busyTx >60s
ERROR | ??:??:?? 94 [RadioIf] NOTE! Record critical error 8 at src/mesh/RadioLibInterface.cpp:146`}
];

// meshtasticd logs the module names of its config.yaml, mostly lower case: "sx1262 init success", "No sx1268 radio"
// (v2.7.26 src/platform/portduino/PortduinoGlue.h loraModules, src/mesh/RadioInterface.cpp:289/:293).
const CHIPS = /^(SX1262|SX1268|LLCC68|LR1110|LR1120|LR1121|LR2021|RF95|SX1280|STM32WL)$/i;
// src/RedirectablePrint.cpp colours the level and the message ("\u001b[32m" … "\u001b[0m"). Pasted logs often lose the ESC:
// "^[[32m" (caret notation), "␛[32m" (U+241B) or a bare "[32m". The bare form needs a digit, so thread tags like [mqtt] stay.
const COLOUR = /(?:\x1b|\^\[|\u241b)\[[0-9;]*m|\[\d+(?:;\d+)*m/g;
// Serial monitor timestamps in front of each line: Arduino IDE "12:00:00.123 -> ", PlatformIO's time filter "12:00:00.123 > "
// (platformio/device/monitor/filters/time.py), or "[12:00:00.123] ".
const STAMP = /^\s*(?:\[(?:\d{4}-\d\d-\d\d[ T])?\d\d:\d\d:\d\d(?:[.,]\d+)?\]|(?:\d{4}-\d\d-\d\d[ T])?\d\d:\d\d:\d\d(?:[.,]\d+)? -?>) ?/;

// journalctl puts "Dec 22 12:00:00 host meshtasticd[123]: " before each line, with the month in the system's language, or an ISO
// date with -o short-iso. The host name goes with it, so it does not reach the copied report either.
const JOURNAL = /^\s*(?:\p{L}{3,5}\.? +\d{1,2} \d\d:\d\d:\d\d(?:\.\d+)?|\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:[.,]\d+)?(?:Z|[+-]\d\d:?\d\d)) \S+ [^\s:[\]]+\[\d+\]: /u;

function parse(text) {
  const lines = text.split(/\r\n|\r|\n/).map(s => s.replace(COLOUR, '').replace(JOURNAL, '').replace(STAMP, ''));
  const P = {lines, at: [], crit: [], fx: {}, boots: [], rom: [], bod: [], misfit: [], starts: [], reboot: [], unset: [], crash: [], down: [], no24: [], xosc: [], tcxoRetry: [],
    toa: [], lost: [], deaf: [], busy: [], hw: [], missed: [], txFail: [], sent: [], got: [], echo: []};
  const onAir = new Map(), heard = new Set();
  let wait = null;
  let tcxoSeen = false, cur = null, start = null, rec = null, dio3 = null, m;
  const newStart = i => (rec = null, wait = null, start = {i, lines: []}, P.starts.push(start), start);
  lines.forEach((s, i) => {
    if ((m = s.match(/S:B:(\d+),([^,\s]+)(?:,([^,\s]+))?/))) { P.fx.fw = m[2]; P.fx.env = m[3]; P.fx.fwLine = i; if (m[1] === '37' || /^native/.test(m[3] || '')) P.native = true; }
    // meshtasticd (Linux, HW_VENDOR 37 = PORTDUINO, envs native, native-tft…): "Activate %s radio on SPI port %s" (RadioInterface.cpp:273).
    if (/Activate \w+ radio on SPI port/.test(s)) P.native = true;
    // One start of the node can show up to three lines, in this order: the ESP32 ROM banner "rst:0x1 (POWERON),boot:…",
    // "Booted, wake cause %d (boot count %d), reset_reason=%s" (ESP32 only, src/sleep.cpp:176 in develop, :158 in v2.7.26),
    // and "S:B:%d,%s,%s,%s" (src/main.cpp printInfo(), every platform; "S:B:%d,%s" in 2.5.x and 2.6.x).
    if ((m = s.match(/Booted, wake cause \d+.*reset_reason=(\w+)/))) {
      P.boots.push({i, why: m[1]});
      const b = start && !start.why && start.sb == null ? start : newStart(i);
      b.why = m[1]; b.lines.push(i);
    }
    if ((m = s.match(/^\s*rst:0x[0-9a-f]+ \(([A-Z0-9_]+)\)/i))) { P.rom.push({i, why: m[1]}); const b = newStart(i); b.rom = m[1]; b.lines.push(i); }
    if (/S:B:\d+,/.test(s)) { const b = start && start.sb == null ? start : newStart(i); b.sb = i; b.fw = P.fx.fw + ',' + (P.fx.env || ''); b.lines.push(i); }
    // A reboot the firmware asked for: "Reboot in %d seconds" (src/modules/AdminModule.cpp:1858 in develop, :1358 in v2.7.26),
    // "Rebooting in %d seconds" in 2.5.x.
    if (/\bReboot(?:ing)? in \d+ seconds/.test(s)) P.reboot.push(i);
    // The classic ESP32 has no brownout reset in hardware: the brownout interrupt prints "Brownout detector was triggered" and
    // restarts in software, so the next start shows rst:0xc (SW_CPU_RESET) and reset_reason=reset (ESP-IDF v4.4
    // components/esp_system/port/brownout.c; IDF 5 logs it as "E (…) BOD: Brownout detector was triggered").
    if (/Brownout detector was triggered/.test(s)) P.bod.push({i});
    if ((m = s.match(/Wanted region (\d+), (?:using|regulatory override to) (\S+)/))) { P.fx.region = m[2]; P.fx.regionLine = i; }
    if ((m = s.match(/Set radio: region=([^,]+), name=([^,]+), config=(\d+), ch=(\d+), power=(-?\d+)/))) { P.fx.region = m[1]; P.fx.chan = m[2]; P.fx.preset = PRESETS[+m[3]] || m[3]; P.fx.power = +m[5]; }
    if ((m = s.match(/Radio freq=([\d.]+)/))) P.fx.freq = +m[1];
    if ((m = s.match(/Final Tx power: (-?\d+) dBm/))) P.fx.power = +m[1];
    if ((m = s.match(/SPI\.begin\(([^)]*)\)/))) { P.fx.spi = m[1]; P.fx.spiLine = i; }
    if (/TCXO start-up delay|Keep TCXO on in standby/.test(s)) tcxoSeen = true;
    // 2.7.x and 2.5.x name the oscillator before each SX126x probe (v2.7.26 src/mesh/SX126xInterface.cpp:80-82, v2.5.6 :71-73):
    // "SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage",
    // "SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at %f V".
    if ((m = s.match(/SX126X_DIO3_TCXO_VOLTAGE (not )?defined, (?:not )?using DIO3 as TCXO/))) dio3 = {osc: m[1] ? 'XTAL' : 'TCXO', i};
    // A chip that rejects its settings after start-up is re-initialised in place: "%s rejected modem params, chip state lost?
    // Full re-init", then "%s recovered after re-init" or "%s unrecoverable %s%d, radio down until reboot" (develop
    // src/mesh/SX126xInterface.cpp:361-366; RF95Interface.cpp:313-318, LR11x0Interface.cpp:500-505, SX128xInterface.cpp:216-221).
    // The re-init logs "init result" again: that is part of the recovery, not a new probe.
    if (/rejected modem params, chip state lost\? Full re-init/.test(s)) rec = [i];
    // The chip refused to go back to receive: maybeRecoverChipStateLoss() records critical error 7, logs this line, runs begin()
    // again and ends with "Radio re-init succeeded" or "… failed" (src/mesh/RadioLibInterface.cpp, 2.8.1 and newer). After three
    // failures: "Radio still deaf after %u re-inits, rebooting".
    if (/Radio chip state lost mid-operation, re-init/.test(s)) { P.lost.push(i); rec = [i]; }
    if ((m = s.match(/Radio re-init (succeeded|failed)/))) { if (m[1] === 'failed') P.deaf.push(i); rec = null; }
    if (/Radio still deaf after \d+ re-inits/.test(s)) P.deaf.push(i);
    // A chip that kept its settings answers with the LoRa packet type; one that was reset answers with its power-on default, and
    // the airtime cannot be read ("RadioLib err=%d from getTimeOnAir, use configured modem", RadioLibInterface.h, 2.8.1 and newer).
    if (/from getTimeOnAir, use configured modem/.test(s)) P.toa.push(i);
    if (/^\s*DEBUG\s*\|/.test(s)) P.debug = true;
    // applyModemConfig(): "Slot time: %u msec, preamble time: %u msec", the preamble being 16 symbols.
    if ((m = s.match(/Slot time: \d+ msec, preamble time: (\d+) msec/))) P.fx.preamble = +m[1];
    // "busyTx": a packet waits because the one before it has not been reported as sent. That is normal while a packet is on the
    // air, which takes seconds; after 60 s the firmware logs "Hardware Failure! busyTx …" and restarts 5 s later.
    const up = (s.match(/^\s*[A-Z]+\s*\|\s*\S+\s+(\d+)\s/) || [])[1];
    if (/Can not send yet, busyTx/.test(s)) {
      if (!wait) P.busy.push(wait = {from: null, to: null, n: 0, lines: []});
      if (up != null) { if (wait.from == null) wait.from = +up; wait.to = +up; }
      wait.n++; wait.lines.push(i);
    }
    if (/Hardware Failure! busyTx/.test(s)) P.hw.push(i);
    if (/caught missed [RT]X_DONE/.test(s)) P.missed.push(i);
    if ((m = s.match(/startTransmit failed, error=(-?\d+)/))) P.txFail.push({i, code: +m[1]});
    // printPacket(): "Started Tx (id=0x… fr=0x… to=0x…, transport = …, HopLim=5 …", "Completed sending (…", "Lora RX (…". A packet
    // that starts here and later comes in over the air with fewer hops left was repeated by another node.
    if ((m = s.match(/\b(Started Tx|Completed sending|Lora RX) \(id=(0x[0-9a-f]+)\b.*?HopLim=(\d+)/i))) {
      const id = m[2].toLowerCase(), hop = +m[3];
      if (m[1] === 'Started Tx') { wait = null; if (!heard.has(id) && !/via MQTT/.test(s)) onAir.set(id, {hop, i}); }
      else if (m[1] === 'Completed sending') { wait = null; P.sent.push(i); }
      else { P.got.push(i); const tx = onAir.get(id); if (tx && hop < tx.hop) P.echo.push(tx.i, i); heard.add(id); }
    }
    if (/recovered after re-init/.test(s)) rec = null;
    // "STM32WLx init result %d": src/mesh/STM32WLE5JCInterface.cpp (v2.7.26 and develop), the RAK3172 and Wio-E5.
    if ((m = s.match(/\b(SX126x|SX128x|RF95|LR11x0|LR20x0|LR2021|STM32WLx) init result (-?\d+)/)) && rec) rec.push(i);
    else if (m) {
      if (cur && cur.done == null && cur.code === 0) cur.osc = cur.osc || (tcxoSeen ? 'TCXO' : '');
      cur = {fam: m[1], code: +m[2], lines: [i], tcxo: tcxoSeen, st: P.starts.length - 1};
      if (dio3) { cur.osc = dio3.osc; cur.dio3 = true; cur.lines.unshift(dio3.i); }
      P.at.push(cur);
      tcxoSeen = false; dio3 = null;
    }
    // At start-up the same reinitChip() logs "%s re-init failed %s%d" (radioLibErr = "RadioLib err=") when a setting after begin()
    // fails, before "No … radio" (develop src/mesh/SX126xInterface.cpp:263, RF95Interface.cpp:221, SX128xInterface.cpp:144):
    // that error is the probe's result.
    if ((m = s.match(/\b(SX126x|SX128x|RF95|LR11x0) re-init failed RadioLib err=(-?\d+)/))) {
      if (rec) rec.push(i);
      else if (cur && cur.done == null) { if (!cur.code) cur.code = +m[2]; cur.lines.push(i); }
    }
    // "init result 0" is begin() only: init() goes on with setCurrentLimit, setDio2AsRfSwitch and setCRC, and a failure there
    // ends the probe (v2.7.26 src/mesh/SX126xInterface.cpp:118-136: "Current limit set result %d",
    // "Set DIO2 as %sRF switch, result: %d"; "return res == RADIOLIB_ERR_NONE").
    if ((m = s.match(/Current limit set result (-?\d+)|Set DIO2 as (?:not )?RF switch, result: (-?\d+)/)) && !rec && cur && cur.done == null && cur.code === 0 && +(m[1] || m[2])) {
      cur.code = +(m[1] || m[2]); cur.lines.push(i);
    }
    if ((m = s.match(/Frequency set to ([\d.]+)/)) && cur) cur.freq = +m[1];
    if ((m = s.match(/Bandwidth set to ([\d.]+)/)) && cur) cur.bw = +m[1];
    if ((m = s.match(/Power output set to (-?\d+)/)) && cur) cur.pwr = +m[1];
    // "No %s radio" since 2.5.11; 2.5.10 and older say "Failed to find SX1262 radio" (v2.5.6 src/main.cpp:938, :986), with
    // " with TCXO using DIO3 reference voltage at %f V" (2.5.6) or " with TCXO, Vref %f V" (2.5.7) on the TCXO_OPTIONAL path.
    if ((m = s.match(/\b(No|Failed to find) (\w+) radio(?: with (TCXO|XTAL))?/)) && CHIPS.test(m[2])) {
      const old = m[1] !== 'No';
      const name = m[2].toUpperCase();
      if (cur && cur.done == null) { cur.name = name; cur.done = false; cur.osc = m[3] || cur.osc || ''; cur.old = old; cur.lines.push(i); }
      else P.at.push(cur = {name, done: false, osc: m[3] || '', old, lines: [i], st: P.starts.length - 1});
    }
    // "%s init success" since 2.5.11; 2.5.10 and older say "SX1262 Radio init succeeded, using SX1262 radio", and on the
    // TCXO_OPTIONAL path "SX1262 Radio init succeeded, XTAL, Vref %f V" (v2.5.10 src/main.cpp:951, :967, :981).
    if ((m = s.match(/\b(\w+) (?:Radio )?init succe(?:ss|eded)(?:, (TCXO|XTAL), Vref ([\d.]+) ?V)?/)) && CHIPS.test(m[1])) {
      const osc = m[2] || (cur && cur.done == null && cur.osc) || (cur && cur.tcxo ? 'TCXO' : ''), name = m[1].toUpperCase();
      if (cur && cur.done == null) { cur.name = name; cur.done = true; cur.osc = osc; cur.lines.push(i); }
      else P.at.push(cur = {name, done: true, osc, lines: [i], st: P.starts.length - 1});
    }
    if ((m = s.match(/[Rr]ecord critical error (\d+)/) || s.match(/critical error (\d+)/i))) P.crit.push({code: +m[1], i});
    // A preset wider than the region band, or a frequency slot past its end, is replaced and recorded as critical error 7
    // (INVALID_RADIO_SETTING). v2.7.18-v2.7.26 src/mesh/RadioInterface.cpp:810-817: "%s region too narrow for 500kHz preset (%s).
    // Falling back to LongFast.", "%s region span %.0fkHz < requested %.0fkHz. Falling back to LongFast."; v2.5-v2.7.17
    // "Regional frequency range is smaller than bandwidth. Fall back to default preset" (it sets LONG_FAST); develop
    // checkOrClampConfigLora(): "Preset %s invalid for %s, using %s", "%s span %.0fkHz < requested %.0fkHz",
    // "Channel number %u invalid for %s, max is %u".
    if ((m = s.match(/(\S+) region too narrow for 500kHz preset \(([^)]+)\)\. Falling back to (\w+)/))) P.misfit.push({i, kind: 'bw', region: m[1], preset: m[2], to: m[3]});
    else if ((m = s.match(/(\S+) (?:region )?span (\d+)kHz < requested (\d+)kHz(?:\. Falling back to (\w+))?/))) P.misfit.push({i, kind: 'bw', region: m[1], span: m[2], want: m[3], to: m[4]});
    else if (/Regional frequency range is smaller than bandwidth\. Fall back to default preset/.test(s)) P.misfit.push({i, kind: 'bw', to: 'LongFast'});
    else if ((m = s.match(/Preset (\S+) invalid for ([^\s,]+)(?:, using (\w+))?/))) P.misfit.push({i, kind: 'preset', preset: m[1], region: m[2], to: m[3]});
    else if ((m = s.match(/Channel number (\d+) invalid for ([^\s,]+)(?:, max is (\d+))?/))) P.misfit.push({i, kind: 'slot', n: m[1], region: m[2], max: m[3]});
    if (/Region unset/.test(s)) P.unset.push(i);
    if (/does not support 2\.4GHz/.test(s)) P.no24.push(i);
    if (/Guru Meditation|^Backtrace:|abort\(\) was called|panic'ed/.test(s)) P.crash.push(i);
    if (/\b(?:SX126x|SX128x|RF95|LR11x0) unrecoverable\b|radio down until reboot/.test(s)) { P.down.push(...(rec || []), i); rec = null; }
    if (/XOSC_START_ERR/.test(s)) P.xosc.push(i);
    if (/retrying without TCXO/.test(s)) P.tcxoRetry.push(i);
  });
  // Each start of the node probes the radio again: group the probes by start. The diagnosis reads the last start that has
  // probes (P.cur); the earlier ones only say whether the radio came and went.
  const byStart = new Map();
  P.at.forEach(a => { if (!byStart.has(a.st)) byStart.set(a.st, []); byStart.get(a.st).push(a); });
  P.groups = [...byStart.values()];
  P.cur = P.groups[P.groups.length - 1] || [];
  const okA = P.cur.find(a => a.done);
  if (okA) { P.fx.radio = okA.name + (okA.osc ? ' · ' + okA.osc : ''); if (okA.freq) P.fx.freq = okA.freq; if (okA.pwr != null) P.fx.power = okA.pwr; }
  P.fx.reset = (P.boots[P.boots.length - 1] || {}).why;
  return P;
}

function diagnose(P) {
  const F = [], at = P.cur, ok = at.find(a => a.done);
  const name = a => a.name || a.fam || '?';
  const hadNF = idx => at.slice(0, idx).some(a => a.code === -2);
  // 2.7.x logs the oscillator of each probe: an earlier probe with the TCXO and this one without it is issue #12657 itself.
  const tcxoNote = (a, idx) => {
    const p = a.dio3 && a.osc === 'XTAL' && at.slice(0, idx).find(x => x.dio3 && x.osc === 'TCXO');
    return p ? L(` Your log shows it: the ${name(p)} probe set the TCXO voltage, the ${a.name} probe did not.`, ` Ваш лог это подтверждает: проба ${name(p)} подала напряжение TCXO, а проба ${a.name} — нет.`, ` Ваш журнал це підтверджує: спроба ${name(p)} подала напругу TCXO, а спроба ${a.name} — ні.`) : L('', '', '');
  };
  const covered = new Set();
  const regionAdvice = L('Pick the region that is legal where you are and matches your module’s band: 433 MHz modules need a 433 region (EU_433, UA_433…), 868/915 MHz modules an 868 or 915 one.', 'Выберите регион, который разрешён у вас и подходит под диапазон модуля: модулям на 433 МГц нужен регион 433 (EU_433, UA_433…), модулям на 868/915 МГц — 868 или 915.', 'Оберіть регіон, який дозволений у вас і відповідає діапазону модуля: модулям на 433 МГц потрібен регіон 433 (EU_433, UA_433…), модулям на 868/915 МГц — 868 або 915.');

  at.forEach((a, idx) => {
    if (a.code !== -707 || covered.has(-707)) return;
    // A TCXO_OPTIONAL build tries the chip with the TCXO, then with the crystal (v2.7.26 src/mesh/RadioInterface.cpp:350-392):
    // when a later probe of the same chip starts, this -707 was only the first guess.
    const later = a.name && at.slice(idx + 1).find(x => x.done && x.name === a.name);
    if (later) {
      covered.add(-707);
      const on1 = a.osc ? L(' on ' + a.osc, ' в режиме ' + a.osc, ' у режимі ' + a.osc) : L('', '', '');
      const osc2 = later.osc || {TCXO: 'XTAL', XTAL: 'TCXO'}[a.osc] || '';
      const on2 = osc2 ? L(' on ' + osc2, ' в режиме ' + osc2, ' у режимі ' + osc2) : L('', '', '');
      const kind = osc2 === 'TCXO' ? L('a TCXO', 'TCXO', 'TCXO') : osc2 === 'XTAL' ? L('a crystal (XTAL)', 'кварц (XTAL)', 'кварц (XTAL)') : L('the other kind of oscillator', 'другой тип генератора', 'інший тип генератора');
      F.push({sev: 'ok', big: num(-707),
        title: L('The firmware found the right oscillator on its second try', 'Прошивка подобрала генератор со второй попытки', 'Прошивка підібрала генератор з другої спроби'),
        means: L(`The ${a.name} probe failed with −707${on1.en}, then the same chip started${on2.en}. A TCXO_OPTIONAL build tries both oscillator settings, so this is expected: the module simply has ${kind.en}.`,
                 `Проба ${a.name} завершилась ошибкой −707${on1.ru}, затем тот же чип запустился${on2.ru}. Сборка с TCXO_OPTIONAL пробует оба варианта генератора, так что это ожидаемо: на модуле просто стоит ${kind.ru}.`,
                 `Спроба ${a.name} не вдалася з −707${on1.uk}, потім той самий чип запустився${on2.uk}. Збірка з TCXO_OPTIONAL пробує обидва варіанти генератора, тож це очікувано: на модулі просто стоїть ${kind.uk}.`),
        ev: [...a.lines, ...later.lines]});
      return;
    }
    // 2.5.10 and older still applied the TCXO on the SX1268 and LLCC68 paths (the regression came in 2.5.21).
    if (a.name === 'SX1268' && a.osc !== 'TCXO' && !a.old && hadNF(idx)) {
      covered.add(-707); covered.add(-2);
      const n = tcxoNote(a, idx);
      F.push({sev: 'fault', big: num(-707),
        title: L('The SX1268 was started without its TCXO', 'SX1268 запущен без своего TCXO', 'SX1268 запущено без свого TCXO'),
        means: L('Your chip identifies itself as SX1268, so the SX1262 probe returns −2 and the firmware falls back to its SX1268 path. Since firmware 2.5.21 that path does not apply the DIO3 TCXO voltage. The chip then waits for a crystal it does not have and returns −707. EBYTE E22-400M30S modules are known to hit this; chips that still identify as SX1261 hide it.' + n.en,
                 'Чип называет себя SX1268, поэтому проба SX1262 даёт −2, и прошивка переходит к ветке SX1268. Начиная с версии 2.5.21 эта ветка не подаёт напряжение TCXO через DIO3. Чип ждёт кварц, которого на модуле нет, и возвращает −707. Известно, что так ломаются модули EBYTE E22-400M30S; чипы, которые всё ещё представляются как SX1261, проблему скрывают.' + n.ru,
                 'Чип називає себе SX1268, тому спроба SX1262 дає −2, і прошивка переходить до гілки SX1268. Починаючи з версії 2.5.21 ця гілка не подає напругу TCXO через DIO3. Чип чекає на кварц, якого на модулі немає, і повертає −707. Відомо, що на цю помилку натрапляють модулі EBYTE E22-400M30S; чипи, які досі називають себе SX1261, проблему приховують.' + n.uk),
        todo: [L('Build the firmware yourself with the TCXO_OPTIONAL flag: PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e <your env> -t upload. The firmware then starts the SX1268 with its TCXO (src/mesh/RadioInterface.cpp). The wiring page gives the full command for each build.',
                 'Соберите прошивку сами с флагом TCXO_OPTIONAL: PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e <ваша сборка> -t upload. Тогда прошивка запускает SX1268 с его TCXO (src/mesh/RadioInterface.cpp). Полная команда для каждой сборки есть на странице распайки.',
                 'Зберіть прошивку самі з прапорцем TCXO_OPTIONAL: PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL" pio run -e <ваша збірка> -t upload. Тоді прошивка запускає SX1268 з його TCXO (src/mesh/RadioInterface.cpp). Повна команда для кожної збірки є на сторінці розпаювання.'),
               L('A fix in the firmware itself is proposed in PR #12718 but not merged yet; until it is, web-flasher builds keep this bug.', 'Исправление в самой прошивке предложено в PR #12718, но ещё не принято; пока его нет, сборки из веб-флешера сохраняют эту ошибку.', 'Виправлення в самій прошивці запропоновано в PR #12718, але ще не прийнято; доки його немає, збірки з вебфлешера мають цю помилку.'),
               L('Nothing in the app changes this: the TCXO voltage is set at build time.', 'Из приложения это не исправить: напряжение TCXO задаётся при сборке.', 'У застосунку цього не виправити: напруга TCXO задається під час збирання.')],
        ev: at.slice(0, idx + 1).flatMap(x => x.lines),
        links: [[ISSUE, L('Issue #12657', 'Issue #12657', 'Issue #12657')], [PR, L('Proposed fix: PR #12718', 'Предложенное исправление: PR #12718', 'Запропоноване виправлення: PR #12718')]]});
    } else if (a.name === 'LLCC68' && a.osc !== 'TCXO' && !a.old && hadNF(idx)) {
      covered.add(-707); covered.add(-2);
      const n = tcxoNote(a, idx);
      F.push({sev: 'fault', big: num(-707),
        title: L('The LLCC68 was probably started without its TCXO', 'LLCC68, вероятно, запущен без TCXO', 'LLCC68, імовірно, запущено без TCXO'),
        means: L('Same pattern as the known SX1268 problem: the firmware’s LLCC68 path never applies the TCXO voltage either. This case has not been confirmed on hardware yet.' + n.en, 'Та же картина, что и в известной проблеме SX1268: ветка LLCC68 в прошивке тоже не подаёт напряжение TCXO. На железе этот случай пока не подтверждён.' + n.ru, 'Та сама картина, що й у відомій проблемі SX1268: гілка LLCC68 у прошивці теж не подає напругу TCXO. На залізі цей випадок поки не підтверджено.' + n.uk),
        todo: [L('Post this log on issue #12657: it shows the fix should cover the LLCC68 path too.', 'Выложите этот лог в issue #12657: он покажет, что исправление нужно и для ветки LLCC68.', 'Викладіть цей журнал в issue #12657: він покаже, що виправлення потрібне й для гілки LLCC68.'),
               L('Check that your module really has a TCXO and which voltage it needs (usually 1.8 V).', 'Проверьте, что на модуле действительно TCXO и какое напряжение ему нужно (обычно 1,8 В).', 'Перевірте, чи на модулі справді TCXO і яка напруга йому потрібна (зазвичай 1,8 В).')],
        ev: at.slice(0, idx + 1).flatMap(x => x.lines), links: [[ISSUE, L('Issue #12657', 'Issue #12657', 'Issue #12657')]]});
    } else {
      covered.add(-707);
      F.push({sev: 'fault', big: num(-707),
        title: L('The oscillator setting does not match the module', 'Настройка генератора не совпадает с модулем', 'Налаштування генератора не відповідає модулю'),
        means: L('−707 (SPI_CMD_FAILED) at start-up means the radio’s oscillator did not start. Since firmware 2.7.18, RadioLib 7.5 retries on the crystal by itself when a TCXO does not start, so this almost always means the module has a TCXO that got no voltage or the wrong one. Older firmware also fails like this when it sets up a TCXO on a crystal module.' + (a.osc ? ' This attempt used ' + a.osc + '.' : ''), '−707 (SPI_CMD_FAILED) при запуске значит, что не запустился генератор радио. Начиная с прошивки 2.7.18 RadioLib 7.5 сама повторяет запуск на кварце, если TCXO не стартовал, поэтому почти всегда это модуль с TCXO, на который не подано напряжение или подано не то. Старые прошивки так же сбоят, если включают TCXO на модуле с кварцем.' + (a.osc ? ' Эта попытка шла в режиме ' + a.osc + '.' : ''), '−707 (SPI_CMD_FAILED) під час запуску означає, що не запустився генератор радіо. Починаючи з прошивки 2.7.18 RadioLib 7.5 сама повторює запуск на кварці, якщо TCXO не стартував, тому майже завжди це модуль із TCXO, на який не подано напругу або подано не ту. Старіші прошивки так само збоять, якщо вмикають TCXO на модулі з кварцом.' + (a.osc ? ' Ця спроба йшла в режимі ' + a.osc + '.' : '')),
        todo: a.fam === 'STM32WLx' || a.name === 'STM32WL' ? [
          // v2.7.26 src/mesh/STM32WLE5JCInterface.cpp: "#if (!defined(_VARIANT_RAK3172_)) setTCXOVoltage(1.7);", no TCXO_OPTIONAL path.
          L('The STM32WL builds set the TCXO voltage in src/mesh/STM32WLE5JCInterface.cpp itself: 1.7 V on every board except the RAK3172, which gets none. The TCXO settings of variant.h do not apply here.', 'Сборки для STM32WL задают напряжение TCXO прямо в src/mesh/STM32WLE5JCInterface.cpp: 1,7 В на всех платах, кроме RAK3172, где его нет. Настройки TCXO из variant.h здесь не действуют.', 'Збірки для STM32WL задають напругу TCXO безпосередньо в src/mesh/STM32WLE5JCInterface.cpp: 1,7 В на всіх платах, крім RAK3172, де її немає. Налаштування TCXO з variant.h тут не діють.'),
          L('Check that your module’s oscillator matches the build you flashed: the RAK3172 build expects a crystal, the other STM32WL builds a TCXO.', 'Проверьте, что генератор вашего модуля соответствует прошитой сборке: сборка для RAK3172 рассчитана на кварц, остальные сборки для STM32WL — на TCXO.', 'Перевірте, що генератор вашого модуля відповідає прошитій збірці: збірку для RAK3172 розраховано на кварц, решту збірок для STM32WL — на TCXO.')]
        : P.native ? [
          // meshtasticd: Lora: DIO3_TCXO_VOLTAGE in config.yaml (v2.7.26 src/platform/portduino/PortduinoGlue.cpp:817); no TCXO_OPTIONAL.
          L('meshtasticd reads the TCXO voltage from its config file, /etc/meshtasticd/config.yaml or a file in config.d: under Lora:, set DIO3_TCXO_VOLTAGE (true means 1.8 V) for a module with a TCXO, such as EBYTE E22, and leave it out for a crystal module.', 'meshtasticd берёт напряжение TCXO из своего файла настроек, /etc/meshtasticd/config.yaml или файла в config.d: в разделе Lora: задайте DIO3_TCXO_VOLTAGE (true — это 1,8 В) для модуля с TCXO, например EBYTE E22, и не задавайте его для модуля с кварцем.', 'meshtasticd бере напругу TCXO зі свого файлу налаштувань, /etc/meshtasticd/config.yaml або файлу в config.d: у розділі Lora: задайте DIO3_TCXO_VOLTAGE (true — це 1,8 В) для модуля з TCXO, наприклад EBYTE E22, і не задавайте його для модуля з кварцом.'),
          L('Check that Module: and the pins in the same Lora: section match your radio board.', 'Проверьте, что Module: и выводы в том же разделе Lora: соответствуют вашей радиоплате.', 'Перевірте, що Module: і виводи в тому самому розділі Lora: відповідають вашій радіоплаті.')]
        : [L('Check SX126X_DIO3_TCXO_VOLTAGE in your board’s variant.h: a module with a TCXO powered from DIO3, EBYTE E22 included, needs it, mostly at 1.8 V.', 'Проверьте SX126X_DIO3_TCXO_VOLTAGE в variant.h вашей платы: для модуля с TCXO от DIO3, в том числе EBYTE E22, его нужно задать, обычно 1,8 В.', 'Перевірте SX126X_DIO3_TCXO_VOLTAGE у variant.h вашої плати: для модуля з TCXO від DIO3, зокрема EBYTE E22, його треба задати, зазвичай 1,8 В.'),
               L('Not sure which your module has? Build with -D TCXO_OPTIONAL so the firmware tries both.', 'Не знаете, что стоит на модуле? Соберите с -D TCXO_OPTIONAL, и прошивка попробует оба варианта.', 'Не знаєте, що стоїть на модулі? Зберіть із -D TCXO_OPTIONAL, і прошивка спробує обидва варіанти.'),
               L('Make sure you flashed the build env made for your board.', 'Убедитесь, что прошита сборка (env) именно для вашей платы.', 'Переконайтеся, що прошито збірку (env) саме для вашої плати.')],
        ev: [...a.lines, ...P.xosc]});
    }
  });

  const tried = at.filter(a => a.code != null);
  if (!ok && tried.length && tried.every(a => a.code === -2)) {
    covered.add(-2);
    F.push({sev: 'fault', big: num(-2),
      title: L('Nothing on the SPI bus answered as a radio', 'По шине SPI радио не ответило', 'На шині SPI радіо не відповіло'),
      means: L('Every probe returned −2 (CHIP_NOT_FOUND): the firmware read the chip’s version string and got nothing it recognises, usually because nothing answered at all.', 'Все пробы вернули −2 (CHIP_NOT_FOUND): прошивка прочитала строку версии чипа и не узнала её — обычно потому, что не ответил никто.', 'Усі спроби повернули −2 (CHIP_NOT_FOUND): прошивка прочитала рядок версії чипа й не впізнала його — зазвичай тому, що не відповів ніхто.'),
      todo: [P.native
        ? L('meshtasticd takes the radio module and its pins from the Lora: section of its config file (/etc/meshtasticd/config.yaml or a file in config.d): check Module:, CS, IRQ, Busy and Reset against your radio board.', 'meshtasticd берёт радиомодуль и его выводы из раздела Lora: своего файла настроек (/etc/meshtasticd/config.yaml или файла в config.d): сверьте Module:, CS, IRQ, Busy и Reset со своей радиоплатой.', 'meshtasticd бере радіомодуль і його виводи з розділу Lora: свого файлу налаштувань (/etc/meshtasticd/config.yaml або файлу в config.d): звірте Module:, CS, IRQ, Busy і Reset зі своєю радіоплатою.')
        : L('Check that the build env matches your board: the pin map comes from it.', 'Проверьте, что сборка (env) соответствует плате: распиновка берётся из неё.', 'Перевірте, що збірка (env) відповідає платі: розпіновка береться з неї.'),
             L('Compare the pins the firmware used' + (P.fx.spi ? ' (' + P.fx.spi + ')' : '') + ' with your wiring, plus RESET and BUSY.', 'Сравните выводы, которые использовала прошивка' + (P.fx.spi ? ' (' + P.fx.spi + ')' : '') + ', со своей проводкой, а также RESET и BUSY.', 'Порівняйте виводи, які використала прошивка' + (P.fx.spi ? ' (' + P.fx.spi + ')' : '') + ', зі своїм підключенням, а також RESET і BUSY.'),
             L('Swapped MISO and MOSI is a common DIY mistake.', 'Перепутанные MISO и MOSI — частая ошибка в самоделках.', 'Переплутані MISO і MOSI — часта помилка в саморобках.'),
             L('Check that the module gets 3.3 V and shares ground with the board; shorten long jumper wires.', 'Проверьте, что на модуль приходит 3,3 В и земля общая с платой; укоротите длинные провода.', 'Перевірте, що на модуль надходить 3,3 В і земля спільна з платою; вкоротіть довгі дроти.')],
      ev: [...(P.fx.spiLine != null ? [P.fx.spiLine] : []), ...tried.flatMap(a => a.lines)]});
  }

  const tips = {
    '-705': [L('The radio held BUSY too long', 'Радио слишком долго держало BUSY', 'Радіо надто довго тримало BUSY'), [L('Check the BUSY pin in your variant against the wiring.', 'Сверьте вывод BUSY в variant.h с проводкой.', 'Звірте вивід BUSY у variant.h із підключенням.'), L('Check the RESET pin: a chip held in reset never answers.', 'Проверьте вывод RESET: чип, удерживаемый в сбросе, не отвечает.', 'Перевірте вивід RESET: чип, який утримується в стані скидання, не відповідає.'), L('An oscillator that does not start gives this too: check the TCXO setting as for −707.', 'То же бывает, если не запускается генератор: проверьте настройку TCXO, как для −707.', 'Те саме буває, якщо не запускається генератор: перевірте налаштування TCXO, як для −707.')]],
    '-706': [L('The radio did not understand the SPI commands', 'Радио не поняло команды по SPI', 'Радіо не зрозуміло команд через SPI'), [L('Check SCK, MISO and MOSI; keep wires short.', 'Проверьте SCK, MISO и MOSI; провода должны быть короткими.', 'Перевірте SCK, MISO і MOSI; дроти мають бути короткими.'), L('Make sure no other device on the same bus drives MISO.', 'Убедитесь, что никакое другое устройство на шине не тянет MISO.', 'Переконайтеся, що жоден інший пристрій на шині не тягне MISO.'), L('Check that the grounds are joined.', 'Проверьте, что земли соединены.', 'Перевірте, що землі з’єднано.')]],
    '-703': [L('The TCXO voltage in the build is not valid', 'Напряжение TCXO в сборке недопустимо', 'Напруга TCXO у збірці неприпустима'), [P.native
      ? L('Set DIO3_TCXO_VOLTAGE under Lora: in the meshtasticd config file to one of the values the chip supports: 1.6, 1.7, 1.8, 2.2, 2.4, 2.7, 3.0 or 3.3 V (usually 1.8 V).', 'Задайте для DIO3_TCXO_VOLTAGE в разделе Lora: файла настроек meshtasticd одно из значений, которые поддерживает чип: 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 или 3,3 В (обычно 1,8 В).', 'Задайте DIO3_TCXO_VOLTAGE у розділі Lora: файлу налаштувань meshtasticd одним зі значень, які підтримує чип: 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 або 3,3 В (зазвичай 1,8 В).')
      : L('Set SX126X_DIO3_TCXO_VOLTAGE to one of the values the chip supports: 1.6, 1.7, 1.8, 2.2, 2.4, 2.7, 3.0 or 3.3 V (usually 1.8 V).', 'Задайте для SX126X_DIO3_TCXO_VOLTAGE одно из значений, которые поддерживает чип: 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 или 3,3 В (обычно 1,8 В).', 'Задайте SX126X_DIO3_TCXO_VOLTAGE одним зі значень, які підтримує чип: 1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 або 3,3 В (зазвичай 1,8 В).')]],
    '-12': [L('The frequency is outside this chip’s range', 'Частота вне диапазона этого чипа', 'Частота поза діапазоном цього чипа'), [regionAdvice, L('Check any frequency override in the LoRa settings.', 'Проверьте ручную подстройку частоты в настройках LoRa.', 'Перевірте ручне підлаштування частоти в налаштуваннях LoRa.')]]
  };
  const seen = new Set();
  at.forEach(a => {
    if (a.code == null || a.code === 0 || covered.has(a.code) || seen.has(a.code)) return;
    if (a.code === -2) return;
    seen.add(a.code);
    const r = RL[String(a.code)], tip = tips[String(a.code)];
    F.push({sev: 'fault', big: num(a.code),
      title: tip ? tip[0] : L(`Radio start-up returned ${a.code} (${r ? r[0] : 'unknown code'})`, `Запуск радио вернул ${a.code} (${r ? r[0] : 'неизвестный код'})`, `Запуск радіо повернув ${a.code} (${r ? r[0] : 'невідомий код'})`),
      means: r ? L(`${r[0]}: ${r[1].en}` + (a.code === -12 && P.fx.freq ? ` The firmware asked for ${P.fx.freq} MHz.` : ''), `${r[0]}: ${r[1].ru}` + (a.code === -12 && P.fx.freq ? ` Прошивка запросила ${fnum(P.fx.freq)} МГц.` : ''), `${r[0]}: ${r[1].uk}` + (a.code === -12 && P.fx.freq ? ` Прошивка намагалася задати частоту ${fnum(P.fx.freq)} МГц.` : '')) : L('This code is not in the reference below.', 'Этого кода нет в справочнике ниже.', 'Цього коду немає в довіднику нижче.'),
      todo: tip ? tip[1] : [L('Search the code in the RadioLib documentation or post the log with your board details.', 'Поищите код в документации RadioLib или выложите лог с описанием платы.', 'Пошукайте код у документації RadioLib або викладіть журнал з описом плати.')],
      ev: a.lines});
  });

  // The chip answered begin() but a set-up step after it failed and logged nothing (or only at a level the capture left out).
  const half = at.find(a => a.code === 0 && a.done === false);
  if (half) F.push({sev: 'fault', big: num(0),
    title: L('The radio answered, then its set-up failed', 'Радио ответило, но его настройка не прошла', 'Радіо відповіло, але його налаштування не вдалося'),
    means: L(`The ${name(half)} probe returned 0, so the chip answered over SPI, but a set-up step after that (current limit, DIO2 RF switch or CRC) failed and the firmware gave up on it. The log does not show which step.`,
             `Проба ${name(half)} вернула 0: чип ответил по SPI, но один из следующих шагов настройки (ограничение тока, DIO2 как RF-переключатель или CRC) не прошёл, и прошивка отказалась от этого чипа. Какой именно шаг, по логу не видно.`,
             `Спроба ${name(half)} повернула 0: чип відповів через SPI, але наступний крок налаштування (обмеження струму, DIO2 як RF-перемикач або CRC) не вдався, і прошивка від нього відмовилася. Який саме крок, із журналу не видно.`),
    todo: [L('Check the BUSY and DIO1 pins against the wiring: every set-up command waits on BUSY.', 'Сверьте выводы BUSY и DIO1 с проводкой: каждая команда настройки ждёт сигнала BUSY.', 'Звірте виводи BUSY і DIO1 з підключенням: кожна команда налаштування чекає на сигнал BUSY.'),
           L('Check that the module gets a steady 3.3 V and shares ground with the board.', 'Проверьте, что на модуль стабильно приходит 3,3 В и земля общая с платой.', 'Перевірте, що на модуль стабільно надходить 3,3 В і земля спільна з платою.'),
           L('Make sure you flashed the build env made for your board.', 'Убедитесь, что прошита сборка (env) именно для вашей платы.', 'Переконайтеся, що прошито збірку (env) саме для вашої плати.')],
    ev: half.lines});

  if (ok && at.some(a => a.code === -2) && !covered.has(-2)) {
    F.push({sev: 'ok', big: num(-2),
      title: L('The earlier −2 is normal here', 'Ранний −2 здесь в порядке вещей', 'Ранній −2 тут — звична річ'),
      means: L(`The firmware tries radio types in a fixed order. Your ${ok.name} answered to its own probe, so the earlier probes failing with −2 is expected.`, `Прошивка перебирает типы радио в фиксированном порядке. Ваш ${ok.name} ответил на свою пробу, поэтому −2 на более ранних пробах — ожидаемо.`, `Прошивка перебирає типи радіо у фіксованому порядку. Ваш ${ok.name} відповів на свою спробу, тому −2 на попередніх спробах — очікувано.`),
      ev: at.filter(a => a.code === -2).flatMap(a => a.lines)});
  }

  // The same firmware finds the radio on one start and not on another: not a build setting, but the wiring or the supply.
  const fwOf = g => (P.starts[g[0].st] || {}).fw;
  const okG = P.groups.filter(g => g.some(a => a.done)), badG = P.groups.filter(g => !g.some(a => a.done) && g.some(a => a.done === false || a.code));
  if (okG.length && badG.length && okG.some(g => badG.some(h => !fwOf(g) || !fwOf(h) || fwOf(g) === fwOf(h)))) {
    const a = okG.length, b = a + badG.length;
    F.push({sev: 'check', big: a + '/' + b,
      title: L('The radio worked on some starts and failed on others', 'Радио заработало не при каждом запуске узла', 'Радіо запрацювало не під час кожного запуску вузла'),
      means: L(`The radio started on ${a} of ${b} starts in this capture. Unless the firmware was changed in between, the build and its pin map were the same each time, so a loose wire or jumper, a bad solder joint or a weak supply is the likely cause.`,
               `Радио запустилось при ${a} из ${b} ${plural(b, 'запуска', 'запусков', 'запусков')} в этом логе. Если прошивку между ними не меняли, сборка и её распиновка были одни и те же, поэтому вероятная причина — плохой контакт провода или перемычки, непропай или слабое питание.`,
               `Радіо запустилося під час ${a} з ${b} ${plural(b, 'запуску', 'запусків', 'запусків')} у цьому журналі. Якщо прошивку між ними не змінювали, збірка та її розпіновка були ті самі, тож імовірна причина — поганий контакт дроту чи перемички, погана пайка або слабке живлення.`),
      todo: [L('Reseat or solder the radio wires (SCK, MISO, MOSI, NSS, RESET, BUSY, DIO1) and check that the grounds are joined.', 'Переподключите или пропаяйте провода радио (SCK, MISO, MOSI, NSS, RESET, BUSY, DIO1) и проверьте, что земли соединены.', 'Перепід’єднайте або пропаяйте дроти радіо (SCK, MISO, MOSI, NSS, RESET, BUSY, DIO1) і перевірте, що землі з’єднано.'),
             L('Measure the 3.3 V at the radio module while the board starts, and power the board from a solid source, not a long thin USB cable.', 'Измерьте 3,3 В на радиомодуле во время запуска платы и питайте плату от надёжного источника, а не через длинный тонкий USB-кабель.', 'Виміряйте 3,3 В на радіомодулі під час запуску плати й живіть плату від надійного джерела, а не через довгий тонкий USB-кабель.')],
      ev: [...badG, ...okG].flat().flatMap(x => x.lines)});
  }

  if (P.down.length) F.push({sev: 'fault', big: '↓',
    title: L('The radio went down after start-up', 'Радио отказало после запуска', 'Радіо відмовило після запуску'),
    means: L('The radio stopped accepting settings and a re-initialisation failed. It stays down until reboot.', 'Радио перестало принимать настройки, а повторная инициализация не удалась. До перезагрузки оно не работает.', 'Радіо перестало приймати налаштування, а повторна ініціалізація не вдалася. До перезавантаження воно не працюватиме.'),
    todo: [L('Check the radio supply under transmit load and the wiring.', 'Проверьте питание радио под нагрузкой передачи и проводку.', 'Перевірте живлення радіо під навантаженням передачі та підключення.'), L('If it repeats, report it with this log.', 'Если повторяется, сообщите об этом с логом.', 'Якщо повторюється, повідомте про це й додайте журнал.')], ev: P.down});

  // The chip was reset behind the firmware's back. On a healthy board neither line appears at all.
  const nLoss = P.toa.length + P.lost.length;
  if (nLoss || P.deaf.length) {
    const once = nLoss === 1 && !P.deaf.length;
    const times = L(nLoss === 1 ? 'once' : nLoss + ' times', nLoss + ' ' + plural(nLoss, 'раз', 'раза', 'раз'), nLoss + ' ' + plural(nLoss, 'раз', 'рази', 'разів'));
    const dead = P.deaf.length ? L(' Starting it again could not bring it back.', ' Повторный запуск радио не помог.', ' Повторний запуск радіо не допоміг.') : L('', '', '');
    F.push({sev: once ? 'check' : 'fault', big: 'RST',
      title: once ? L('The radio chip was reset once', 'Радиочип один раз сбросился', 'Радіочип один раз скинувся') : L('The radio chip keeps resetting', 'Радиочип раз за разом сбрасывается', 'Радіочип раз у раз скидається'),
      means: L(`After a good start the chip lost its LoRa settings: the firmware noticed it ${times.en}. The usual reason is the supply of the radio module: with too little or no power of its own, the chip can still answer at start-up through the signal wires, then it resets as soon as it has to work.${dead.en}`,
               `После нормального запуска чип потерял настройки LoRa: прошивка заметила это ${times.ru}. Обычная причина — питание радиомодуля: без своего питания или при слабом питании чип ещё отвечает при запуске, получая ток через сигнальные провода, но сбрасывается, как только ему нужно работать.${dead.ru}`,
               `Після нормального запуску чип втратив налаштування LoRa: прошивка помітила це ${times.uk}. Звична причина — живлення радіомодуля: без власного живлення або зі слабким живленням чип ще відповідає під час запуску, бо отримує струм через сигнальні проводи, але скидається, щойно має працювати.${dead.uk}`),
      todo: [L('Measure the voltage between VCC and GND at the module itself, first at rest and then while the node transmits. It must stay within the module’s range.', 'Измерьте напряжение между VCC и GND на самом модуле: сначала в покое, потом во время передачи. Оно должно оставаться в пределах, допустимых для модуля.', 'Виміряйте напругу між VCC і GND на самому модулі: спершу у спокої, потім під час передавання. Вона має лишатися в межах, припустимих для модуля.'),
             L('On a YD-ESP32-S3 (VCC-GND) board the 5Vin pin gets USB power only after you bridge the IN-OUT pads with solder. Without the bridge a module on that pin has no supply.', 'На плате YD-ESP32-S3 (VCC-GND) вывод 5Vin получает питание от USB, только если замкнуть припоем площадки IN-OUT. Без этой перемычки модуль на этом выводе остаётся без питания.', 'На платі YD-ESP32-S3 (VCC-GND) вивід 5Vin отримує живлення від USB, лише якщо замкнути припоєм майданчики IN-OUT. Без цієї перемички модуль на цьому виводі лишається без живлення.'),
             L('Add a low-ESR capacitor (100–470 µF) close to the module’s supply pins and use short, thick supply wires.', 'Поставьте конденсатор с низким ESR (100–470 мкФ) у выводов питания модуля и возьмите короткие толстые провода питания.', 'Поставте конденсатор із низьким ESR (100–470 мкФ) біля виводів живлення модуля й візьміть короткі товсті проводи живлення.'),
             L('If the supply is steady, check the RESET wire: a loose one resets the chip too.', 'Если питание стабильно, проверьте провод RESET: при плохом контакте чип тоже сбрасывается.', 'Якщо живлення стабільне, перевірте провід RESET: через поганий контакт чип теж скидається.')],
      ev: [...P.toa.slice(0, 2), ...P.lost.slice(0, 2), ...P.deaf.slice(-2)],
      links: [[WIRING, L('Wiring for your board', 'Распайка для вашей платы', 'Розпаювання для вашої плати')]]});
  }

  // The longest packet (255 bytes) is on the air for 14 s with LongSlow (SF12, 125 kHz, 4/8) and 29 s with VeryLongSlow (62.5 kHz).
  // Their preambles take 524 and 1049 ms, so custom settings scale from there. A wait ends on "Started Tx" or "Completed
  // sending", which are debug lines: without them (meshtasticd logs at level info) two busyTx lines may belong to different packets.
  const longest = Math.max(P.fx.preset === 'VeryLongSlow' ? 40 : 20, (P.fx.preamble || 0) / 26.2);
  const held = P.debug && P.busy.filter(b => b.to != null && b.to - b.from >= longest).sort((a, b) => (b.to - b.from) - (a.to - a.from))[0];
  if (P.hw.length || held) {
    // 2.8.0 and newer also ask the chip once a second whether it has finished (checkTxDoneIrqFlag), so there a dead DIO1 wire
    // alone does not hold a transmission up; 2.7.x relies on the interrupt.
    const polls = /^2\.(?:[89]|\d\d)\.|^[3-9]\./.test(P.fx.fw || '');
    const span = held ? L(` Here a packet waited at least ${held.to - held.from} s.`, ` Здесь пакет ждал не меньше ${held.to - held.from} с.`, ` Тут пакет чекав щонайменше ${held.to - held.from} с.`) : L('', '', '');
    F.push({sev: 'fault', big: 'TX',
      title: L('A transmission never finished', 'Передача так и не завершилась', 'Передавання так і не завершилося'),
      means: L(`The firmware told the radio to send a packet, and the radio never reported that it was done. Everything after it waits (“busyTx”).${span.en} After 60 s the firmware gives up and restarts the node, so it comes back and hangs again.`,
               `Прошивка дала радио команду отправить пакет, а оно так и не сообщило, что закончило. Все следующие пакеты ждут («busyTx»).${span.ru} Через 60 с прошивка сдаётся и перезапускает узел, поэтому он включается и зависает снова.`,
               `Прошивка дала радіо команду надіслати пакет, а воно так і не повідомило, що закінчило. Усі наступні пакети чекають («busyTx»).${span.uk} За 60 с прошивка здається й перезапускає вузол, тому він вмикається й зависає знову.`),
      todo: [L('Check the module’s supply first: sending takes the most current, and a module that loses power then never finishes. Measure VCC at the module while the node transmits.', 'Сначала проверьте питание модуля: при передаче ток самый большой, и если питание в этот момент пропадает, передача не закончится. Измерьте VCC на модуле во время передачи.', 'Спершу перевірте живлення модуля: під час передавання струм найбільший, і якщо живлення тоді зникає, передавання не завершиться. Виміряйте VCC на модулі під час передавання.'),
             polls ? L('Check the BUSY and RESET wires: a broken BUSY wire stops the radio in the same way.', 'Проверьте провода BUSY и RESET: обрыв BUSY останавливает радио точно так же.', 'Перевірте проводи BUSY і RESET: обрив BUSY зупиняє радіо так само.')
                   : L('Check the DIO1 wire: it carries the “sent” signal, and firmware 2.7 has no other way to learn it. Then check BUSY and RESET.', 'Проверьте провод DIO1: по нему приходит сигнал «отправлено», и у прошивки 2.7 нет другого способа о нём узнать. Затем проверьте BUSY и RESET.', 'Перевірте провід DIO1: ним надходить сигнал «надіслано», і прошивка 2.7 не має іншого способу про нього дізнатися. Потім перевірте BUSY і RESET.'),
             L('To tell the two apart, lower the Tx power in the app: if the packets then go out, it is the supply.', 'Чтобы различить причины, снизьте мощность передачи в приложении: если пакеты начнут уходить, дело в питании.', 'Щоб розрізнити причини, зменште потужність передавання в застосунку: якщо пакети почнуть відправлятися, річ у живленні.')],
      ev: [...(held ? [held.lines[0], held.lines[held.lines.length - 1]] : []), ...P.hw.slice(0, 2)],
      links: [[WIRING, L('Wiring for your board', 'Распайка для вашей платы', 'Розпаювання для вашої плати')]]});
  }

  if (P.txFail.length) {
    const x = P.txFail[P.txFail.length - 1], r = RL[String(x.code)];
    F.push({sev: 'fault', big: num(x.code),
      title: L('The radio refused to start a transmission', 'Радио отказалось начать передачу', 'Радіо відмовилося почати передавання'),
      means: r ? L(`${r[0]}: ${r[1].en}`, `${r[0]}: ${r[1].ru}`, `${r[0]}: ${r[1].uk}`) : L(`RadioLib code ${x.code}.`, `Код ошибки RadioLib: ${x.code}.`, `Код помилки RadioLib: ${x.code}.`),
      todo: [L('Check the supply at the radio module under load, then the BUSY, RESET and SPI wires.', 'Проверьте питание на радиомодуле под нагрузкой, затем провода BUSY, RESET и SPI.', 'Перевірте живлення на радіомодулі під навантаженням, потім проводи BUSY, RESET і SPI.')],
      ev: P.txFail.slice(0, 3).map(y => y.i)});
  }

  // A late interrupt that the poll picked up is normal now and then: packets back to back, light sleep. It means a bad wire only
  // when a good part of the packets needs it (every such packet also has its own "Lora RX" or "Completed sending" line).
  if (P.missed.length > 2 && P.missed.length >= (P.got.length + P.sent.length) / 5) F.push({sev: 'check', big: 'DIO1',
    title: L('The processor misses signals on DIO1', 'Процессор пропускает сигналы DIO1', 'Процесор пропускає сигнали DIO1'),
    means: L(`The radio reports on DIO1 that a packet was sent or received. ${P.missed.length} times in this log the firmware missed that signal and found the packet only by asking the chip. The node works, but slower, and it can lose packets.`,
             `О принятом или отправленном пакете радио сообщает по DIO1. В этом логе прошивка ${P.missed.length} ${plural(P.missed.length, 'раз', 'раза', 'раз')} не увидела этот сигнал и узнала о пакете, только опросив чип. Узел работает, но медленнее и может терять пакеты.`,
             `Про прийнятий або надісланий пакет радіо повідомляє через DIO1. У цьому журналі прошивка ${P.missed.length} ${plural(P.missed.length, 'раз', 'рази', 'разів')} не побачила цей сигнал і дізналася про пакет, лише опитавши чип. Вузол працює, але повільніше й може губити пакети.`),
    todo: [L('Check the DIO1 wire and its solder joints, and that the pin matches the build.', 'Проверьте провод DIO1 и его пайку, а также что вывод совпадает со сборкой.', 'Перевірте провід DIO1 і його паяння, а також чи збігається вивід зі збіркою.')],
    ev: P.missed.slice(0, 3)});

  const brown = [...P.boots.filter(b => /brownout/i.test(b.why)), ...P.rom.filter(r => /BROWN_?OUT/i.test(r.why)), ...P.bod];
  if (brown.length) F.push({sev: 'fault', big: 'Vcc',
    title: L('The board reset on low supply voltage', 'Плата сбрасывается из-за просадки питания', 'Плата перезавантажується через просідання живлення'),
    means: L('A brownout reset means the supply dipped below the CPU minimum. 30 dBm modules such as E22-xxxM30S draw several hundred mA while transmitting.', 'Сброс по brownout значит, что напряжение просело ниже минимума процессора. Модули на 30 дБм вроде E22-xxxM30S потребляют при передаче сотни миллиампер.', 'Скидання через brownout означає, що напруга просіла нижче мінімуму процесора. Модулі на 30 дБм, як-от E22-xxxM30S, під час передачі споживають сотні міліампер.'),
    todo: [L('Power the node from a solid 5 V source or a charged battery, not a weak USB port or a long thin cable.', 'Питайте узел от надёжного источника 5 В или заряженного аккумулятора, а не от слабого USB-порта или длинного тонкого кабеля.', 'Подавайте живлення на вузол від надійного джерела 5 В або зарядженого акумулятора, а не від слабкого USB-порту чи довгого тонкого кабелю.'),
           L('Add a low-ESR capacitor (100–470 µF) close to the radio module’s supply pins.', 'Поставьте конденсатор с низким ESR (100–470 мкФ) у выводов питания радиомодуля.', 'Поставте конденсатор із низьким ESR (100–470 мкФ) біля виводів живлення радіомодуля.'),
           L('To confirm, lower the Tx power: if the resets stop, it is the supply.', 'Для проверки снизьте мощность передачи: если сбросы прекратятся, дело в питании.', 'Для перевірки знизьте потужність передачі: якщо скидання припиняться, причина в живленні.')],
    ev: brown.map(b => b.i)});

  // One extra start is normal: the reset button the page asks for, "Reboot in N seconds" after saving settings, the power-on
  // after flashing. A brownout, watchdog or panic reset, or three or more starts, is a fault.
  const st = P.starts, nBoots = st.length, whyOf = b => (b.why !== 'reset' && b.why) || b.rom || b.why || '';
  const whys = [...new Set(st.map(whyOf).filter(Boolean))].join(', ');
  const wdt = st.some(b => /watchdog/i.test(b.why || '') || /WDT/.test(b.rom || '') && !/BROWN/i.test(b.rom));
  const panic = nBoots > 0 && P.crash.some(c => c < st[nBoots - 1].i);
  const bootEv = [...st.flatMap(b => b.lines), ...P.reboot];
  const why = whys ? {en: ' Reset reasons seen: ' + whys + '.', ru: ' Причины сброса: ' + whys + '.', uk: ' Причини скидання: ' + whys + '.'} : {en: '', ru: '', uk: ''};
  if (nBoots > 2 || nBoots === 2 && (brown.length || wdt || panic)) F.push({sev: brown.length ? 'check' : 'fault', big: '×' + nBoots,
    title: L(`The node started ${nBoots} times in this capture`, `В этом логе узел стартовал ${nBoots} ${plural(nBoots, 'раз', 'раза', 'раз')}`, `У цьому журналі вузол запускався ${nBoots} ${plural(nBoots, 'раз', 'рази', 'разів')}`),
    means: nBoots > 2
      ? L('It keeps rebooting.' + why.en, 'Узел перезагружается по кругу.' + why.ru, 'Вузол перезавантажується знову й знову.' + why.uk)
      : L('It restarted on its own, not from the reset button or a settings change.' + why.en, 'Узел перезапустился сам, а не от кнопки сброса или смены настроек.' + why.ru, 'Вузол перезапустився сам, а не від кнопки скидання чи зміни налаштувань.' + why.uk),
    todo: [L('brownout points to power; a watchdog reason to a hang, often a radio pin the firmware waits on forever; panic to a crash.', 'brownout указывает на питание; watchdog — на зависание, часто из-за вывода радио, которого прошивка ждёт вечно; panic — на падение прошивки.', 'brownout вказує на живлення; watchdog — на зависання, часто через вивід радіо, на який прошивка чекає вічно; panic — на збій прошивки.')],
    ev: bootEv});
  else if (nBoots === 2 && P.hw.some(i => i < st[1].i)) F.push({sev: 'check', big: '×2',
    title: L('The node started twice in this capture', 'В этом логе узел стартовал дважды', 'У цьому журналі вузол запускався двічі'),
    means: L('The firmware restarted the node itself, because of the stuck transmission above.', 'Прошивка сама перезапустила узел из-за зависшей передачи, о которой сказано выше.', 'Прошивка сама перезапустила вузол через зависле передавання, про яке сказано вище.'),
    ev: bootEv});
  else if (nBoots === 2) F.push({sev: 'ok', big: '×2',
    title: L('The node started twice in this capture', 'В этом логе узел стартовал дважды', 'У цьому журналі вузол запускався двічі'),
    means: L('One restart is normal: the reset button, a reboot after saving settings, or the power-on after flashing.' + why.en, 'Один перезапуск — это нормально: кнопка сброса, перезагрузка после сохранения настроек или включение после прошивки.' + why.ru, 'Один перезапуск — це нормально: кнопка скидання, перезавантаження після збереження налаштувань або ввімкнення після прошивання.' + why.uk),
    ev: bootEv});

  if (P.crash.length) F.push({sev: 'fault', big: '!',
    title: L('The firmware crashed', 'Прошивка упала', 'Прошивка впала'),
    means: L('The log contains a panic or a backtrace.', 'В логе есть panic или backtrace.', 'У журналі є panic або backtrace.'),
    todo: [L('Decode the backtrace with the .elf from the same build: PlatformIO’s esp32_exception_decoder monitor filter does it for you.', 'Расшифруйте backtrace с помощью .elf той же сборки: это делает фильтр монитора esp32_exception_decoder в PlatformIO.', 'Розшифруйте backtrace за допомогою .elf тієї самої збірки: це робить фільтр монітора esp32_exception_decoder у PlatformIO.'),
           L('Attach the decoded trace and the firmware version to a bug report.', 'Приложите расшифрованный trace и версию прошивки к отчёту об ошибке.', 'Додайте розшифрований trace і версію прошивки до звіту про помилку.')], ev: P.crash});

  if (P.no24.length) F.push({sev: 'check', big: '2.4',
    title: L('This chip cannot do 2.4 GHz', 'Этот чип не работает на 2,4 ГГц', 'Цей чип не працює на 2,4 ГГц'),
    means: L('The region was LORA_24 but the radio is sub-GHz, so the firmware reverted the region to UNSET.', 'Был выбран регион LORA_24, но радио работает ниже 1 ГГц, поэтому прошивка сбросила регион в UNSET.', 'Було вибрано регіон LORA_24, але радіо працює нижче 1 ГГц, тому прошивка скинула регіон на UNSET.'),
    todo: [regionAdvice], ev: P.no24});

  if (P.unset.length || P.fx.region === 'UNSET') F.push({sev: 'check', big: 'UNSET',
    title: L('The LoRa region is not set', 'Регион LoRa не задан', 'Регіон LoRa не задано'),
    means: L('With the region UNSET the node neither transmits nor receives, even though the radio itself works.', 'Пока регион UNSET, узел не передаёт и не принимает, хотя само радио исправно.', 'Поки регіон UNSET, вузол не передає й не приймає, хоча саме радіо справне.'),
    todo: [L('Set it in the app: Settings → LoRa → Region.', 'Задайте его в приложении: Настройки → LoRa → Регион.', 'Задайте його в застосунку: Налаштування → LoRa → Регіон.'), regionAdvice],
    ev: [...(P.fx.regionLine != null ? [P.fx.regionLine] : []), ...P.unset]});

  // Critical error 7 next to such a line is explained by it, unless a chip interface (SX126xInterface.cpp and the like) recorded
  // it: then the radio itself rejected a setting, and the card below says so.
  const ce7 = P.misfit.length ? P.crit.filter(c => c.code === 7 && !/\/(?!Radio)\w+Interface\.cpp/.test(P.lines[c.i])).map(c => c.i) : [];
  const fits = P.misfit.filter(x => x.kind !== 'slot'), slot = P.misfit.filter(x => x.kind === 'slot');
  if (fits.length) {
    const x = fits[fits.length - 1], region = x.region || P.fx.region;
    const what = x.preset ? L(`the ${x.preset} preset`, `пресету ${x.preset}`, `пресету ${x.preset}`) : L('the preset you chose', 'выбранному пресету', 'вибраному пресету');
    const band = region ? L(`the ${region} band`, `в диапазоне ${region}`, `в діапазоні ${region}`) : L('the region band', 'в диапазоне региона', 'в діапазоні регіону');
    const span = x.span ? L(` (${x.span} kHz; the preset needs ${x.want} kHz)`, ` (${x.span} кГц, а нужно ${x.want} кГц)`, ` (${x.span} кГц, а потрібно ${x.want} кГц)`) : L('', '', '');
    const to = x.to ? L(`switched the node to ${x.to}`, `перевела узел на ${x.to}`, `перевела вузол на ${x.to}`) : L('replaced or refused the setting', 'заменила эту настройку или не стала её применять', 'замінила це налаштування або не стала його застосовувати');
    const lead = x.kind === 'preset'
      ? L(`The firmware does not allow the ${x.preset} preset in the ${x.region} region.`, `Прошивка не разрешает пресет ${x.preset} в регионе ${x.region}.`, `Прошивка не дозволяє пресет ${x.preset} у регіоні ${x.region}.`)
      : L(`The firmware found that ${what.en} needs a wider channel than ${band.en} has${span.en}.`, `Прошивка выяснила, что ${what.ru} нужна более широкая полоса, чем есть ${band.ru}${span.ru}.`, `Прошивка з’ясувала, що ${what.uk} потрібна ширша смуга, ніж є ${band.uk}${span.uk}.`);
    F.push({sev: 'check', big: '7',
      title: L('The preset does not fit the region, so the firmware changed it', 'Пресет не подходит для региона, и прошивка его заменила', 'Пресет не підходить для регіону, і прошивка його замінила'),
      means: L(`${lead.en} It recorded critical error 7 (INVALID_RADIO_SETTING) and ${to.en}. Nodes hear each other only when they use the same preset, so this node may not talk to the rest of your mesh.`,
               `${lead.ru} Она записала критическую ошибку 7 (INVALID_RADIO_SETTING) и ${to.ru}. Узлы слышат друг друга, только если пресет у них одинаковый, поэтому этот узел может не связываться с остальной сетью.`,
               `${lead.uk} Вона записала критичну помилку 7 (INVALID_RADIO_SETTING) і ${to.uk}. Вузли чують один одного, лише якщо пресет у них однаковий, тож цей вузол може не зв’язуватися з рештою мережі.`),
      todo: [L('In the app, pick a modem preset that fits the region and matches the rest of your mesh: Settings → LoRa → Modem preset.', 'В приложении выберите пресет модема, который подходит для региона и совпадает с пресетом остальной сети: Настройки → LoRa → Пресет модема.', 'У застосунку виберіть пресет модема, який підходить для регіону й збігається з пресетом решти мережі: Налаштування → LoRa → Пресет модема.'),
             ...(region === 'EU_868' ? [L('EU_868 is only 250 kHz wide: the 500 kHz presets ShortTurbo and LongTurbo do not fit there.', 'Ширина EU_868 всего 250 кГц: пресеты на 500 кГц, ShortTurbo и LongTurbo, туда не помещаются.', 'Ширина EU_868 лише 250 кГц: пресети на 500 кГц, ShortTurbo і LongTurbo, туди не вміщуються.')] : [])],
      ev: [...fits.map(y => y.i), ...ce7]});
  }
  if (slot.length) {
    const x = slot[slot.length - 1];
    const max = x.max != null ? L(` (it has ${x.max} ${+x.max === 1 ? 'slot' : 'slots'})`, ` (в нём ${x.max} ${plural(+x.max, 'слот', 'слота', 'слотов')})`, ` (у ньому ${x.max} ${plural(+x.max, 'слот', 'слоти', 'слотів')})`) : L('', '', '');
    F.push({sev: 'check', big: '7',
      title: L('The frequency slot does not fit the region, so the firmware did not use it', 'Частотный слот не помещается в регион, и прошивка его не использовала', 'Частотний слот не вміщується в регіон, і прошивка його не використала'),
      means: L(`Frequency slot ${x.n} is past the end of the ${x.region} band${max.en}. The firmware recorded critical error 7 (INVALID_RADIO_SETTING) and went back to the default slot or refused the change.`,
               `Частотный слот ${x.n} выходит за пределы диапазона ${x.region}${max.ru}. Прошивка записала критическую ошибку 7 (INVALID_RADIO_SETTING) и вернула слот по умолчанию или отказалась применять изменение.`,
               `Частотний слот ${x.n} виходить за межі діапазону ${x.region}${max.uk}. Прошивка записала критичну помилку 7 (INVALID_RADIO_SETTING) і повернула слот за замовчуванням або відмовилася застосувати зміну.`),
      todo: [L('In the app, set the frequency slot to 0 (the default) or to the one the rest of your mesh uses: Settings → LoRa → Frequency slot.', 'В приложении задайте частотный слот 0 (по умолчанию) или тот, что у остальной сети: Настройки → LoRa → Частотный слот.', 'У застосунку задайте частотний слот 0 (за замовчуванням) або той, що в решти мережі: Налаштування → LoRa → Частотний слот.')],
      ev: [...slot.map(y => y.i), ...ce7]});
  }

  // Critical error 7 is recorded right before "Radio chip state lost" and 8 right after "Hardware Failure! busyTx": the cards
  // above explain them, and the reference text of 7 (a region or preset the radio does not support) would be wrong here.
  ce7.push(...P.crit.filter(c => c.code === 7 && P.lost.some(i => i > c.i && i - c.i <= 2) || c.code === 8 && P.hw.some(i => c.i > i && c.i - i <= 2)).map(c => c.i));

  const critSeen = new Set();
  P.crit.forEach(c => {
    if (ce7.includes(c.i) || critSeen.has(c.code)) return; critSeen.add(c.code);
    const e = CE[c.code];
    F.push({sev: c.code === 3 && (ok || F.some(f => f.sev === 'fault')) ? 'check' : 'fault', big: String(c.code),
      title: L(`Critical error ${c.code}: ${e ? e[0] : 'unknown'}`, `Критическая ошибка ${c.code}: ${e ? e[0] : 'неизвестная'}`, `Критична помилка ${c.code}: ${e ? e[0] : 'невідома'}`),
      // The radio of the last start works, so the NO_RADIO is from an earlier start of this capture.
      means: c.code === 3 && ok ? L('No LoRa radio was found on an earlier start in this capture; on the last start the radio started.', 'При одном из прежних запусков в этом логе LoRa-радио не нашлось; при последнем запуске оно заработало.', 'Під час одного з попередніх запусків у цьому журналі LoRa-радіо не знайшлося; під час останнього запуску воно запрацювало.')
        : c.code === 3 && !at.length ? L('No LoRa radio could be found, and this log has no radio start-up lines that would say why.', 'LoRa-радио не найдено, а строк запуска радио, которые объяснили бы причину, в логе нет.', 'LoRa-радіо не знайдено, а рядків запуску радіо, які пояснили б причину, у журналі немає.')
        : e ? e[1] : L('This code is not in the list below.', 'Этого кода нет в списке ниже.', 'Цього коду немає в списку нижче.'),
      ev: P.crit.filter(x => x.code === c.code && !ce7.includes(x.i)).map(x => x.i)});
  });

  if (ok) F.push({sev: 'ok', big: ok.freq ? fnum(ok.freq) : 'OK',
    title: L(`The ${ok.name} radio started`, `Радио ${ok.name} запустилось`, `Радіо ${ok.name} запустилося`),
    means: L([ok.osc && ('oscillator: ' + ok.osc), ok.freq && (ok.freq + ' MHz'), ok.bw && ('bandwidth ' + ok.bw + ' kHz'), ok.pwr != null && (ok.pwr + ' dBm')].filter(Boolean).join(' · ') || 'Init success.',
             [ok.osc && ('генератор: ' + ok.osc), ok.freq && (fnum(ok.freq) + ' МГц'), ok.bw && ('полоса ' + fnum(ok.bw) + ' кГц'), ok.pwr != null && (ok.pwr + ' дБм')].filter(Boolean).join(' · ') || 'Инициализация прошла успешно.',
             [ok.osc && ('генератор: ' + ok.osc), ok.freq && (fnum(ok.freq) + ' МГц'), ok.bw && ('смуга ' + fnum(ok.bw) + ' кГц'), ok.pwr != null && (ok.pwr + ' дБм')].filter(Boolean).join(' · ') || 'Ініціалізація пройшла успішно.'),
    ev: ok.lines});

  if (P.sent.length) {
    const n = P.sent.length, g = P.got.length;
    const back = P.echo.length ? L(' One of this node’s own packets came back over the air from a neighbour, so another node hears it.', ' Один из собственных пакетов узла вернулся по эфиру от соседа: значит, его слышит другой узел.', ' Один із власних пакетів вузла повернувся ефіром від сусіда: отже, його чує інший вузол.') : L('', '', '');
    F.push({sev: 'ok', big: 'TX',
      title: L('The radio sends' + (g ? ' and receives' : ''), 'Радио передаёт' + (g ? ' и принимает' : ''), 'Радіо передає' + (g ? ' і приймає' : '')),
      means: L(`${n} ${n === 1 ? 'transmission' : 'transmissions'} finished, ${g} ${g === 1 ? 'packet' : 'packets'} received.${back.en}`,
               `Завершено передач: ${n}, принято пакетов: ${g}.${back.ru}`,
               `Завершено передавань: ${n}, прийнято пакетів: ${g}.${back.uk}`),
      ev: [...P.sent.slice(0, 1), ...P.got.slice(0, 1), ...P.echo.slice(0, 2)]});
  }

  if (!at.length) F.push({sev: 'check', big: '?',
    title: L('No radio start-up lines in this log', 'В логе нет строк запуска радио', 'У журналі немає рядків запуску радіо'),
    means: L('There is no “init result” or “init success” line, so the capture probably started too late.', 'Нет строк «init result» или «init success» — скорее всего, запись начата слишком поздно.', 'Немає рядків «init result» чи «init success» — найімовірніше, запис почато надто пізно.'),
    todo: [L('In Chrome or Edge on a computer, press “Read over USB” above the log: the page restarts an ESP32 board and reads from the first line.', 'В Chrome или Edge на компьютере нажмите «Прочитать по USB» над логом: страница перезапустит плату на ESP32 и прочитает лог с первой строки.', 'У Chrome або Edge на комп’ютері натисніть «Прочитати через USB» над журналом: сторінка перезапустить плату на ESP32 і прочитає журнал із першого рядка.'),
           L('Open a serial monitor at 115200 baud first, then press the board’s reset button, and copy everything from the first line.', 'Сначала откройте монитор порта на 115200 бод, затем нажмите кнопку сброса на плате и скопируйте всё с первой строки.', 'Спершу відкрийте монітор порту на 115200 бод, потім натисніть кнопку скидання на платі й скопіюйте все з першого рядка.'),
           L('Some apps filter device logs; a plain serial monitor (for example pio device monitor -b 115200) shows everything.', 'Некоторые приложения фильтруют логи; обычный монитор порта (например, pio device monitor -b 115200) показывает всё.', 'Деякі застосунки фільтрують журнали; звичайний монітор порту (наприклад, pio device monitor -b 115200) показує все.')], ev: []});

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
  // Only this short status is read out by screen readers, and only when it changes; the report below is not a live region.
  const live = empty ? '' : $('#verdict').textContent + '. ' + [nf && UI.nFault[lang](nf), nc && UI.nCheck[lang](nc), no && UI.nOk[lang](no)].filter(Boolean).join(', ');
  if ($('#live').textContent !== live) $('#live').textContent = live;

  const fx = P.fx, facts = [
    ['f_fw', fx.fw], ['f_env', fx.env], ['f_radio', fx.radio], ['f_region', fx.region],
    ['f_freq', fx.freq && fnum(fx.freq) + T(L(' MHz', ' МГц', ' МГц'))], ['f_chan', fx.chan && [...new Set([fx.chan, fx.preset].filter(Boolean))].join(' · ')],
    ['f_power', fx.power != null && fx.power + T(L(' dBm', ' дБм', ' дБм'))], ['f_spi', fx.spi], ['f_reset', fx.reset]
  ].filter(f => f[1] != null && f[1] !== false && f[1] !== '');
  $('#facts').hidden = empty || !facts.length;
  $('#facts').innerHTML = facts.map(([k, v]) => `<div><dt>${esc(T(UI[k]))}</dt><dd>${esc(v)}</dd></div>`).join('');

  const steps = P.cur.filter(a => a.code != null || a.name);
  $('#ladderH').textContent = T(P.groups.length > 1 ? UI.ladderLast : UI.ladder);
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

// The report is made to be posted, so node numbers stay out of it; ffffffff is the broadcast address and says nothing about anyone.
// 2.7 prints source and dest without 0x.
function mask(s) {
  return s.replace(/\b(fr|to|from|source|dest|relay|next|nextHop)=(?:0x(?!f{8}\b)[0-9a-f]+|(?!f{8}\b)[0-9a-f]{8}\b)/gi, '$1=0x…').replace(/![0-9a-f]{8}\b/gi, '!…');
}
function report() {
  const fx = P.fx, out = ['### Boot log doctor report', ''];
  const row = (k, v) => v != null && v !== '' && out.push(`- ${k}: ${v}`);
  row('Firmware', fx.fw && fx.fw + (fx.env ? ` (${fx.env})` : ''));
  row('Region', fx.region); row('Frequency', fx.freq && fx.freq + ' MHz'); row('Tx power', fx.power != null ? fx.power + ' dBm' : null);
  row('Radio', fx.radio); row('LoRa SPI pins', fx.spi); row('Reset reason', fx.reset);
  if (P.cur.length) row(P.groups.length > 1 ? 'Radio probes (last start)' : 'Radio probes', P.cur.map(a => `${a.name || a.fam}${a.osc ? ' ' + a.osc : ''} ${a.code != null ? a.code + ' ' + rlName(a.code) : a.done ? 'ok' : 'failed'}`).join(' → '));
  F.forEach(f => {
    out.push('', `**${EN(UI[f.sev])}: ${EN(f.title)}**`, EN(f.means));
    if (f.todo && f.todo.length) f.todo.forEach(t => out.push('- ' + EN(t)));
    const u = [...new Set(f.ev || [])].sort((a, b) => a - b).slice(0, 14);
    if (u.length) out.push('```', ...u.map(i => mask(P.lines[i].trim())), '```');
    const web = (f.links || []).filter(([h]) => /^https:/.test(h));
    if (web.length) out.push(web.map(([h, l]) => `${EN(l)}: ${h}`).join(' · '));
  });
  return out.join('\n');
}

function renderRef() {
  const q = $('#q').value.trim().toLowerCase().replace('−', '-');
  const hit = (c, n, m) => !q || (c + ' ' + n + ' ' + m.en + ' ' + m.ru + ' ' + m.uk).toLowerCase().includes(q);
  const rl = Object.keys(RL).map(Number).sort((a, b) => b - a).filter(c => hit(c, RL[c][0], RL[c][1]));
  const ce = Object.keys(CE).map(Number).filter(c => hit(c, CE[c][0], CE[c][1]));
  const head = `<thead><tr><th>${esc(T(UI.thCode))}</th><th>${esc(T(UI.thName))}</th><th>${esc(T(UI.thMean))}</th></tr></thead>`;
  const none = `<tr><td colspan="3" class="none">${esc(T(UI.noMatch))}</td></tr>`;
  $('#rl').innerHTML = head + '<tbody>' + (rl.map(c => `<tr><td>${esc(num(c))}</td><td><code>${esc(RL[c][0])}</code></td><td>${esc(T(RL[c][1]))}</td></tr>`).join('') || none) + '</tbody>';
  $('#ce').innerHTML = head + '<tbody>' + (ce.map(c => `<tr><td>${c}</td><td><code>${esc(CE[c][0])}</code></td><td>${esc(T(CE[c][1]))}</td></tr>`).join('') || none) + '</tbody>';
}

// The buttons are made once and then only updated: rebuilding them would drop the keyboard focus on the one just pressed.
function renderSamples() {
  const box = $('#samples');
  if (!box.querySelector('button[data-s]')) box.insertAdjacentHTML('beforeend', SAMPLES.map(s => `<button type="button" data-s="${s.id}"></button>`).join(''));
  box.querySelectorAll('button[data-s]').forEach(b => {
    const s = SAMPLES.find(x => x.id === b.dataset.s);
    b.textContent = T(s.label); b.setAttribute('aria-pressed', String(s.id === sampleId));
  });
  $('#snote').hidden = !sampleId;
}

// ---- reading the log over USB (Web Serial: Chrome and Edge on a computer) ----
// DTR and RTS drive the boot and reset pins of an ESP32 board: through two transistors behind a USB-UART bridge (CP210x, CH34x,
// FTDI), and inside the chip on the built-in USB-Serial-JTAG port (303a:1001). There both are released, and one pulse on RTS
// restarts the board. nRF52, RP2040 and TinyUSB ports send nothing until DTR is on, and have no reset pulse.
const resetsByRts = i => [0x10c4, 0x1a86, 0x0403].includes(i.usbVendorId) || i.usbVendorId === 0x303a && i.usbProductId === 0x1001;
function usbReader(port, {onText, sleep = ms => new Promise(r => setTimeout(r, ms)), find = async () => port}) {
  const esp = resetsByRts(port.getInfo()), dec = new TextDecoder();
  let stopped = false, reader = null, opened = false;
  const lines = (dtr, rts) => port.setSignals({dataTerminalReady: dtr, requestToSend: rts});
  const open = async () => {
    await port.open({baudRate: 115200});
    const first = !opened; opened = true;
    // The board may drop off the bus while it restarts: that shows up as a lost port when reading starts.
    try {
      await lines(!esp, false);
      if (esp && first) { await lines(false, true); await sleep(100); await lines(false, false); }
    } catch (e) {}
  };
  // Returns when the port is gone or stop() was called. A framing error or an overrun only replaces port.readable.
  const read = async () => {
    while (port.readable && !stopped) {
      reader = port.readable.getReader();
      try { for (;;) { const r = await reader.read(); if (r.done) return; onText(dec.decode(r.value, {stream: true})); } }
      catch (e) {} finally { reader.releaseLock(); reader = null; }
    }
  };
  const close = async () => { try { await port.close(); } catch (e) {} };
  const reopen = async () => {
    for (let n = 1; !stopped; n++) {
      await sleep(250);
      try { port = await find() || port; await open(); return; } catch (e) { if (n >= 40) throw e; }
    }
  };
  const done = (async () => {
    await open();
    for (;;) { await read(); await close(); if (stopped) return; await reopen(); }
  })();
  return {done, opened: () => opened, stop() { stopped = true; if (reader) reader.cancel().catch(() => {}); }};
}

const serial = typeof navigator !== 'undefined' && navigator.serial;
let usbJob = null, usbMsg = null, usbBox = null; // usbBox: what the text box can do to a running reading
function renderUsb() {
  $('#usb').hidden = !serial;
  $('#usb').textContent = T(usbJob ? UI.usbStop : UI.usb);
  $('#usbnote').textContent = T(usbMsg || (serial ? UI.usbHint : UI.usbNo));
}
function readUsb(ports = serial) { return usbJob ? usbJob.stop() : pickAndRead(ports); }
async function pickAndRead(ports) {
  let port;
  try { port = await ports.requestPort(); } catch (e) { return; } // the port list was closed
  const id = port.getInfo(), box = $('#log');
  let raw = '', due = null, left = false;
  const show = () => {
    due = null;
    const end = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    box.value = raw.replace(/\x1b\[[0-9;]*m/g, '').replace(/\r/g, '');
    if (end) box.scrollTop = box.scrollHeight;
    render();
  };
  // Web Serial tells the vendor and product number only, so two boards of one model look the same. A board that restarts can come
  // back as a new port object. Ports that were there while the chosen board was connected are other boards; a new one is taken
  // only when it is the single new port of that model.
  let mine = port, gone = false;
  const seen = new Set();
  const came = e => { if (e.target === mine) gone = false; else if (!gone) seen.add(e.target); };
  const went = e => { if (e.target === mine) gone = true; };
  sampleId = ''; box.value = ''; renderSamples(); render();
  const job = usbJob = usbReader(port, {
    onText: x => { if (left) return; raw = (raw + x).slice(-2e6); if (!due) due = setTimeout(show, 300); },
    find: async () => {
      const list = (await ports.getPorts()).filter(p => p.connected !== false);
      if (!gone && list.includes(mine)) return mine;
      const fresh = list.filter(p => { const i = p.getInfo(); return !seen.has(p) && i.usbVendorId === id.usbVendorId && i.usbProductId === id.usbProductId; });
      if (fresh.length === 1) { mine = fresh[0]; gone = false; seen.add(mine); }
      return mine;
    },
  });
  ports.getPorts().then(l => l.forEach(p => seen.add(p)), () => {});
  const listen = f => { if (ports[f]) { ports[f]('connect', came); ports[f]('disconnect', went); } };
  listen('addEventListener');
  // Clear empties the box and reading goes on. Any other text in the box ends the reading, or the live log would overwrite it.
  const drop = () => { raw = ''; clearTimeout(due); due = null; };
  usbBox = {clear: drop, leave() { left = true; drop(); job.stop(); }};
  usbMsg = UI.usbOn; renderUsb();
  try { await job.done; usbMsg = UI.usbEnd; } catch (e) { usbMsg = job.opened() ? UI.usbLost : UI.usbBusy; }
  listen('removeEventListener');
  if (due) { clearTimeout(due); show(); }
  usbJob = usbBox = null; renderUsb();
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i]').forEach(e => { const v = UI[e.dataset.i]; if (v) e.textContent = T(v); });
  document.querySelectorAll('[data-ip]').forEach(e => { const v = UI[e.dataset.ip]; if (v) e.placeholder = T(v); });
  document.querySelectorAll('[data-il]').forEach(e => { const v = UI[e.dataset.il]; if (v) e.setAttribute('aria-label', T(v)); });
  renderSamples(); renderUsb(); render(); renderRef();
}

function showText(text, id = '') { if (usbBox) usbBox.leave(); sampleId = id; $('#log').value = text; renderSamples(); render(); }
function loadSample(id) { const s = SAMPLES.find(x => x.id === id); if (s) showText(s.text, id); }

let tmr;
$('#log').addEventListener('input', () => { if (usbBox) usbBox.leave(); if (sampleId) { sampleId = ''; renderSamples(); } clearTimeout(tmr); tmr = setTimeout(render, 200); });
$('#samples').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) loadSample(b.dataset.s); });
$('#clear').addEventListener('click', () => { if (usbBox) usbBox.clear(); $('#log').value = ''; sampleId = ''; renderSamples(); render(); $('#log').focus(); });
$('#usb').addEventListener('click', () => readUsb());
$('#q').addEventListener('input', renderRef);
RH.onLang(() => { lang = RH.lang; applyLang(); });
const readFile = f => { if (!f) return; const r = new FileReader(); r.onload = () => showText(String(r.result)); r.readAsText(f); };
$('#file').addEventListener('change', e => { readFile(e.target.files[0]); e.target.value = ''; });
const ta = $('#log');
// While an example is shown, pasted or dropped text replaces it instead of going in at the caret.
const replaceSample = (e, text) => {
  if (!sampleId || !text) return;
  e.preventDefault(); showText(text);
};
ta.addEventListener('paste', e => replaceSample(e, e.clipboardData && e.clipboardData.getData('text/plain')));
ta.addEventListener('dragover', e => { e.preventDefault(); ta.classList.add('drag'); });
ta.addEventListener('dragleave', () => ta.classList.remove('drag'));
ta.addEventListener('drop', e => {
  ta.classList.remove('drag');
  // Dropped text (no file) goes in like a paste: the browser inserts it and fires input.
  if (!e.dataTransfer.files.length) return replaceSample(e, e.dataTransfer.getData('text/plain'));
  e.preventDefault(); readFile(e.dataTransfer.files[0]);
});
$('#copy').addEventListener('click', async () => {
  const txt = report();
  try { await navigator.clipboard.writeText(txt); $('#copied').textContent = T(UI.copied); $('#fallback').hidden = true; }
  catch (e) { const fb = $('#fallback'); fb.value = txt; fb.hidden = false; fb.focus(); fb.select(); $('#copied').textContent = T(UI.copyFail); }
});

$('#log').value = SAMPLES[0].text;
applyLang();
}
