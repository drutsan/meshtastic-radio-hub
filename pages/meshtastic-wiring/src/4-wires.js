// ---- wires and checks ----
// wires(buildId, moduleId, extras) -> [{sig, mac, from, to, pin, pad, kind, optional, why, src, extra}]
//   kind: power | gnd | spi | ctl | bus | jumper. from is the board pin label (string or L()); to is the module pin.
// checks(buildId, moduleId, extras?) -> [{level: 'bad' | 'warn' | 'info', text: L()}], worst first.

const SIG_WHY = {
  NSS: L('SPI chip select', 'Выбор микросхемы SPI', 'Вибір мікросхеми SPI'),
  SCK: L('SPI clock', 'Тактовый сигнал SPI', 'Тактовий сигнал SPI'),
  MOSI: L('SPI data to the module', 'Данные SPI в модуль', 'Дані SPI до модуля'),
  MISO: L('SPI data from the module', 'Данные SPI из модуля', 'Дані SPI з модуля'),
  NRST: L('Reset', 'Сброс', 'Скидання'), RESET: L('Reset', 'Сброс', 'Скидання'), NRESET: L('Reset', 'Сброс', 'Скидання'),
  BUSY: L('Module busy', 'Модуль занят', 'Модуль зайнятий'),
  DIO1: L('Interrupt: packet sent or received', 'Прерывание: пакет отправлен или принят', 'Переривання: пакет надіслано або прийнято'),
  DIO0: L('Interrupt: packet sent or received', 'Прерывание: пакет отправлен или принят', 'Переривання: пакет надіслано або прийнято'),
  DIO9: L('Interrupt: packet sent or received', 'Прерывание: пакет отправлен или принят', 'Переривання: пакет надіслано або прийнято'),
};
const SPI_SIGS = new Set(['NSS', 'SCK', 'MOSI', 'MISO']);
const OPTIONAL_SIGS = { sx127x: new Set(['DIO1']) };
const EXTRA_TAG = { oled: 'OLED', gps: 'GPS', button: 'BTN', buzzer: 'BUZ', eth: 'ETH' };

const isPin = v => typeof v === 'number' && v >= 0;

// Pin values for a build: macro -> value (number, null for "not connected", true for a flag).
function buildPins(b) {
  if (!b.pi) {
    const out = {};
    for (const [k, v] of Object.entries(PINS[b.env])) out[k] = v[0];
    if (b.dio2Flag) out.SX126X_DIO2_AS_RF_SWITCH = true;
    return out;
  }
  const l = PICONF[b.pi].lora;
  const out = { SX126X_CS: l.CS, SX126X_DIO1: l.IRQ, SX126X_BUSY: l.Busy, SX126X_RESET: l.Reset, SX126X_TXEN: l.TXen ?? null, SX126X_RXEN: l.RXen ?? null };
  for (const [sig, n] of PI_SPI0) out['LORA_' + sig] = n;
  if (l.DIO2_AS_RF_SWITCH === true) out.SX126X_DIO2_AS_RF_SWITCH = true;
  if (l.DIO3_TCXO_VOLTAGE) out.SX126X_DIO3_TCXO_VOLTAGE = l.DIO3_TCXO_VOLTAGE;
  if (isPin(l.SX126X_ANT_SW)) out.SX126X_ANT_SW = l.SX126X_ANT_SW;
  return out;
}
const pick = (P, macros) => { for (const m of macros) if (m in P) return P[m]; return undefined; };

function ctx(buildId, moduleId) {
  const b = BUILDS[buildId], mod = MODULES[moduleId], mcu = MCUS[b.mcu], P = buildPins(b);
  const lab = n => mcu.label(n) ?? `GPIO ${n}`;
  return { b, mod, mcu, P, lab, id: buildId, mid: moduleId };
}

function powerWires(c) {
  const { mod, mcu } = c;
  let src = mod.pwr || (mod.hi ? (mcu.pwr.batt ? 'batt' : 'v5') : 'v3');
  if (!mcu.pwr[src]) src = 'v3';
  const why = src === 'v3' ? L('3.3 V supply', 'Питание 3,3 В', 'Живлення 3,3 В')
    : src === 'batt' ? L('straight from the battery: the amplifier draws more than a 3.3 V regulator gives', 'прямо от аккумулятора: усилителю нужно больше тока, чем даёт стабилизатор 3,3 В', 'безпосередньо від акумулятора: підсилювачу потрібно більше струму, ніж дає стабілізатор 3,3 В')
    : L('5 V supply for the amplifier; the signal pins stay at 3.3 V logic', '5 В для усилителя; сигнальные выводы остаются на логике 3,3 В', '5 В для підсилювача; сигнальні виводи залишаються на логіці 3,3 В');
  return [
    { sig: 'VCC', from: mcu.pwr[src], to: 'VCC', kind: 'power', src, why },
    { sig: 'GND', from: mcu.pwr.gnd, to: 'GND', kind: 'gnd', why: L('Common ground', 'Общая земля', 'Спільна земля') },
  ];
}

function radioWires(c) {
  const { mod, P, lab } = c, out = [];
  for (const [sig, macros] of SIGNALS[mod.fam]) {
    if (sig === 'TXEN' || sig === 'RXEN') continue;
    const v = pick(P, macros), mac = macros.find(m => m in P);
    const optional = !!(OPTIONAL_SIGS[mod.fam] && OPTIONAL_SIGS[mod.fam].has(sig));
    if (!isPin(v) && optional) continue;
    out.push({ sig, mac, from: isPin(v) ? lab(v) : null, pin: v, to: sig, pad: mod.pads && mod.pads[sig], kind: SPI_SIGS.has(sig) ? 'spi' : 'ctl', optional, why: SIG_WHY[sig] });
  }
  return out;
}

// TX/RX switching for SX126x modules. Returns {wires, issues}.
function switchPlan(c) {
  const { mod, P, lab } = c, ws = [], issues = [];
  if (mod.fam !== 'sx126x' || mod.sw === 'hat') return { wires: ws, issues };
  const tx = P.SX126X_TXEN, rx = P.SX126X_RXEN, ant = P.SX126X_ANT_SW, dio2 = P.SX126X_DIO2_AS_RF_SWITCH === true;
  const pad = s => mod.pads && mod.pads[s];
  // inv: the module's RXEN pad selects transmit and its TXEN pad receive, so the two swap places.
  const inv = mod.sw === 'ext_inv';
  const txName = mod.sw === 'rfen' ? 'T/R CTRL' : inv ? 'RXEN' : 'TXEN', rxName = inv ? 'TXEN' : 'RXEN';
  const jumper = () => ws.push({ sig: 'TXEN', mac: 'SX126X_DIO2_AS_RF_SWITCH', from: txName, to: 'DIO2', kind: 'jumper',
    why: inv ? L('Link RXEN to DIO2 on the module itself: the radio chip raises DIO2 while it transmits, and on the Core1262 RXEN high selects transmit (Waveshare wiki).', 'Соедините RXEN с DIO2 прямо на модуле: радиочип поднимает DIO2 на время передачи, а у Core1262 высокий уровень на RXEN включает передачу (вики Waveshare).', 'З’єднайте RXEN з DIO2 безпосередньо на модулі: радіочип піднімає DIO2 на час передачі, а в Core1262 високий рівень на RXEN вмикає передачу (вікі Waveshare).')
      : L(`Link ${txName} to DIO2 on the module itself: the radio chip raises DIO2 while it transmits.`, `Соедините ${txName} с DIO2 прямо на модуле: радиочип поднимает DIO2 на время передачи.`, `З’єднайте ${txName} з DIO2 безпосередньо на модулі: радіочип піднімає DIO2 на час передачі.`) });

  if (mod.sw === 'int') {
    for (const [sig, v] of [['TXEN', tx], ['RXEN', rx]]) if (isPin(v))
      ws.push({ sig, mac: 'SX126X_' + sig, from: lab(v), pin: v, to: '—', kind: 'ctl', optional: true,
        why: L('Not needed: this module switches between receive and transmit inside. Leave this pin free.', 'Не нужен: модуль сам переключает приём и передачу. Оставьте этот вывод свободным.', 'Не потрібен: модуль сам перемикає прийом і передачу. Залиште цей вивід вільним.') });
    if (!dio2) issues.push({ level: 'bad', text: L('This module switches to transmit with DIO2, and this build does not let DIO2 drive the RF switch, so it will not transmit. Pick a build that sets SX126X_DIO2_AS_RF_SWITCH, or a module with TXEN and RXEN pins such as an E22.', 'Этот модуль переключается на передачу через DIO2, а эта сборка не отдаёт DIO2 управление ВЧ-ключом, поэтому передавать он не будет. Выберите сборку с SX126X_DIO2_AS_RF_SWITCH или модуль с выводами TXEN и RXEN, например E22.', 'Цей модуль перемикається на передачу через DIO2, а ця збірка не віддає DIO2 керування ВЧ-ключем, тому передавати він не буде. Виберіть збірку з SX126X_DIO2_AS_RF_SWITCH або модуль із виводами TXEN і RXEN, наприклад E22.') });
    return { wires: ws, issues };
  }

  // Transmit side: an MCU pin, or the DIO2 link (on the module for E22/E22P, inside the Wio).
  if (mod.sw === 'wio') {
    if (!dio2) issues.push({ level: 'bad', text: L('The Wio-SX1262 transmits only when DIO2 drives its TXEN, and this build does not use DIO2 as the RF switch.', 'Wio-SX1262 передаёт, только когда DIO2 управляет его TXEN, а эта сборка не использует DIO2 как ВЧ-ключ.', 'Wio-SX1262 передає, лише коли DIO2 керує його TXEN, а ця збірка не використовує DIO2 як ВЧ-ключ.') });
  } else if (isPin(tx)) {
    ws.push({ sig: 'TXEN', mac: 'SX126X_TXEN', from: lab(tx), pin: tx, to: inv ? 'RXEN' : 'TXEN', pad: pad('TXEN'), kind: 'ctl',
      why: inv ? L('High while transmitting. It goes to the RXEN pad: on the Core1262 RXEN high selects transmit (Waveshare wiki). Do not also link RXEN to DIO2.', 'Высокий уровень на время передачи. Идёт на площадку RXEN: у Core1262 высокий уровень на RXEN включает передачу (вики Waveshare). Не соединяйте при этом RXEN с DIO2.', 'Високий рівень на час передачі. Іде на площадку RXEN: у Core1262 високий рівень на RXEN вмикає передачу (вікі Waveshare). Не з’єднуйте при цьому RXEN з DIO2.')
        : L('High while transmitting. Do not also link TXEN to DIO2.', 'Высокий уровень на время передачи. Не соединяйте при этом TXEN с DIO2.', 'Високий рівень на час передачі. Не з’єднуйте при цьому TXEN з DIO2.') });
  } else if (dio2) {
    jumper();
  } else {
    issues.push({ level: 'bad', text: L('This build drives neither TXEN nor DIO2, so the module\'s transmit amplifier never turns on: it will not transmit.', 'Эта сборка не управляет ни TXEN, ни DIO2, поэтому передающий усилитель модуля не включится: передачи не будет.', 'Ця збірка не керує ні TXEN, ні DIO2, тому передавальний підсилювач модуля не ввімкнеться: передачі не буде.') });
  }

  // Receive side.
  if (mod.sw === 'rfen') {
    if (isPin(ant)) ws.push({ sig: 'EN', mac: 'SX126X_ANT_SW', from: lab(ant), pin: ant, to: 'EN', pad: pad('RXEN'), kind: 'ctl',
      why: L('RF enable, held high all the time: EN must stay on in both receive and transmit.', 'Включение радиотракта, всё время в высоком уровне: EN должен быть включён и на приём, и на передачу.', 'Увімкнення радіотракту, весь час на високому рівні: EN має бути ввімкнений і на прийом, і на передачу.') });
    else issues.push({ level: 'bad', text: L('The E22P needs EN (pad 6) held high all the time; this build switches RXEN off during transmit, so the module will not transmit.', 'Модулю E22P нужен постоянный высокий уровень на EN (площадка 6); эта сборка выключает RXEN на время передачи, и модуль не будет передавать.', 'Модулю E22P потрібен EN (площадка 6), постійно піднятий до високого рівня; ця збірка вимикає RXEN на час передачі, і модуль не буде передавати.') });
  } else if (isPin(rx)) {
    ws.push({ sig: 'RXEN', mac: 'SX126X_RXEN', from: lab(rx), pin: rx, to: mod.sw === 'wio' ? 'RF_SW' : rxName, pad: pad(rxName), kind: 'ctl',
      why: inv ? L('High while receiving. It goes to the TXEN pad: on the Core1262 TXEN high selects receive (Waveshare wiki).', 'Высокий уровень на время приёма. Идёт на площадку TXEN: у Core1262 высокий уровень на TXEN включает приём (вики Waveshare).', 'Високий рівень на час прийому. Іде на площадку TXEN: у Core1262 високий рівень на TXEN вмикає прийом (вікі Waveshare).')
        : L('High while receiving: turns on the receive amplifier.', 'Высокий уровень на время приёма: включает приёмный усилитель.', 'Високий рівень на час прийому: вмикає приймальний підсилювач.') });
  } else if (isPin(ant)) {
    ws.push({ sig: 'RXEN', mac: 'SX126X_ANT_SW', from: lab(ant), pin: ant, to: mod.sw === 'wio' ? 'RF_SW' : rxName, pad: pad(rxName), kind: 'ctl',
      why: L('This build holds it high all the time, so the receive amplifier stays on.', 'Эта сборка держит его в высоком уровне всё время, приёмный усилитель всегда включён.', 'Ця збірка весь час тримає його на високому рівні, приймальний підсилювач завжди ввімкнений.') });
  } else {
    issues.push({ level: 'bad', text: L(`This build drives no RXEN pin. The module receives well only with ${rxName} high, so range will be very short. Choose a module with an internal switch or a build that drives RXEN.`, `Эта сборка не управляет RXEN. Модуль нормально принимает только при высоком уровне на ${rxName}, так что дальность будет очень малой. Выберите модуль со встроенным ключом или сборку, которая управляет RXEN.`, `Ця збірка не керує RXEN. Модуль нормально приймає лише за високого ${rxName}, тож дальність буде дуже малою. Виберіть модуль із вбудованим ключем або збірку, яка керує RXEN.`) });
  }
  if (isPin(tx) && dio2 && mod.sw !== 'wio') issues.push({ level: 'warn', text: L(`This build drives TXEN from a pin and also uses DIO2 as the RF switch. Wire its ${txName} pad to the pin only; a DIO2 link as well would put two outputs on one line.`, `Эта сборка управляет TXEN с вывода и одновременно использует DIO2 как ВЧ-ключ. Подключите площадку ${txName} модуля только к выводу: перемычка с DIO2 соединила бы два выхода на одной линии.`, `Ця збірка керує TXEN з виводу й водночас використовує DIO2 як ВЧ-ключ. Під’єднайте площадку ${txName} модуля лише до виводу: перемичка з DIO2 з’єднала б два виходи на одній лінії.`) });
  return { wires: ws, issues };
}

function availableExtras(buildId) {
  const b = BUILDS[buildId];
  if (b.pi) return [];
  const P = buildPins(b), mcu = MCUS[b.mcu];
  return Object.keys(EXTRAS).filter(id => {
    if (id === 'eth' && !(b.always || []).includes('eth')) return false;
    if (id === 'oled' && P.HAS_SCREEN === 0) return false; // the firmware never starts a screen
    return EXTRAS[id].sigs.every(([, macros, , opt]) => { const v = pick(P, macros); return opt || (isPin(v) && mcu.label(v)); });
  });
}

function extraWires(c, id) {
  const ex = EXTRAS[id], tag = EXTRA_TAG[id], out = [];
  for (const [name, macros, why, opt] of ex.sigs) {
    const v = pick(c.P, macros), mac = macros.find(m => m in c.P);
    if (!isPin(v)) continue;
    out.push({ sig: name === tag ? tag : `${tag} ${name}`, mac, from: c.lab(v), pin: v, to: name, kind: 'bus', optional: !!opt, why, extra: id });
  }
  if (ex.v) out.push({ sig: `${tag} VCC`, from: c.mcu.pwr[ex.v], to: 'VCC', kind: 'power', src: ex.v, extra: id });
  out.push({ sig: `${tag} GND`, from: c.mcu.pwr.gnd, to: 'GND', kind: 'gnd', extra: id });
  return out;
}

function wires(buildId, moduleId, extras) {
  const c = ctx(buildId, moduleId);
  const on = new Set([...(c.b.always || []), ...extras]);
  const avail = new Set(availableExtras(buildId));
  const ex = [...on].filter(id => avail.has(id)).flatMap(id => extraWires(c, id));
  return [...powerWires(c), ...radioWires(c), ...switchPlan(c).wires, ...ex];
}

// The E22-900M33S needs its chip capped at 8 dBm; builds that do not cap it need this flag.
const M33S_FLAG = '-D EBYTE_E22_900M33S';
const needsM33Flag = (buildId, moduleId) => !!MODULES[moduleId].max8 && !BUILDS[buildId].caps8 && !BUILDS[buildId].pi;
// An SX1268 with a TCXO: without TCXO_OPTIONAL the firmware starts it with no TCXO voltage (meshtastic/firmware#12657).
// With it, RadioInterface.cpp sends the SX1268 through the branch that sets SX126X_DIO3_TCXO_VOLTAGE, so builds that define that voltage need only this flag.
const TCXO_FLAG = '-D TCXO_OPTIONAL';
const needsTcxoFlag = (buildId, moduleId) => {
  const b = BUILDS[buildId], mod = MODULES[moduleId];
  if (b.pi || mod.chip !== 'SX1268' || !mod.tcxo) return false;
  const P = buildPins(b);
  return !('TCXO_OPTIONAL' in P) && !!P.SX126X_DIO3_TCXO_VOLTAGE;
};
// A build that never tells the radio chip to raise DIO2 while it transmits: every module it lists needs that (dio2Flag in BUILDS).
const DIO2_FLAG = '-D SX126X_DIO2_AS_RF_SWITCH';
const LEVEL_ORDER = { bad: 0, warn: 1, info: 2 };
function checks(buildId, moduleId, extras = new Set()) {
  const c = ctx(buildId, moduleId), { b, mod, mcu, P } = c, out = [];
  const ws = wires(buildId, moduleId, extras);
  out.push(...switchPlan(c).issues);
  if (mod.sw === 'hat') out.push({ level: 'info', text: L('The HAT plugs straight onto the Pico: nothing to wire. The list shows which Pico pins it takes.', 'HAT надевается прямо на Pico: паять ничего не нужно. В списке видно, какие выводы Pico он занимает.', 'HAT встановлюється безпосередньо на Pico: паяти нічого не треба. У списку видно, які виводи Pico він займає.') });
  if (b.dio2Flag) out.push({ level: 'warn', text: L(
    `As it stands in the firmware, this target does not let the radio chip switch the antenna to transmit through DIO2. Build it with ${DIO2_FLAG} (the command above does it); without the flag the node receives, but is heard only a few metres away.`,
    `В исходном виде эта цель прошивки не разрешает радиочипу переключать антенну на передачу через DIO2. Собирайте её с ${DIO2_FLAG} (команда выше это делает): без флага узел принимает, но его слышно лишь за несколько метров.`,
    `У вихідному вигляді ця ціль прошивки не дозволяє радіочипу перемикати антену на передачу через DIO2. Збирайте її з ${DIO2_FLAG} (команда вище це робить): без прапорця вузол приймає, але його чути лише за кілька метрів.`) });
  if ((mod.sw === 'ext' || mod.sw === 'ext_inv') && b.extNote) out.push({ level: 'warn', text: b.extNote });

  // Oscillator.
  if (mod.fam === 'sx126x') {
    if (mod.tcxo && !P.SX126X_DIO3_TCXO_VOLTAGE) out.push({ level: 'bad', text: L('The module has a TCXO, but this build does not power it from DIO3: the radio will not start.', 'У модуля TCXO, а эта сборка не питает его с DIO3: радио не запустится.', 'Модуль має TCXO, а ця збірка не живить його з DIO3: радіо не запуститься.') });
    if (!mod.tcxo && P.SX126X_DIO3_TCXO_VOLTAGE) out.push({ level: 'info', text: L('This module has a plain crystal. The build tries a TCXO first and then falls back to the crystal, so it works.', 'У этого модуля обычный кварц. Сборка сначала пробует TCXO, потом переходит на кварц, так что всё работает.', 'У цього модуля звичайний кварц. Збірка спочатку пробує TCXO, потім переходить на кварц, тож усе працює.') });
    if (needsTcxoFlag(buildId, moduleId)) out.push({ level: 'bad', text: L(
      'Known firmware bug (meshtastic/firmware#12657): on this build the SX1268 starts without its TCXO, so the radio fails with "No SX1268 radio". Build the firmware with -D TCXO_OPTIONAL (the command above does it): the SX1268 then starts with its TCXO powered from DIO3.',
      'Известная ошибка прошивки (meshtastic/firmware#12657): на этой сборке SX1268 запускается без TCXO, и радио не находится («No SX1268 radio»). Соберите прошивку с -D TCXO_OPTIONAL (команда выше это делает): тогда SX1268 запускается с TCXO, питаемым от DIO3.',
      'Відома помилка прошивки (meshtastic/firmware#12657): на цій збірці SX1268 запускається без TCXO, і радіо не вдається знайти («No SX1268 radio»). Зберіть прошивку з -D TCXO_OPTIONAL (команда вище це робить): тоді SX1268 запускається з TCXO, який живиться від DIO3.') });
  }
  if (b.pi && mod.chip !== 'SX1262' && PICONF[b.pi].lora.Module !== mod.chip.toLowerCase()) out.push({ level: 'warn', text: L(
    `In the config change the module line to Module: ${mod.chip.toLowerCase()}.`, `В конфиге замените строку модуля на Module: ${mod.chip.toLowerCase()}.`, `У конфігу замініть рядок модуля на Module: ${mod.chip.toLowerCase()}.`) });

  // Power.
  if (mod.max8) {
    if (b.caps8) out.push({ level: 'info', text: L('This build already limits the chip to 8 dBm, so the module puts out its rated 33 dBm.', 'Эта сборка уже ограничивает чип 8 дБм, и модуль выдаёт свои 33 дБм.', 'Ця збірка вже обмежує чип до 8 дБм, і модуль видає свої 33 дБм.') });
    else if (b.pi) out.push({ level: 'warn', text: L('Set SX126X_MAX_POWER: 8 under Lora: in the config (uncomment it if the line is there). The module adds about 25 dB, so 8 dBm from the chip gives its rated 33 dBm.', 'Задайте SX126X_MAX_POWER: 8 в разделе Lora: конфига (раскомментируйте строку, если она есть). Модуль добавляет около 25 дБ, так что 8 дБм с чипа дают его 33 дБм.', 'Задайте SX126X_MAX_POWER: 8 у розділі Lora: конфігу (розкоментуйте рядок, якщо він є). Модуль додає близько 25 дБ, тож 8 дБм із чипа дають його 33 дБм.') });
    else out.push({ level: 'bad', text: L('This build does not cap the chip for the M33S: from its first transmission it drives up to 22 dBm into an amplifier made for about 8 dBm, which can damage it. Build the firmware with -D EBYTE_E22_900M33S (the command above does it): that caps the chip at 8 dBm and sets the 25 dB gain. A TX power setting in the app is not enough on its own, because the node transmits as soon as you pick the region.', 'Эта сборка не ограничивает чип для M33S: с первой же передачи он подаёт до 22 дБм на усилитель, рассчитанный примерно на 8 дБм, и может его повредить. Соберите прошивку с -D EBYTE_E22_900M33S (команда выше это делает): так чип ограничен 8 дБм и задано усиление 25 дБ. Одной настройки мощности в приложении мало: узел начинает передавать сразу после выбора региона.', 'Ця збірка не обмежує чип для M33S: з першої ж передачі він подає до 22 дБм на підсилювач, розрахований приблизно на 8 дБм, і може його пошкодити. Зберіть прошивку з -D EBYTE_E22_900M33S (команда вище це робить): так чип обмежено до 8 дБм і задано підсилення 25 дБ. Одного налаштування потужності в застосунку замало: вузол починає передавати одразу після вибору регіону.') });
  }
  if (mod.hi) {
    out.push({ level: 'info', text: L('Put a 100 µF capacitor across VCC and GND right at the module: transmit draws large current pulses.', 'Поставьте конденсатор 100 мкФ между VCC и GND прямо у модуля: при передаче идут большие броски тока.', 'Поставте конденсатор 100 мкФ між VCC і GND біля самого модуля: під час передачі бувають великі кидки струму.') });
    const src = ws.find(w => w.sig === 'VCC').src;
    if (src === 'v3') out.push({ level: 'warn', text: L('This board has no 5 V or battery pin to spare, so the 1 W module runs from 3.3 V: it works at reduced power, and only if the board\'s 3.3 V regulator keeps up with the transmit current. For full power feed the module\'s VCC from its own 5 V supply and join the grounds.', 'На этой плате нет свободного вывода 5 В или аккумулятора, поэтому модуль на 1 Вт питается от 3,3 В: он работает на пониженной мощности и только если стабилизатор 3,3 В платы выдерживает ток передачи. Для полной мощности подайте на VCC модуля отдельные 5 В и соедините земли.', 'На цій платі немає вільного виводу 5 В або акумулятора, тому модуль на 1 Вт живиться від 3,3 В: він працює на зниженій потужності й лише якщо стабілізатор 3,3 В плати витримує струм передачі. Для повної потужності подайте на VCC модуля окремі 5 В і з’єднайте землі.') });
    if (src === 'batt') out.push({ level: 'info', text: L('From a 4.2 V Li-ion cell the module tops out around 26–27 dBm; full power needs 5–5.5 V.', 'От Li-ion 4,2 В модуль выдаёт около 26–27 дБм; полная мощность — при 5–5,5 В.', 'Від Li-ion 4,2 В модуль видає близько 26–27 дБм; повна потужність — при 5–5,5 В.') });
  }
  if (/^4[13]0/.test(mod.band)) out.push({ level: 'info', text: L('433 MHz module: pick a 433 MHz region in the app, for example EU_433 or UA_433.', 'Модуль на 433 МГц: выберите в приложении регион 433 МГц, например EU_433 или UA_433.', 'Модуль на 433 МГц: виберіть у застосунку регіон 433 МГц, наприклад EU_433 або UA_433.') });

  // Board pins with a catch, and pins used twice.
  const used = new Map();
  for (const w of ws) if (isPin(w.pin) && !(w.optional && w.to === '—')) used.set(w.pin, [...(used.get(w.pin) || []), w.sig]);
  for (const wn of mcu.warn || []) if (wn.pins.some(p => used.has(p))) out.push({ level: 'warn', text: wn.text });
  for (const [pin, sigs] of used) {
    if (sigs.length < 2) continue;
    const p = c.lab(pin), at = l => (typeof p === 'string' ? p : p[l]);
    out.push({ level: 'warn', text: L(`${sigs.join(' and ')} share ${at('en')}.`, `${sigs.join(' и ')} на одном выводе ${at('ru')}.`, `${sigs.join(' і ')} на одному виводі ${at('uk')}.`) });
  }

  for (const n of [...(mod.warns || []), ...(b.warns || [])]) out.push({ level: 'warn', text: n });
  for (const n of [...(mod.notes || []), ...(b.notes || [])]) out.push({ level: 'info', text: n });
  return out.sort((a, z) => LEVEL_ORDER[a.level] - LEVEL_ORDER[z.level]);
}
