// What changes when a node goes from firmware 2.7 to 2.8, as an ordered plan for one node.
// Checked on 2026-12-22 against the source of v2.8.3.65961e2: src/mesh/NodeDB.cpp (node number, UA_868, the one-time switch
// of position and telemetry, file versions), src/mesh/RadioInterface.cpp (bands), src/mesh/PositionPrecision.h, src/meshUtils.cpp
// (name), and against https://meshtastic.org/blog/lets-talk-about-2-8/ and the release list.
const { T, $, $$, esc } = RH;
const L = (en, ru, uk) => ({ en, ru, uk });
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

const STABLE = '2.7.26', ALPHA = '2.8.3';
const NAME_BYTES = 24; // MAX_LONG_NAME_BYTES

const BOARDS = {
  esp32: ['ESP32', L('ESP32, S3, C3, C6', 'ESP32, S3, C3, C6', 'ESP32, S3, C3, C6')],
  nrf52: ['nRF52840', L('RAK4631, T114, T-Echo, ProMicro', 'RAK4631, T114, T-Echo, ProMicro', 'RAK4631, T114, T-Echo, ProMicro')],
  rp2040: ['RP2040 / RP2350', L('Pico, RP2040-Zero', 'Pico, RP2040-Zero', 'Pico, RP2040-Zero')],
  pi: ['Raspberry Pi', L('meshtasticd', 'meshtasticd', 'meshtasticd')],
};
const REGIONS = {
  433: ['EU_433 / UA_433', L('433 MHz', '433 МГц', '433 МГц')],
  ua868: ['UA_868', L('gone in 2.8', 'в 2.8 его нет', 'у 2.8 його немає')],
  eu868: ['EU_868', L('868 MHz', '868 МГц', '868 МГц')],
  us: ['US', L('915 MHz', '915 МГц', '915 МГц')],
  other: [L('Another region', 'Другой регион', 'Інший регіон'), L('stays as it is', 'не меняется', 'не змінюється')],
};
const VERSIONS = {
  27: ['2.7.x', L('the stable line', 'стабильная ветка', 'стабільна гілка')],
  280: ['2.8.0', L('or another withdrawn 2.8', 'или другая отозванная 2.8', 'або інша відкликана 2.8')],
};
const DEFAULTS = { b: 'esp32', r: '433', v: '27', mqtt: false, far: false, name: '' };

// ---- the long name: 24 bytes of UTF-8; what is left of a letter cut in half becomes question marks (sanitizeUtf8) ----
function clampName(name) {
  let bytes = 0, out = '', full = false;
  for (const c of String(name)) {
    const cp = c.codePointAt(0), n = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
    if (!full && bytes + n <= NAME_BYTES) out += c;
    else if (!full) { out += '?'.repeat(NAME_BYTES - bytes); full = true; }
    bytes += n;
  }
  return { bytes, over: bytes > NAME_BYTES, out };
}

// ---- the steps ----
const BACKUP = L(
  'Back up the settings: export the configuration in the phone app, or run the command below. The file holds the channel keys and the node\'s private key, so keep it to yourself.',
  'Сохраните настройки: экспортируйте конфигурацию в приложении на телефоне или выполните команду ниже. В файле лежат ключи каналов и приватный ключ узла, поэтому никому его не отправляйте.',
  'Збережіть налаштування: експортуйте конфігурацію в застосунку на телефоні або виконайте команду нижче. У файлі лежать ключі каналів і приватний ключ вузла, тому нікому його не надсилайте.');
const APPS = L(
  'Update the phone app and the command-line tool first, then the node. The developers advise this order.',
  'Сначала обновите приложение на телефоне и программу для командной строки, потом узел. Такой порядок советуют разработчики.',
  'Спершу оновіть застосунок на телефоні та програму для командного рядка, потім вузол. Такий порядок радять розробники.');
const UA868 = L(
  'Move every node of your group from UA_868 to EU_868 while they still run 2.7, the distant ones first. 2.8 has no UA_868 and switches such a node to EU_868 by itself, but the bands do not overlap: UA_868 is 868.0–868.6 MHz, EU_868 is 869.4–869.65 MHz. An updated node and a node left on UA_868 do not hear each other.',
  'Переведите все узлы группы с UA_868 на EU_868, пока на них ещё стоит 2.7, и начните с самых дальних. В 2.8 региона UA_868 нет, и такой узел сам перейдёт на EU_868, но полосы не пересекаются: UA_868 — это 868,0–868,6 МГц, EU_868 — 869,4–869,65 МГц. Обновлённый узел и узел, оставшийся на UA_868, друг друга не слышат.',
  'Переведіть усі вузли групи з UA_868 на EU_868, поки на них ще стоїть 2.7, і почніть із найдальших. У 2.8 регіону UA_868 немає, і такий вузол сам перейде на EU_868, але смуги не перетинаються: UA_868 — це 868,0–868,6 МГц, EU_868 — 869,4–869,65 МГц. Оновлений вузол і вузол, що лишився на UA_868, один одного не чують.');
const NAME = L(
  'Shorten the long name to 24 bytes, or the update cuts it off. A Latin letter takes one byte, a Cyrillic one takes two, an emoji usually four.',
  'Сократите длинное имя до 24 байт, иначе обновление его обрежет. Латинская буква занимает один байт, кириллическая — два, эмодзи обычно четыре.',
  'Скоротіть довге ім\'я до 24 байтів, інакше оновлення його обріже. Латинська літера займає один байт, кирилична — два, емодзі зазвичай чотири.');
const FAR = L(
  'Do the whole list on another node that lies on your desk, and let it run for a few days. If the update goes wrong, this node needs a cable and your hands, so do not update it over the air first.',
  'Сначала пройдите весь список на другом узле, который лежит на столе, и дайте ему поработать несколько дней. Если обновление сорвётся, к этому узлу придётся лезть с кабелем, поэтому не начинайте с обновления по воздуху.',
  'Спершу пройдіть увесь список на іншому вузлі, що лежить на столі, і дайте йому попрацювати кілька днів. Якщо оновлення зірветься, до цього вузла доведеться лізти з кабелем, тому не починайте з оновлення через ефір.');
const INSTALL = {
  esp32: L(
    'Connect the board by USB, open flasher.meshtastic.org, choose the board and 2.8.3, and press Update. Do not erase anything yet: normally the settings survive.',
    'Подключите плату по USB, откройте flasher.meshtastic.org, выберите плату и версию 2.8.3 и нажмите Update. Пока ничего не стирайте: обычно настройки сохраняются.',
    'Підключіть плату через USB, відкрийте flasher.meshtastic.org, виберіть плату й версію 2.8.3 і натисніть Update. Поки нічого не стирайте: зазвичай налаштування зберігаються.'),
  nrf52: L(
    'Press the reset button twice, and the board appears as a USB drive. Copy the 2.8.3 .uf2 file for your board onto it. Do not erase anything yet: normally the settings survive.',
    'Дважды нажмите кнопку сброса — плата появится как USB-диск. Скопируйте на него файл .uf2 версии 2.8.3 для вашей платы. Пока ничего не стирайте: обычно настройки сохраняются.',
    'Двічі натисніть кнопку скидання — плата з\'явиться як USB-диск. Скопіюйте на нього файл .uf2 версії 2.8.3 для вашої плати. Поки нічого не стирайте: зазвичай налаштування зберігаються.'),
  rp2040: L(
    'Hold BOOT while you plug the board in, and it appears as a USB drive. Copy the 2.8.3 .uf2 file for your board onto it. Do not erase anything yet: normally the settings survive.',
    'Держите BOOT, пока подключаете плату, — она появится как USB-диск. Скопируйте на него файл .uf2 версии 2.8.3 для вашей платы. Пока ничего не стирайте: обычно настройки сохраняются.',
    'Тримайте BOOT, поки підключаєте плату, — вона з\'явиться як USB-диск. Скопіюйте на нього файл .uf2 версії 2.8.3 для вашої плати. Поки нічого не стирайте: зазвичай налаштування зберігаються.'),
  pi: L(
    'Stop the meshtasticd service, copy /etc/meshtasticd and /var/lib/meshtasticd to a safe place, then install 2.8.3 the same way you installed meshtasticd, from its alpha channel, and start the service again.',
    'Остановите службу meshtasticd, скопируйте /etc/meshtasticd и /var/lib/meshtasticd в надёжное место, затем установите 2.8.3 тем же способом, каким ставили meshtasticd, но из альфа-канала, и снова запустите службу.',
    'Зупиніть службу meshtasticd, скопіюйте /etc/meshtasticd і /var/lib/meshtasticd у надійне місце, потім установіть 2.8.3 тим самим способом, яким ставили meshtasticd, але з альфа-каналу, і знову запустіть службу.'),
};
const LOOP = {
  esp32: L(
    'If the board keeps restarting, flash it again with Full Erase and Install switched on, then restore the backup. 2.8 stores its files differently, and the developers themselves advise this.',
    'Если плата перезапускается по кругу, прошейте её ещё раз с включённым пунктом Full Erase and Install и восстановите настройки из копии. В 2.8 изменился формат хранения файлов, и так советуют сами разработчики.',
    'Якщо плата перезапускається по колу, прошийте її ще раз з увімкненим пунктом Full Erase and Install і відновіть налаштування з копії. У 2.8 змінився формат зберігання файлів, і так радять самі розробники.'),
  nrf52: L(
    'If the board keeps restarting, erase it and flash it again, then restore the backup. Open INFO_UF2.TXT on the USB drive first. With a Factory-Erase line, any board takes meshtastic_factory_erase.uf2. Without it, use the erase file for exactly the SoftDevice version written there: a wrong one can damage the SoftDevice, and then only a hardware programmer helps.',
    'Если плата перезапускается по кругу, сотрите её, прошейте заново и восстановите настройки из копии. Сначала откройте INFO_UF2.TXT на USB-диске. Если там есть строка Factory-Erase, подойдёт файл meshtastic_factory_erase.uf2. Если её нет, берите файл стирания точно под указанную там версию SoftDevice: чужой может повредить SoftDevice, и тогда поможет только программатор.',
    'Якщо плата перезапускається по колу, зітріть її, прошийте заново й відновіть налаштування з копії. Спершу відкрийте INFO_UF2.TXT на USB-диску. Якщо там є рядок Factory-Erase, підійде файл meshtastic_factory_erase.uf2. Якщо його немає, беріть файл стирання точно під указану там версію SoftDevice: чужий може пошкодити SoftDevice, і тоді допоможе лише програматор.'),
  rp2040: L(
    'If the board keeps restarting, copy flash_nuke.uf2 onto the USB drive to erase it, flash 2.8.3 again and restore the backup.',
    'Если плата перезапускается по кругу, скопируйте на USB-диск flash_nuke.uf2, чтобы её стереть, снова прошейте 2.8.3 и восстановите настройки из копии.',
    'Якщо плата перезапускається по колу, скопіюйте на USB-диск flash_nuke.uf2, щоб її стерти, знову прошийте 2.8.3 і відновіть налаштування з копії.'),
  pi: L(
    'If the service keeps restarting, stop it, move the contents of /var/lib/meshtasticd aside, start it again and restore the backup.',
    'Если служба перезапускается по кругу, остановите её, уберите содержимое /var/lib/meshtasticd в другую папку, снова запустите и восстановите настройки из копии.',
    'Якщо служба перезапускається по колу, зупиніть її, приберіть вміст /var/lib/meshtasticd в іншу теку, знову запустіть і відновіть налаштування з копії.'),
};
const BACK = L(
  'We have not tried going back to 2.7. Expect to erase the node completely and restore it from the backup.',
  'Возврат на 2.7 мы не проверяли. Рассчитывайте, что узел придётся полностью стереть и восстановить из копии.',
  'Повернення на 2.7 ми не перевіряли. Розраховуйте, що вузол доведеться повністю стерти й відновити з копії.');
const REGION = {
  433: L('Check the region. EU_433 and UA_433 are both still there, with the same frequencies.',
    'Проверьте регион. EU_433 и UA_433 остались, частоты у них прежние.',
    'Перевірте регіон. EU_433 і UA_433 залишилися, частоти в них ті самі.'),
  ua868: L('Check the region: it must now be EU_868. The limits differ too: UA_868 allowed 14 dBm and 1 % of air time, EU_868 allows 27 dBm and 10 %.',
    'Проверьте регион: теперь должен стоять EU_868. Отличаются и пределы: в UA_868 было 14 дБм и 1 % времени в эфире, в EU_868 — 27 дБм и 10 %.',
    'Перевірте регіон: тепер має стояти EU_868. Відрізняються й межі: в UA_868 було 14 дБм і 1 % часу в ефірі, в EU_868 — 27 дБм і 10 %.'),
  eu868: L('Check the region. EU_868 keeps its frequency and limits.',
    'Проверьте регион. У EU_868 частота и пределы прежние.',
    'Перевірте регіон. У EU_868 частота й межі ті самі.'),
  us: L('Check the preset. The update leaves it alone: Long Turbo is the default only when US is chosen for the first time. If you erased the node, choose your mesh\'s preset again.',
    'Проверьте пресет. Обновление его не меняет: Long Turbo ставится, только когда US выбирают впервые. Если вы стирали узел, снова выберите пресет своей сети.',
    'Перевірте пресет. Оновлення його не змінює: Long Turbo ставиться, лише коли US обирають уперше. Якщо ви стирали вузол, знову виберіть пресет своєї мережі.'),
  other: L('Check the region and the preset. The update does not change them.',
    'Проверьте регион и пресет. Обновление их не меняет.',
    'Перевірте регіон і пресет. Оновлення їх не змінює.'),
};
const NUMBER = L(
  'The node has a new number: 2.8 works it out from the public key, no longer from the hardware address. Others see a new node next to the old entry, which disappears with time. Ask those who marked it as a favourite to mark it again.',
  'У узла новый номер: 2.8 вычисляет его из публичного ключа, а не из аппаратного адреса. Другие видят новый узел рядом со старой записью, которая со временем исчезнет. Попросите тех, кто держал его в избранном, отметить его заново.',
  'У вузла новий номер: 2.8 обчислює його з публічного ключа, а не з апаратної адреси. Інші бачать новий вузол поряд зі старим записом, який із часом зникне. Попросіть тих, хто тримав його в обраному, позначити його знову.');
const MQTT = L(
  'Put the new number into everything that used the old one: MQTT topic filters, Home Assistant entities, dashboards, scripts.',
  'Впишите новый номер везде, где стоял старый: в фильтрах топиков MQTT, сущностях Home Assistant, панелях и скриптах.',
  'Впишіть новий номер усюди, де стояв старий: у фільтрах топіків MQTT, сутностях Home Assistant, панелях і скриптах.');
const TELEMETRY = L(
  'Telemetry is off, on private channels too: battery, environment, air quality and power. If someone needs it, turn on Device telemetry in the telemetry settings, and the sensors one by one.',
  'Телеметрия выключена, в том числе на приватных каналах: батарея, датчики среды, качество воздуха и питание. Если она кому-то нужна, включите Device telemetry в настройках телеметрии, а датчики — каждый отдельно.',
  'Телеметрію вимкнено, зокрема й на приватних каналах: батарея, датчики середовища, якість повітря та живлення. Якщо вона комусь потрібна, увімкніть Device telemetry в налаштуваннях телеметрії, а датчики — кожен окремо.');
const POSITION = L(
  'Position is off on every public channel; a private channel keeps its setting. To share it publicly again, turn it on for that channel. On a public channel 2.8 never sends it finer than about 700 m. The command is for channel 0.',
  'Позиция выключена на всех публичных каналах, а у приватного настройка остаётся прежней. Чтобы снова показывать её публично, включите её у нужного канала. На публичном канале 2.8 не передаёт её точнее чем примерно до 700 м. Команда написана для канала 0.',
  'Позицію вимкнено на всіх публічних каналах, а в приватного налаштування лишається тим самим. Щоб знову показувати її публічно, увімкніть її для потрібного каналу. На публічному каналі 2.8 не передає її точніше ніж приблизно до 700 м. Команду написано для каналу 0.');
const TEST = L(
  'Exchange a message with a neighbour on 2.7, both ways. The two versions understand each other.',
  'Обменяйтесь сообщениями с соседом на 2.7 в обе стороны. Эти версии понимают друг друга.',
  'Обміняйтеся повідомленнями із сусідом на 2.7 в обидва боки. Ці версії розуміють одна одну.');

const VERDICT = {
  withdrawn: { sev: 'bad',
    h: L('Replace this build now', 'Замените эту сборку сейчас', 'Замініть цю збірку зараз'),
    text: L('2.8.0 was withdrawn because of a fault in packet signing: signed broadcasts do not pass between it and later 2.8 builds. The first 2.8.2 (4c89b69) was withdrawn too. Install 2.8.3.',
      'Версию 2.8.0 отозвали из-за ошибки в подписи пакетов: подписанные широковещательные пакеты не проходят между ней и более поздними 2.8. Первую 2.8.2 (4c89b69) тоже отозвали. Установите 2.8.3.',
      'Версію 2.8.0 відкликали через помилку в підписі пакетів: підписані широкомовні пакети не проходять між нею та пізнішими 2.8. Першу 2.8.2 (4c89b69) теж відкликали. Установіть 2.8.3.') },
  far: { sev: 'warn',
    h: L('Leave this node on 2.7 for now', 'Пока оставьте этот узел на 2.7', 'Поки залиште цей вузол на 2.7'),
    text: L('2.8.3 is still an alpha, and some nodes need a cable and a full erase after the update. 2.7.26 is the latest stable version, and it works together with 2.8.',
      'Версия 2.8.3 — всё ещё альфа, и после обновления некоторым узлам нужны кабель и полное стирание. Последняя стабильная версия — 2.7.26, и она работает вместе с 2.8.',
      'Версія 2.8.3 — досі альфа, і після оновлення деяким вузлам потрібні кабель і повне стирання. Остання стабільна версія — 2.7.26, і вона працює разом із 2.8.') },
  wait: { sev: 'warn',
    h: L('No hurry: you can wait', 'Спешить некуда: можно подождать', 'Поспішати нікуди: можна почекати'),
    text: L('2.8.3 is still an alpha; 2.7.26 is the latest stable version, and the two work together. If you want 2.8 now, go through the list in this order.',
      'Версия 2.8.3 — всё ещё альфа. Последняя стабильная — 2.7.26, и они работают вместе. Если 2.8 нужна уже сейчас, идите по списку в этом порядке.',
      'Версія 2.8.3 — досі альфа. Остання стабільна — 2.7.26, і вони працюють разом. Якщо 2.8 потрібна вже зараз, ідіть за списком у цьому порядку.') },
};

function plan(s) {
  const from27 = s.v === '27', st = (id, text, code) => (code ? { id, text, code } : { id, text });
  const before = [st('backup', BACKUP, 'meshtastic --export-config > node.yaml')];
  if (s.far) before.push(st('far', FAR));
  before.push(st('apps', APPS));
  if (from27 && s.r === 'ua868') before.push(st('ua868', UA868));
  if (clampName(s.name).over) before.push(st('name', NAME));
  const flash = [st('install', INSTALL[s.b]), st('loop', LOOP[s.b], 'meshtastic --configure node.yaml')];
  if (from27) flash.push(st('back', BACK));
  const after = [st('region', REGION[s.r])];
  if (from27) {
    after.push(st('number', NUMBER));
    if (s.mqtt) after.push(st('mqtt', MQTT));
    after.push(st('telemetry', TELEMETRY, 'meshtastic --set telemetry.device_telemetry_enabled true'),
      st('position', POSITION, 'meshtastic --ch-index 0 --ch-set module_settings.position_precision 13'));
  }
  after.push(st('test', TEST));
  return { verdict: VERDICT[!from27 ? 'withdrawn' : s.far ? 'far' : 'wait'], before, flash, after };
}

// ---- the address keeps the choices; the node's name stays out of it ----
function readState(hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, '')), pick = (o, k) => (own(o, q.get(k)) ? q.get(k) : DEFAULTS[k]);
  return { ...DEFAULTS, b: pick(BOARDS, 'b'), r: pick(REGIONS, 'r'), v: pick(VERSIONS, 'v'), mqtt: q.get('mqtt') === '1', far: q.get('far') === '1' };
}
function stateHash(s) {
  const q = new URLSearchParams();
  q.set('b', s.b); q.set('r', s.r);
  if (s.v !== DEFAULTS.v) q.set('v', s.v);
  for (const k of ['mqtt', 'far']) if (s[k]) q.set(k, '1');
  return q.toString();
}
