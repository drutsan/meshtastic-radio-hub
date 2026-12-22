// ---- after soldering: what to check, in order ----
// afterSteps(buildId, moduleId) -> [{id, text: L()}]. `…` in a text marks a log line. The lines are the ones the
// firmware prints ("%s init success" in RadioInterface.cpp, printPacket() in RadioLibInterface.cpp).
const logChip = (b, mod) => { const c = mod.fam === 'sx127x' ? 'RF95' : mod.chip; return b.pi ? c.toLowerCase() : c; };

function afterSteps(buildId, moduleId) {
  const b = BUILDS[buildId], mod = MODULES[moduleId], ws = wires(buildId, moduleId, new Set()), out = [];
  const add = (id, text) => out.push({ id, text });
  const src = ws.find(w => w.sig === 'VCC').src, link = ws.find(w => w.kind === 'jumper'), chip = logChip(b, mod);
  if (mod.sw !== 'hat') {
    add('short', L('With the power off, check with a multimeter that VCC and GND at the module are not shorted. Then ring out every wire of the table, from the board to the module pad.',
      'При выключенном питании проверьте мультиметром, что VCC и GND у модуля не замкнуты. Затем прозвоните каждый провод из таблицы от платы до площадки модуля.',
      'За вимкненого живлення перевірте мультиметром, що VCC і GND біля модуля не замкнені. Потім продзвоніть кожен дріт із таблиці від плати до площадки модуля.'));
    if (link) add('link', L(`On the module, ${link.from}–${link.to} must ring out to each other and to no pad next to them. Without this link the node hears the others, but is itself heard only a few metres away.`,
      `На модуле ${link.from}–${link.to} должны прозваниваться между собой и не касаться соседних площадок. Без этой перемычки узел слышит других, а его самого слышно лишь за несколько метров.`,
      `На модулі ${link.from}–${link.to} мають продзвонюватися між собою й не торкатися сусідніх площадок. Без цієї перемички вузол чує інших, а його самого чути лише за кілька метрів.`));
    if (b.mcu === 'esp32s3' && src === 'v5') add('inout', L('On a YD-ESP32-S3 (VCC-GND) the 5V pin gets nothing from USB until the two IN-OUT pads on the board are bridged. Check that there is solder across them.',
      'На YD-ESP32-S3 (VCC-GND) на вывод 5V ничего не приходит от USB, пока не замкнуты две площадки IN-OUT на плате. Проверьте, что они соединены припоем.',
      'На YD-ESP32-S3 (VCC-GND) на вивід 5V нічого не надходить від USB, доки не замкнено дві площадки IN-OUT на платі. Перевірте, що їх з’єднано припоєм.'));
  }
  add('antenna', L('Connect the antenna before you pick a region: the node starts transmitting as soon as the region is set.',
    'Подключите антенну до выбора региона: узел начинает передавать сразу, как только регион задан.',
    'Під’єднайте антену до вибору регіону: вузол починає передавати одразу, щойно регіон задано.'));
  if (mod.sw !== 'hat') {
    const v = src === 'v5' ? L('about 5 V', 'около 5 В', 'близько 5 В') : src === 'batt' ? L('the battery voltage, 3.3–4.2 V', 'напряжение аккумулятора, 3,3–4,2 В', 'напруга акумулятора, 3,3–4,2 В') : L('about 3.3 V', 'около 3,3 В', 'близько 3,3 В');
    add('vcc', L(`Switch it on and measure between VCC and GND at the module, not at the board. You want ${v.en}. With no supply at all the radio can still answer through its signal wires: the log then says it was found, but transmissions hang.`,
      `Включите питание и измерьте напряжение между VCC и GND у самого модуля, а не на плате. Должно быть ${v.ru}. Даже совсем без питания радио может отвечать через сигнальные провода: в логе оно найдено, а передача зависает.`,
      `Увімкніть живлення й виміряйте напругу між VCC і GND біля самого модуля, а не на платі. Має бути ${v.uk}. Навіть зовсім без живлення радіо може відповідати через сигнальні дроти: у журналі його знайдено, а передача зависає.`));
  }
  // meshtasticd ships with LogLevel: info (bin/config-dist.yaml); the packet lines below are debug lines.
  if (b.pi) add('loglevel', L('Turn on debug logging: put `LogLevel: debug` under `Logging:` in /etc/meshtasticd/config.yaml, then restart the service. At the usual info level the lines about packets are not printed. Set it back to info when you are done.',
    'Включите подробный лог: в файле /etc/meshtasticd/config.yaml в разделе `Logging:` поставьте `LogLevel: debug` и перезапустите службу. На обычном уровне info строк о пакетах нет. Когда закончите, верните info.',
    'Увімкніть докладний журнал: у файлі /etc/meshtasticd/config.yaml у розділі `Logging:` поставте `LogLevel: debug` і перезапустіть службу. На звичайному рівні info рядків про пакети немає. Коли закінчите, поверніть info.'));
  const alt = mod.chip === 'LLCC68' ? L(' (some of these modules report SX1262)', ' (некоторые такие модули называют себя SX1262)', ' (деякі такі модулі називають себе SX1262)') : L('', '', '');
  add('init', L(`Open the log and restart the node. You want \`${chip} init success\`${alt.en}. \`No ${chip} radio\` points at the supply or an SPI wire only if no such line follows: some builds try the chip twice.`,
    `Откройте лог и перезапустите узел. Нужна строка \`${chip} init success\`${alt.ru}. Строка \`No ${chip} radio\` указывает на питание или провод SPI, только если после неё нет строки об успехе: некоторые сборки пробуют чип дважды.`,
    `Відкрийте журнал і перезапустіть вузол. Потрібен рядок \`${chip} init success\`${alt.uk}. Рядок \`No ${chip} radio\` вказує на живлення або дріт SPI, лише якщо після нього немає рядка про успіх: деякі збірки пробують чип двічі.`));
  const load = mod.sw === 'hat' ? L('', '', '') : L(' Measure at the module again while it sends: the voltage must hardly drop.', ' Ещё раз измерьте напряжение у модуля во время передачи: оно почти не должно просесть.', ' Ще раз виміряйте напругу біля модуля під час передачі: вона майже не має просісти.');
  add('tx', L(`Set the region. \`Started Tx\` has to be followed by \`Completed sending\` within seconds. If the second line never comes, check the supply at the module and the interrupt wire.${load.en}`,
    `Задайте регион. После \`Started Tx\` через несколько секунд должна идти \`Completed sending\`. Если второй строки нет, проверьте питание у модуля и провод прерывания.${load.ru}`,
    `Задайте регіон. Після \`Started Tx\` за кілька секунд має йти \`Completed sending\`. Якщо другого рядка немає, перевірте живлення біля модуля й дріт переривання.${load.uk}`));
  add('rx', L('Put a second node nearby: each packet it sends gives a line with `Lora RX`. When a neighbour repeats your own packet, that one shows up there too, so you know you are heard.',
    'Поставьте рядом второй узел: каждый его пакет даёт строку с `Lora RX`. Когда сосед повторяет ваш собственный пакет, он тоже появляется там, и видно, что вас слышат.',
    'Поставте поруч другий вузол: кожен його пакет дає рядок із `Lora RX`. Коли сусід повторює ваш власний пакет, він теж з’являється там, і видно, що вас чують.'));
  const rx = ['ext', 'ext_inv', 'rfen', 'wio'].includes(mod.sw) && ws.find(w => (w.sig === 'RXEN' || w.sig === 'EN') && !w.extra);
  if (rx) {
    const why = rx.sig === 'EN' ? L('it must be high all the time, for receive and transmit alike', 'на ней всё время должен быть высокий уровень, и на приём, и на передачу', 'на ній весь час має бути високий рівень, і на прийом, і на передачу')
      : L('it switches the antenna to receive', 'он переключает антенну на приём', 'він перемикає антену на прийом');
    add('range', L(`Then carry the second node a few hundred metres away. If the link is lost after a few metres, look at the wire to the module's ${rx.to} pad: ${why.en}.`,
      `Затем отнесите второй узел на несколько сотен метров. Если связь пропадает уже через несколько метров, проверьте провод к площадке ${rx.to} модуля: ${why.ru}.`,
      `Потім віднесіть другий вузол на кілька сотень метрів. Якщо зв’язок зникає вже за кілька метрів, перевірте дріт до площадки ${rx.to} модуля: ${why.uk}.`));
  }
  return out;
}
