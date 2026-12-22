"use strict";
{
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
  eu433: ['EU_433', L('433 MHz', '433 МГц', '433 МГц')],
  ua433: ['UA_433', L('frequency may move', 'частота может сместиться', 'частота може зміститися')],
  ua868: ['UA_868', L('gone in 2.8', 'в 2.8 его нет', 'у 2.8 його немає')],
  eu868: ['EU_868', L('868 MHz', '868 МГц', '868 МГц')],
  us: ['US', L('915 MHz', '915 МГц', '915 МГц')],
  other: [L('Another region', 'Другой регион', 'Інший регіон'), L('check its frequency', 'проверьте частоту', 'перевірте частоту')],
};
const VERSIONS = {
  27: ['2.7.x', L('the stable line', 'стабильная ветка', 'стабільна гілка')],
  280: ['2.8.0', L('or another withdrawn 2.8', 'или другая отозванная 2.8', 'або інша відкликана 2.8')],
};
// Regions whose band 2.8 splits into another number of slots: 2.7 rounds the count down (v2.7.26 RadioInterface.cpp:846), 2.8 to
// the nearest (v2.8.3 :1452). With automatic slot choice the same channel name then lands on another frequency.
const MOVED = ['UA_433', 'ANZ_433', 'KZ_433', 'PH_433', 'PH_868', 'LORA_24'];
const DEFAULTS = { b: 'esp32', r: 'eu433', v: '27', mqtt: false, far: false, name: '' };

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
const SLOT_LINK = r => ({ href: '../meshtastic-channel-calculator/' + (r === 'ua433' ? '#r=UA_433' : ''),
  text: L('Find the slot in the channel calculator', 'Найти слот в калькуляторе канала', 'Знайти слот у калькуляторі каналу') });
const SLOT = {
  ua433: L(
    'Pin the frequency slot on every node of the group. 2.7 splits UA_433 into 6 slots at the LongFast width, 2.8 into 7, so with automatic choice a channel with its own name, or a preset other than LongFast, usually lands on another frequency, and an updated node no longer hears its neighbours on 2.7. The command shows the current setting: 0 means automatic. In that case take the 2.7 slot from the channel calculator and set it on all nodes. A slot that is already pinned, as in the national network, stays where it is.',
    'Закрепите частотный слот на каждом узле группы. 2.7 делит UA_433 на 6 слотов при ширине LongFast, а 2.8 — на 7. Поэтому при автоматическом выборе канал со своим именем или пресет, отличный от LongFast, обычно попадает на другую частоту, и обновлённый узел перестаёт слышать соседей на 2.7. Команда покажет текущую настройку: 0 значит «автоматически». Тогда возьмите слот для 2.7 из калькулятора канала и задайте его на всех узлах. Уже закреплённый слот, как в национальной сети, остаётся на месте.',
    'Закріпіть частотний слот на кожному вузлі групи. 2.7 ділить UA_433 на 6 слотів за ширини LongFast, а 2.8 — на 7. Тому за автоматичного вибору канал із власною назвою або пресет, відмінний від LongFast, зазвичай потрапляє на іншу частоту, і оновлений вузол перестає чути сусідів на 2.7. Команда покаже поточне налаштування: 0 означає «автоматично». Тоді візьміть слот для 2.7 з калькулятора каналу й задайте його на всіх вузлах. Уже закріплений слот, як у національній мережі, залишається на місці.'),
  other: L(
    'In ANZ_433, KZ_433, PH_433, PH_868 and LORA_24, pin the frequency slot on every node of the group. 2.8 splits these bands into another number of slots, so with automatic choice a node can move to another frequency and stop hearing its neighbours on 2.7. The command shows the current setting: 0 means automatic. In that case take the 2.7 slot from the channel calculator. The other regions keep their frequencies.',
    'В регионах ANZ_433, KZ_433, PH_433, PH_868 и LORA_24 закрепите частотный слот на каждом узле группы. 2.8 делит эти полосы на другое число слотов, поэтому при автоматическом выборе узел может уйти на другую частоту и перестать слышать соседей на 2.7. Команда покажет текущую настройку: 0 значит «автоматически». Тогда возьмите слот для 2.7 из калькулятора канала. В остальных регионах частоты прежние.',
    'У регіонах ANZ_433, KZ_433, PH_433, PH_868 і LORA_24 закріпіть частотний слот на кожному вузлі групи. 2.8 ділить ці смуги на іншу кількість слотів, тому за автоматичного вибору вузол може перейти на іншу частоту й перестати чути сусідів на 2.7. Команда покаже поточне налаштування: 0 означає «автоматично». Тоді візьміть слот для 2.7 з калькулятора каналу. В інших регіонах частоти ті самі.'),
};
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
  eu433: L('Check the region. EU_433 is still there, with the same frequencies.',
    'Проверьте регион. EU_433 остался, частоты у него прежние.',
    'Перевірте регіон. EU_433 залишився, частоти в нього ті самі.'),
  ua433: L('Check the region and the frequency slot: UA_433 and the slot you pinned must both be there. The start-up log shows the frequency in the line with “Radio freq”.',
    'Проверьте регион и частотный слот: должны стоять UA_433 и слот, который вы закрепили. Частота видна в логе запуска, в строке с «Radio freq».',
    'Перевірте регіон і частотний слот: мають стояти UA_433 і слот, який ви закріпили. Частоту видно в журналі запуску, у рядку з «Radio freq».'),
  ua868: L('Check the region: it must now be EU_868. The limits differ too: UA_868 allowed 14 dBm and 1 % of air time, EU_868 allows 27 dBm and 10 %.',
    'Проверьте регион: теперь должен стоять EU_868. Отличаются и пределы: в UA_868 было 14 дБм и 1 % времени в эфире, в EU_868 — 27 дБм и 10 %.',
    'Перевірте регіон: тепер має стояти EU_868. Відрізняються й межі: в UA_868 було 14 дБм і 1 % часу в ефірі, в EU_868 — 27 дБм і 10 %.'),
  eu868: L('Check the region. EU_868 keeps its frequency and limits.',
    'Проверьте регион. У EU_868 частота и пределы прежние.',
    'Перевірте регіон. У EU_868 частота й межі ті самі.'),
  us: L('Check the preset. The update leaves it alone: Long Turbo is the default only when US is chosen for the first time. If you erased the node, choose your mesh\'s preset again.',
    'Проверьте пресет. Обновление его не меняет: Long Turbo ставится, только когда US выбирают впервые. Если вы стирали узел, снова выберите пресет своей сети.',
    'Перевірте пресет. Оновлення його не змінює: Long Turbo ставиться, лише коли US обирають уперше. Якщо ви стирали вузол, знову виберіть пресет своєї мережі.'),
  other: L('Check the region, the preset and the frequency slot. The start-up log shows the frequency in the line with “Radio freq”: it must be the one your neighbours use.',
    'Проверьте регион, пресет и частотный слот. Частота видна в логе запуска, в строке с «Radio freq»: она должна быть той же, что у соседей.',
    'Перевірте регіон, пресет і частотний слот. Частоту видно в журналі запуску, у рядку з «Radio freq»: вона має бути тією самою, що в сусідів.'),
};
const NUMBER = L(
  'The node has a new number: 2.8 works it out from the public key, no longer from the hardware address. Others see a new node next to the old entry, which disappears with time. Ask those who marked it as a favourite to mark it again.',
  'У узла новый номер: 2.8 вычисляет его из публичного ключа, а не из аппаратного адреса. Другие видят новый узел рядом со старой записью, которая со временем исчезнет. Попросите тех, кто держал его в избранном, отметить его заново.',
  'У вузла новий номер: 2.8 обчислює його з публічного ключа, а не з апаратної адреси. Інші бачать новий вузол поряд зі старим записом, який із часом зникне. Попросіть тих, хто тримав його в обраному, позначити його знову.');
const MQTT = L(
  'Put the new number into everything that used the old one: MQTT topic filters, Home Assistant entities, dashboards, scripts. If the node reports to the public MQTT map, the update has also taken its location out of that report.',
  'Впишите новый номер везде, где стоял старый: в фильтрах топиков MQTT, сущностях Home Assistant, панелях и скриптах. Если узел отправляет данные на публичную карту MQTT, обновление убрало из них и его координаты.',
  'Впишіть новий номер усюди, де стояв старий: у фільтрах топіків MQTT, сутностях Home Assistant, панелях і скриптах. Якщо вузол надсилає дані на публічну карту MQTT, оновлення прибрало з них і його координати.');
const TELEMETRY = L(
  'Telemetry is off, on private channels too: battery, environment, air quality, power and health. If someone needs it, turn on Device telemetry in the telemetry settings, and the sensors one by one. If you erased the node and restored a backup, the old settings are back: check them yourself.',
  'Телеметрия выключена, в том числе на приватных каналах: батарея, датчики среды, качество воздуха, питание и датчики здоровья. Если она кому-то нужна, включите Device telemetry в настройках телеметрии, а датчики — каждый отдельно. Если вы стирали узел и восстановили его из копии, вернулись старые настройки: проверьте их сами.',
  'Телеметрію вимкнено, зокрема й на приватних каналах: батарея, датчики середовища, якість повітря, живлення та датчики здоров\'я. Якщо вона комусь потрібна, увімкніть Device telemetry в налаштуваннях телеметрії, а датчики — кожен окремо. Якщо ви стирали вузол і відновили його з копії, повернулися старі налаштування: перевірте їх самі.');
const POSITION = L(
  'Position is off on every public channel; a private channel keeps its setting. To share it publicly again, turn it on for that channel. On a public channel 2.8 never sends it finer than about 700 m. A restored backup can turn it on again, so check it yourself. The command is for channel 0.',
  'Позиция выключена на всех публичных каналах, а у приватного настройка остаётся прежней. Чтобы снова показывать её публично, включите её у нужного канала. На публичном канале 2.8 не передаёт её точнее чем примерно до 700 м. Восстановление из копии может снова её включить, поэтому проверьте сами. Команда написана для канала 0.',
  'Позицію вимкнено на всіх публічних каналах, а в приватного налаштування лишається тим самим. Щоб знову показувати її публічно, увімкніть її для потрібного каналу. На публічному каналі 2.8 не передає її точніше ніж приблизно до 700 м. Відновлення з копії може знову її ввімкнути, тож перевірте самі. Команду написано для каналу 0.');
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
  const before = [];
  if (s.far) before.push(st('far', FAR));
  before.push(st('apps', APPS));
  if (from27 && s.r === 'ua868') before.push(st('ua868', UA868));
  if (from27 && own(SLOT, s.r)) before.push({ ...st('slot', SLOT[s.r], 'meshtastic --get lora.channel_num'), link: SLOT_LINK(s.r) });
  if (clampName(s.name).over) before.push(st('name', NAME));
  // Last, so that the copy holds the new region, slot and name: after an erase 2.8 refuses a LoRa section that says UA_868.
  before.push(st('backup', BACKUP, 'meshtastic --export-config > node.yaml'));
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

// ---- the page ----
const UI = {
  q1: L('What is on the node now', 'Что стоит на узле сейчас', 'Що стоїть на вузлі зараз'),
  q2: L('Board', 'Плата', 'Плата'),
  q3: L('Region', 'Регион', 'Регіон'),
  q4: L('About this node', 'Про этот узел', 'Про цей вузол'),
  mqtt: L('MQTT or Home Assistant', 'MQTT или Home Assistant', 'MQTT або Home Assistant'),
  far: L('Hard to reach: roof, mast', 'Трудно достать: крыша, мачта', 'Важко дістати: дах, щогла'),
  nameL: L('Long name of the node', 'Длинное имя узла', 'Довге ім\'я вузла'),
  nameH: L('2.8 allows 24 bytes. The name stays on this page: it is not sent and not put into the link.', 'В 2.8 на имя отведено 24 байта. Имя остаётся на этой странице: оно никуда не отправляется и не попадает в ссылку.', 'У 2.8 на ім\'я відведено 24 байти. Ім\'я залишається на цій сторінці: воно нікуди не надсилається й не потрапляє в посилання.'),
  kicker: L('Checked on 22 December 2026', 'Проверено 22 декабря 2026 года', 'Перевірено 22 грудня 2026 року'),
  beforeH: L('Before the update', 'До обновления', 'До оновлення'),
  flashH: L('The update', 'Обновление', 'Оновлення'),
  afterH: L('After the update', 'После обновления', 'Після оновлення'),
  moreH: L('What else is different', 'Что ещё изменилось', 'Що ще змінилося'),
  print: L('Print', 'Распечатать', 'Роздрукувати'),
  more1: L('Signatures: 2.8.0 and 2.8.1 signed broadcasts by default. Since 2.8.2 the default setting, Compatible, no longer signs, but still checks signatures it receives.',
    'Подписи: 2.8.0 и 2.8.1 по умолчанию подписывали широковещательные пакеты. Начиная с 2.8.2 режим по умолчанию, Compatible, ничего не подписывает, но полученные подписи проверяет.',
    'Підписи: 2.8.0 і 2.8.1 типово підписували широкомовні пакети. Починаючи з 2.8.2 типовий режим, Compatible, нічого не підписує, але отримані підписи перевіряє.'),
  more2: L('Very old neighbours: packets from firmware before 2.3 are no longer passed on.',
    'Очень старые соседи: пакеты от прошивок старше 2.3 больше не пересылаются.',
    'Дуже старі сусіди: пакети від прошивок, старших за 2.3, більше не пересилаються.'),
  more3: L('New presets: Lite, Narrow and Tiny, each Fast and Slow, and a working Medium Turbo. 2.7 does not know Lite, Narrow and Tiny.',
    'Появились пресеты Lite, Narrow и Tiny, каждый в вариантах Fast и Slow, и заработал Medium Turbo. Прошивка 2.7 пресетов Lite, Narrow и Tiny не знает.',
    'З\'явилися пресети Lite, Narrow і Tiny, кожен у варіантах Fast і Slow, і запрацював Medium Turbo. Прошивка 2.7 пресетів Lite, Narrow і Tiny не знає.'),
  more4: L('Boards with the nRF52832 chip have no 2.8 firmware. nRF52840 boards do.',
    'Для плат на чипе nRF52832 прошивки 2.8 нет. Для nRF52840 она есть.',
    'Для плат на чипі nRF52832 прошивки 2.8 немає. Для nRF52840 вона є.'),
  src: L('The steps follow the Meshtastic firmware source of 2.8.3 (src/mesh/NodeDB.cpp, src/mesh/RadioInterface.cpp) and the project\'s own post about 2.8. Our own nodes run 2.8, but we have not done the move from 2.7 ourselves.',
    'Шаги взяты из исходников Meshtastic 2.8.3 (src/mesh/NodeDB.cpp, src/mesh/RadioInterface.cpp) и из статьи разработчиков о 2.8. Наши узлы работают на 2.8, но сам переход с 2.7 мы не проверяли.',
    'Кроки взято з вихідного коду Meshtastic 2.8.3 (src/mesh/NodeDB.cpp, src/mesh/RadioInterface.cpp) і зі статті розробників про 2.8. Наші вузли працюють на 2.8, але сам перехід із 2.7 ми не перевіряли.'),
  l1: L('Let\'s talk about 2.8: the post on meshtastic.org', 'Статья о 2.8 на meshtastic.org (на английском)', 'Стаття про 2.8 на meshtastic.org (англійською)'),
  l2: L('Firmware releases on GitHub', 'Релизы прошивки на GitHub', 'Релізи прошивки на GitHub'),
  l3: L('How to erase nRF52 and RP2040 boards', 'Как стереть платы nRF52 и RP2040 (на английском)', 'Як стерти плати nRF52 і RP2040 (англійською)'),
  l4: L('The radio does not start? Boot log doctor', 'Радио не запускается? Разбор лога загрузки', 'Радіо не запускається? Розбір журналу завантаження'),
};
const nameText = n => (n.over
  ? L(`${n.bytes} of 24 bytes: too long. 2.8 would leave “${n.out}”.`, `${n.bytes} из 24 байт: слишком длинное. В 2.8 останется «${n.out}».`, `${n.bytes} із 24 байтів: задовге. У 2.8 залишиться «${n.out}».`)
  : L(`${n.bytes} of 24 bytes: it fits.`, `${n.bytes} из 24 байт: помещается.`, `${n.bytes} із 24 байтів: вміщується.`));

let S = readState(location.hash);
const GROUPS = [['ver', VERSIONS, 'v'], ['board', BOARDS, 'b'], ['region', REGIONS, 'r']];

function options() {
  for (const [id, set, key] of GROUPS) {
    $('#' + id).innerHTML = Object.keys(set).map(k => `<button type="button" class="opt" role="radio" data-v="${k}" aria-checked="${S[key] === k}" tabindex="${S[key] === k ? 0 : -1}"><b>${esc(T(set[k][0]))}</b><small>${esc(T(set[k][1]))}</small></button>`).join('');
  }
  for (const k of ['mqtt', 'far']) $('#' + k).checked = S[k];
}
const list = steps => steps.map(s => `<li>${esc(T(s.text))}${s.code ? `<pre><code>${esc(s.code)}</code></pre>` : ''}${s.link ? `<p><a href="${esc(s.link.href)}">${esc(T(s.link.text))}</a></p>` : ''}</li>`).join('');
function render() {
  const p = plan(S);
  $('#out').className = 'panel up-' + p.verdict.sev;
  $('#verdict').textContent = T(p.verdict.h);
  $('#lede').textContent = T(p.verdict.text);
  for (const k of ['before', 'flash', 'after']) $('#' + k).innerHTML = list(p[k]);
  $('#nameOut').textContent = S.name ? T(nameText(clampName(S.name))) : '';
}
function save() { try { history.replaceState(null, '', '#' + stateHash(S)); } catch (e) { /* too many changes in a row: the next one saves */ } }
function pick(key, v) { S = { ...S, [key]: v }; options(); render(); save(); }

for (const [id, set, key] of GROUPS) {
  $('#' + id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { pick(key, b.dataset.v); $(`#${id} [data-v="${b.dataset.v}"]`).focus(); } });
  $('#' + id).addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const ks = Object.keys(set), v = ks[(ks.indexOf(S[key]) + step + ks.length) % ks.length];
    pick(key, v); $(`#${id} [data-v="${v}"]`).focus();
  });
}
for (const k of ['mqtt', 'far']) $('#' + k).addEventListener('change', e => pick(k, e.target.checked));
$('#name').addEventListener('input', e => { S = { ...S, name: e.target.value }; render(); });
$('#print').addEventListener('click', () => window.print());
addEventListener('hashchange', () => { S = { ...readState(location.hash), name: S.name }; options(); render(); });
RH.onLang(() => { RH.applyDict(UI); options(); render(); });
RH.applyDict(UI); options(); render();

}
