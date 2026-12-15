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
