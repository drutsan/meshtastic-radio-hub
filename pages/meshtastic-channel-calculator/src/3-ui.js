// Channel calculator page
const { T, $, $$, esc, fmt } = RH;
const MHZ = L('MHz', 'МГц', 'МГц');
const D = {
  setH: L('Your settings', 'Ваши настройки', 'Ваші налаштування'),
  fw: L('Firmware', 'Прошивка', 'Прошивка'), fw28: L('2.8 (alpha builds only)', '2.8 (только альфа-сборки)', '2.8 (лише альфа-збірки)'), fw27: L('2.7.x (stable)', '2.7.x (стабильная)', '2.7.x (стабільна)'),
  region: L('Region', 'Регион', 'Регіон'), preset: L('Modem preset', 'Пресет модема', 'Пресет модема'),
  pcr: L('Coding rate', 'Скорость кодирования', 'Швидкість кодування'),
  bw: L('Bandwidth, kHz', 'Полоса, кГц', 'Смуга, кГц'), sf: L('Spreading factor', 'Коэффициент расширения (SF)', 'Коефіцієнт розширення (SF)'), cr: L('Coding rate 4/x', 'Скорость кодирования 4/x', 'Швидкість кодування 4/x'),
  name: L('Primary channel name', 'Имя основного канала', 'Назва основного каналу'),
  nameHint: L("Leave empty for the default channel. Only the primary channel's name can move the frequency.", 'Оставьте пустым для канала по умолчанию. Частоту может сдвинуть только имя основного канала.', 'Залиште порожнім для каналу за замовчуванням. Частоту може зсунути лише назва основного каналу.'),
  msg: L('Message to time', 'Сообщение для расчёта', 'Повідомлення для розрахунку'),
  pki: L('Direct message with public-key encryption (+12 bytes)', 'Личное сообщение с шифрованием по открытому ключу (+12 байт)', 'Особисте повідомлення з шифруванням відкритим ключем (+12 байтів)'),
  sig: L('Signed broadcast: firmware 2.8 (alpha), signature policy Balanced or Strict (+66 bytes)', 'Подписанное сообщение в канал: прошивка 2.8 (альфа), политика подписи Balanced или Strict (+66 байт)', 'Підписане повідомлення в канал: прошивка 2.8 (альфа), політика підпису Balanced або Strict (+66 байтів)'),
  adv: L('Pinned slot and frequency override', 'Закреплённый слот и своя частота', 'Закріплений слот і власна частота'),
  slotIn: L('Frequency slot (0 = chosen from the name)', 'Частотный слот (0 = по имени канала)', 'Частотний слот (0 = за назвою каналу)'),
  ovr: L('Override frequency, MHz (0 = off)', 'Своя частота, МГц (0 = нет)', 'Власна частота, МГц (0 = немає)'),
  off: L('Frequency offset, MHz', 'Сдвиг частоты, МГц', 'Зсув частоти, МГц'),
  offHint: L('Corrects a crystal that is off frequency. Usually 0.', 'Поправка на неточный кварц. Обычно 0.', 'Поправка на неточний кварц. Зазвичай 0.'),
  reset: L('Reset to defaults', 'Сбросить', 'Скинути'),
  freqH: L('Frequency', 'Частота', 'Частота'), airH: L('Time on air', 'Время в эфире', 'Час в ефірі'),
  tblH: L('Presets', 'Пресеты', 'Пресети'), // render() adds the region
  tblHint: L('Every preset this region allows, for the message and channel name above. Lower data rates reach further but hold the channel longer.', 'Все пресеты, доступные в регионе, для сообщения и имени канала выше. Чем ниже скорость, тем дальше связь, но тем дольше занят эфир.', 'Усі пресети, доступні в регіоні, для повідомлення й назви каналу вище. Що нижча швидкість, то далі зв’язок, але то довше зайнятий ефір.'),
  linkH: L('Check a channel link', 'Проверить ссылку канала', 'Перевірити посилання каналу'),
  linkHint: L("Paste a link from the app's QR code or Share button; it starts with https://meshtastic.org/e/. Add a second link to compare two nodes. Links stay on this page: they are not saved or sent anywhere.", 'Вставьте ссылку из QR-кода или кнопки «Поделиться» в приложении; она начинается с https://meshtastic.org/e/. Добавьте вторую ссылку, чтобы сравнить два узла. Ссылки остаются на этой странице: они нигде не сохраняются и никуда не отправляются.', 'Вставте посилання з QR-коду або кнопки «Поділитися» в застосунку; воно починається з https://meshtastic.org/e/. Додайте друге посилання, щоб порівняти два вузли. Посилання залишаються на цій сторінці: вони ніде не зберігаються й нікуди не надсилаються.'),
  linkA: L('Link A', 'Ссылка A', 'Посилання A'), linkB: L('Link B, optional', 'Ссылка B, необязательно', 'Посилання B, необов’язково'),
  linkPh: L('https://meshtastic.org/e/#…', 'https://meshtastic.org/e/#…', 'https://meshtastic.org/e/#…'),
  sample: L('Try an example', 'Показать пример', 'Показати приклад'), clearLinks: L('Clear links', 'Очистить ссылки', 'Очистити посилання'),
  ab1h: L('How the frequency is chosen', 'Как выбирается частота', 'Як вибирається частота'),
  ab1: L("The firmware divides the region's band into slots as wide as the preset's bandwidth. Unless you pin a slot, it hashes the primary channel's name (djb2) and takes the remainder by the number of slots. The default channel has no name, so the preset name, such as LongFast, is hashed instead. Rename the primary channel and the whole node moves to another frequency.", 'Прошивка делит полосу региона на слоты шириной в полосу пресета. Если слот не закреплён, она берёт хэш имени основного канала (djb2) и остаток от деления на число слотов. У канала по умолчанию имени нет, поэтому хэшируется имя пресета, например LongFast. Переименуйте основной канал, и весь узел уйдёт на другую частоту.', 'Прошивка ділить смугу регіону на слоти, ширина яких дорівнює смузі пресету. Якщо слот не закріплено, вона бере хеш назви основного каналу (djb2) і остачу від ділення на кількість слотів. Канал за замовчуванням не має назви, тому хешується назва пресету, наприклад LongFast. Перейменуйте основний канал, і весь вузол перейде на іншу частоту.'),
  ab2h: L('Sources', 'Источники', 'Джерела'),
  ab2: L('Meshtastic firmware 2.8: src/mesh/RadioInterface.cpp (region table, slots, time on air, 16-symbol preamble), src/mesh/MeshRadio.h (presets), src/mesh/Channels.cpp (default names and keys), src/mesh/Router.cpp and src/airtime.cpp (duty-cycle limits), and the ChannelSet protobuf for links. Firmware 2.7.x counts slots with floor() instead of round(); the page follows whichever version you pick.', 'Прошивка Meshtastic 2.8: src/mesh/RadioInterface.cpp (таблица регионов, слоты, время в эфире, преамбула 16 символов), src/mesh/MeshRadio.h (пресеты), src/mesh/Channels.cpp (имена и ключи по умолчанию), src/mesh/Router.cpp и src/airtime.cpp (лимиты передачи) и protobuf ChannelSet для ссылок. Прошивка 2.7.x считает слоты через floor(), а не round(); страница считает по выбранной версии.', 'Прошивка Meshtastic 2.8: src/mesh/RadioInterface.cpp (таблиця регіонів, слоти, час в ефірі, преамбула 16 символів), src/mesh/MeshRadio.h (пресети), src/mesh/Channels.cpp (назви й ключі за замовчуванням), src/mesh/Router.cpp і src/airtime.cpp (ліміти передачі) та protobuf ChannelSet для посилань. Прошивка 2.7.x рахує слоти через floor(), а не round(); сторінка рахує за вибраною версією.'),
};
const MSG_DEFAULT = L('On my way, about 20 minutes', 'Выезжаю, буду минут через 20', 'Виїжджаю, буду хвилин за 20');

const defRegion = DEFAULT_REGION;
// Firmware 2.7.x is the stable line; every 2.8 release so far is an alpha. Links that say fw=28 still open on 2.8.
const DEFAULTS = { fw: '27', r: defRegion, p: '', n: '', bw: 250, sf: 11, cr: 5, pcr: 0, s: 0, o: 0, f: 0, pki: false, sig: false };
const S = { ...DEFAULTS };
let nameCut = null; // { from, bytes } when a name over 11 bytes was cut to fit
// Number fields: state key, limits, whole numbers only, value of an empty field (none: it must be filled in)
const NUMS = {
  sf: { k: 'sf', min: 5, max: 12, int: true, short: L('Spreading factor', 'SF', 'SF'), msg: L('Not used: the spreading factor is a whole number from 5 to 12.', 'Не принято: SF — целое число от 5 до 12.', 'Не прийнято: SF — ціле число від 5 до 12.') },
  cr: { k: 'cr', min: 5, max: 8, int: true, short: L('Coding rate 4/x', 'Скорость кодирования 4/x', 'Швидкість кодування 4/x'), msg: L('Not used: x is a whole number from 5 to 8.', 'Не принято: x — целое число от 5 до 8.', 'Не прийнято: x — ціле число від 5 до 8.') },
  slot: { k: 's', min: 0, max: Infinity, int: true, empty: 0, short: L('Frequency slot', 'Частотный слот', 'Частотний слот'), msg: L('Not used: the slot is a whole number, 0 or more.', 'Не принято: слот — целое число, 0 или больше.', 'Не прийнято: слот — ціле число, 0 або більше.') },
  ovr: { k: 'o', min: 0, max: Infinity, empty: 0, short: L('Override frequency, MHz', 'Своя частота, МГц', 'Власна частота, МГц'), msg: L('Not used: a frequency in MHz, or 0 for none.', 'Не принято: частота в МГц или 0, если не нужна.', 'Не прийнято: частота в МГц або 0, якщо не потрібна.') },
  off: { k: 'f', min: -Infinity, max: Infinity, empty: 0, short: L('Frequency offset, MHz', 'Сдвиг частоты, МГц', 'Зсув частоти, МГц'), msg: L('Not used: a number of MHz, 0 for none.', 'Не принято: число МГц, 0 — без сдвига.', 'Не прийнято: кількість МГц, 0 — без зсуву.') },
  // Custom bandwidth: one of the values the list offers for the region (bwOptions)
  bw: { k: 'bw', list: true, short: L('Bandwidth, kHz', 'Полоса, кГц', 'Смуга, кГц'), msg: L('Not used: pick one of the bandwidths in the list.', 'Не принято: выберите полосу из списка.', 'Не прийнято: виберіть смугу зі списку.') },
};
// The custom bandwidths LoRa radios have, plus the 2.4 GHz ones on the SX1280
const bwOptions = reg => [7.8, 10.4, 15.6, 20.8, 31.25, 41.7, 62.5, 125, 250, 500, ...(reg.wide ? [203.125, 406.25, 812.5, 1625] : [])];
const bad = {}; // field id -> what was typed there or given in the URL, outside the field's limits
function setNum(id, v) {
  const n = NUMS[id], t = String(v).trim(), x = t === '' ? n.empty : +t;
  const off = n.list ? !bwOptions(REGION[S.r]).includes(x) : x < n.min || x > n.max || (n.int && !Number.isInteger(x));
  if (x === undefined || !isFinite(x) || off) { bad[id] = t; return false; }
  delete bad[id]; S[n.k] = x; return true;
}
function readHash() {
  const qs = new URLSearchParams(location.hash.slice(1));
  Object.assign(S, DEFAULTS);
  nameCut = null;
  for (const id in bad) delete bad[id];
  if (qs.get('fw') === '27' || qs.get('fw') === '28') S.fw = qs.get('fw');
  // Until 2.7 became the default, links left fw out for 2.8. One that names a region or preset only 2.8 has can only
  // mean 2.8, so it opens there rather than on another region; any other link without fw opens on 2.7.
  else if (REGION[qs.get('r')]?.since || PRESETS[qs.get('p')]?.since) S.fw = '28';
  if (REGION[qs.get('r')]) S.r = qs.get('r');
  if (PRESETS[qs.get('p')] || qs.get('p') === 'CUSTOM') S.p = qs.get('p');
  if (qs.has('n')) setName(qs.get('n'));
  for (const [id, n] of Object.entries(NUMS)) if (qs.has(n.k)) setNum(id, qs.get(n.k));
  if (['5', '6', '7', '8'].includes(qs.get('pcr'))) S.pcr = +qs.get('pcr');
  S.pki = qs.get('pki') === '1'; S.sig = qs.get('sig') === '1';
}
function setName(v) {
  const f = fitName(v);
  S.n = f.name;
  nameCut = f.cut ? { from: v, bytes: f.bytes } : null;
  return f;
}
readHash();
let msgEdited = false;

// A whole number of kHz or MHz, or up to three decimals without trailing zeros (float32 slot widths come out as 600.0000238)
const num3 = n => { const v = +n.toFixed(3); return fmt(v, (String(v).split('.')[1] || '').length); };
const kHz = n => `${num3(n)} ${T(L('kHz', 'кГц', 'кГц'))}`;
// Russian and Ukrainian nouns after a number: one for 1 (not 11), few for 2–4 (not 12–14), many for the rest
function plural(n, one, few, many) { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many; }
const nSlots = { en: n => `${n} ${n === 1 ? 'slot' : 'slots'}`, ru: n => `${n} ${plural(n, 'слот', 'слота', 'слотов')}`, uk: n => `${n} ${plural(n, 'слот', 'слоти', 'слотів')}` };
const nBytes = { en: n => `${n} ${n === 1 ? 'byte' : 'bytes'}`, ru: n => `${n} ${plural(n, 'байт', 'байта', 'байт')}`, uk: n => `${n} ${plural(n, 'байт', 'байти', 'байтів')}` };
// Multi-byte characters in UTF-8: Cyrillic, Greek and the like take 2 bytes, most other scripts 3, emoji 4
const MB_NOTE = L('non-Latin letters and emoji take 2–4 bytes each (Cyrillic 2)', 'нелатинские буквы и эмодзи занимают по 2–4 байта, кириллица — 2', 'нелатинські літери та емодзі займають по 2–4 байти (кирилиця — 2)');
const mhz = (n, d = 3) => `${fmt(n, d)} ${T(MHZ)}`;
const ms = n => n >= 1000 ? `${fmt(n / 1000, 2)} ${T(L('s', 'с', 'с'))}` : `${fmt(n, n < 100 ? 1 : 0)} ${T(L('ms', 'мс', 'мс'))}`;
const callout = (cls, html) => `<p class="callout ${cls}">${html.replace(/^<b>/, '<b class="lead">')}</p>`;
// A callout's text for a status line: no tags, entities back to characters
const plain = h => h.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
// The lead of each warning or error callout in a list of them
const warnLeads = list => list.map(h => (/^<p class="callout (?:warn|bad)"><b class="lead">([\s\S]*?)<\/b>/.exec(h || '') || [])[1]).filter(Boolean).map(plain);
const modemText = p => `${kHz(p.bw)} · SF${p.sf} · 4/${p.cr}`;

function validRegion() { const list = regionsFor(S.fw); if (!list.includes(REGION[S.r])) S.r = list.find(r => r.code === DEFAULT_REGION) ? DEFAULT_REGION : list[0].code; return REGION[S.r]; }
function cfg(extra = {}) {
  const r = REGION[S.r];
  const custom = S.p === 'CUSTOM';
  const c = { fw: S.fw, region: S.r, usePreset: !custom, preset: custom ? r.def : S.p, bw: S.bw, sf: S.sf, cr: S.cr, channelNum: S.s, overrideFreq: S.o, offset: S.f, name: S.n, ...extra };
  // With a preset, cr is the coding_rate setting the firmware still reads (0 = the preset's own)
  if (c.usePreset && !('cr' in extra)) c.cr = custom ? 0 : S.pcr;
  return c;
}

// Ukraine's national network: LongFast with Frequency slot 1 pinned, 433.125 MHz, and channels with their own keys
// (its QR code at meshtastic.kyiv.ua/join). A frequency within a tenth of the bandwidth counts as on it, so a crystal
// correction (offset) is not an alarm. Hearing it takes the same frequency, bandwidth and spreading factor; reading its
// messages also takes its channels and keys, which only the QR code brings.
function uaNetNote(plan, c) {
  if (!UA_NET.regions.includes(plan.r.code)) return '';
  const site = `<a href="${UA_NET.url}">meshtastic.kyiv.ua</a>`;
  const lf = presetParams(UA_NET.preset, plan.r);
  const onFreq = plan.count && Math.abs(plan.freq - UA_NET.freq) < plan.params.bw / 10000;
  const lfModem = plan.params.bw === lf.bw && plan.params.sf === lf.sf;
  const lfName = c.usePreset && plan.preset === UA_NET.preset && !plan.unknown27;
  if (onFreq && lfModem) {
    const other = lfName ? '' : T(L(` These settings name the default channel “${esc(plan.presetName)}”, not LongFast.`, ` С этими настройками канал по умолчанию называется «${esc(plan.presetName)}», а не LongFast.`, ` З цими налаштуваннями канал за замовчуванням називається «${esc(plan.presetName)}», а не LongFast.`));
    return callout('', T(L(`<b>This is the frequency and modem of Ukraine's national network.</b> The node hears and relays it, but reads the network's messages only with its channels and keys, which the QR code at ${site} adds.`,
      `<b>Это частота и модем общей сети Украины.</b> Узел её слышит и ретранслирует, но прочитает сообщения сети только с её каналами и ключами, которые добавляет QR-код на ${site}.`,
      `<b>Це частота й модем загальної мережі України.</b> Вузол її чує й ретранслює, але прочитає повідомлення мережі лише з її каналами та ключами, які додає QR-код на ${site}.`)) + other);
  }
  if (onFreq) {
    const w = plan.unknown27 || plan.preset ? T(L(`with ${plan.presetName}`, `с ${plan.presetName}`, `з ${plan.presetName}`)) : T(L('with custom settings', 'со своими настройками', 'з власними налаштуваннями'));
    return callout('warn', T(L(`<b>Ukraine's national network uses LongFast on ${mhz(UA_NET.freq)}.</b> These settings are on that frequency but ${w}, so the two do not hear each other. Choosing LongFast lets the node hear and relay it; the QR code at ${site} sets LongFast and also adds the network's channels and keys, which it needs to read the messages.`,
      `<b>Общая сеть Украины работает с LongFast на ${mhz(UA_NET.freq)}.</b> Эти настройки на той же частоте, но ${w}, так что узел и сеть друг друга не слышат. С LongFast узел будет её слышать и ретранслировать; QR-код на ${site} ставит LongFast и добавляет каналы и ключи сети, без которых сообщения не прочитать.`,
      `<b>Загальна мережа України працює з LongFast на ${mhz(UA_NET.freq)}.</b> Ці налаштування на тій самій частоті, але ${w}, тож одне одного вони не чують. З LongFast вузол її чутиме й ретранслюватиме; QR-код на ${site} ставить LongFast і додає канали та ключі мережі, без яких повідомлень не прочитати.`)));
  }
  // Only the steps this setup needs to reach 433.125 MHz with LongFast
  const steps = [
    plan.overridden && L('set Override frequency = 0', 'укажите «Своя частота» = 0', 'вкажіть «Власна частота» = 0'),
    Math.abs(c.offset || 0) >= plan.params.bw / 10000 && L('set Frequency offset = 0', 'укажите «Сдвиг частоты» = 0', 'вкажіть «Зсув частоти» = 0'),
    !(lfModem && lfName) && L('choose LongFast', 'выберите LongFast', 'виберіть LongFast'),
    c.channelNum !== UA_NET.slot && L(`set Frequency slot = ${UA_NET.slot}`, `укажите «Частотный слот» = ${UA_NET.slot}`, `вкажіть «Частотний слот» = ${UA_NET.slot}`),
  ].filter(Boolean).map(x => T(x));
  const todo = steps.length > 1 ? steps.slice(0, -1).join(', ') + T(L(' and ', ' и ', ' і ')) + steps[steps.length - 1] : steps[0] || '';
  const where = plan.count ? T(L(`on ${mhz(plan.freq)}`, `на ${mhz(plan.freq)}`, `на ${mhz(plan.freq)}`)) : T(L('on no slot', 'без слота', 'без слота'));
  return callout('warn', T(L(`<b>Ukraine's national network is on ${mhz(UA_NET.freq)}.</b> These settings put your node ${where}, so it will not hear that network. To join it, scan the QR code at ${site}: it sets LongFast, pins Frequency slot ${UA_NET.slot} and adds the network's channels with their keys. Doing it by hand (${todo} in the LoRa settings) only puts the node on that frequency: it relays the network's packets but cannot read them.`,
    `<b>Общая сеть Украины работает на ${mhz(UA_NET.freq)}.</b> С этими настройками ваш узел окажется ${where} и эту сеть не услышит. Чтобы подключиться, отсканируйте QR-код на ${site}: он задаёт LongFast, закрепляет частотный слот ${UA_NET.slot} и добавляет каналы сети с их ключами. Если сделать это вручную (${todo} в настройках LoRa), узел окажется только на той же частоте: он будет ретранслировать пакеты сети, но не прочитает их.`,
    `<b>Загальна мережа України працює на ${mhz(UA_NET.freq)}.</b> З цими налаштуваннями ваш вузол ${where} і цієї мережі не почує. Щоб підключитися, відскануйте QR-код на ${site}: він задає LongFast, закріплює частотний слот ${UA_NET.slot} і додає канали мережі з їхніми ключами. Якщо зробити це вручну (${todo} у налаштуваннях LoRa), вузол опиниться лише на тій самій частоті: він ретранслюватиме пакети мережі, але не прочитає їх.`)));
}

// Firmware 2.7 counts slots with floor(), 2.8 with round(): where the counts differ, the same setup lands on another
// slot. Not for a pinned override, a region or preset only one line has, or custom settings.
function versionNote(plan, c) {
  const r = REGION[c.region];
  if (plan.overridden || r.since || r.only27 || !c.usePreset || c.unknownPreset || PRESETS[c.preset].since) return '';
  const other = radioPlan({ ...c, fw: c.fw === '28' ? '27' : '28' });
  if (!other.count || Math.abs(other.freq - plan.freq) <= 0.0005) return '';
  const [p27, p28] = c.fw === '27' ? [plan, other] : [other, plan];
  return callout('bad', T(L(`<b>Firmware 2.7 and 2.8 disagree here.</b> 2.7.x puts this setup on slot ${p27.slot} of ${p27.count} (${mhz(p27.freq)}); 2.8 counts ${nSlots.en(p28.count)} and uses slot ${p28.slot} (${mhz(p28.freq)}). Nodes on different versions will not hear each other. Set Frequency slot = ${p27.slot} on every node to put them all on ${mhz(p27.freq)}.`, `<b>Прошивки 2.7 и 2.8 здесь расходятся.</b> 2.7.x ставит эту настройку в слот ${p27.slot} из ${p27.count} (${mhz(p27.freq)}), а 2.8 насчитывает ${nSlots.ru(p28.count)} и берёт слот ${p28.slot} (${mhz(p28.freq)}). Узлы на разных версиях не услышат друг друга. Укажите «Частотный слот» = ${p27.slot} на всех узлах, и все будут на ${mhz(p27.freq)}.`, `<b>Прошивки 2.7 і 2.8 тут розходяться.</b> 2.7.x ставить це налаштування в слот ${p27.slot} з ${p27.count} (${mhz(p27.freq)}), а 2.8 нараховує ${nSlots.uk(p28.count)} і бере слот ${p28.slot} (${mhz(p28.freq)}). Вузли на різних версіях не почують один одного. Вкажіть «Частотний слот» = ${p27.slot} на всіх вузлах, і всі будуть на ${mhz(p27.freq)}.`)));
}

const overrideNote = plan => plan.overridden ? callout('', T(L(`The override frequency replaces the slot: the node transmits on exactly ${mhz(plan.freq)}.`, `Своя частота заменяет слот: узел работает ровно на ${mhz(plan.freq)}.`, `Власна частота замінює слот: вузол працює точно на ${mhz(plan.freq)}.`))) : '';
// The signal against the band the rules allow (radioPlan edge): out of it entirely, or sticking out at one end
function edgeNote(plan) {
  const e = plan.edge;
  if (!plan.count || (e.below <= 0.0005 && e.above <= 0.0005)) return '';
  const src = T(e.src || L(`the ${plan.r.code} band in the firmware`, `диапазона ${plan.r.code} в прошивке`, `діапазону ${plan.r.code} у прошивці`));
  const f = mhz(plan.freq), lo = `${num3(e.a)} ${T(MHZ)}`, hi = `${num3(e.b)} ${T(MHZ)}`, k = fmt(Math.round(Math.max(e.below, e.above) * 1000), 0);
  if (e.outside) return callout('warn', T(L(`<b>${f} is outside the band.</b> The signal lies beyond ${src}, ${num3(e.a)}–${hi}. Check your local rules.`, `<b>${f} — вне полосы.</b> Сигнал целиком лежит за пределами ${src}, ${num3(e.a)}–${hi}. Сверьтесь с местными правилами.`, `<b>${f} — поза смугою.</b> Сигнал виходить за межі ${src}, ${num3(e.a)}–${hi}. Звіртеся з місцевими правилами.`)));
  return callout('warn', T(e.below > 0.0005
    ? L(`<b>The signal sticks out of the band.</b> On ${f} it reaches ${k} kHz below ${lo}, the lower edge of ${src}. Check your local rules.`, `<b>Сигнал выходит за полосу.</b> На ${f} он заходит на ${k} кГц ниже ${lo}, нижнего края ${src}. Сверьтесь с местными правилами.`, `<b>Сигнал виходить за смугу.</b> На ${f} він заходить на ${k} кГц нижче ${lo}, нижнього краю ${src}. Звіртеся з місцевими правилами.`)
    : L(`<b>The signal sticks out of the band.</b> On ${f} it reaches ${k} kHz past ${hi}, the upper edge of ${src}. Check your local rules.`, `<b>Сигнал выходит за полосу.</b> На ${f} он заходит на ${k} кГц выше ${hi}, верхнего края ${src}. Сверьтесь с местными правилами.`, `<b>Сигнал виходить за смугу.</b> На ${f} він заходить на ${k} кГц вище ${hi}, верхнього краю ${src}. Звіртеся з місцевими правилами.`)));
}

// What the firmware changes on its own before it tunes (radioPlan swapFrom, fallback, unknown27, defaultBlanked)
function firmwareNotes(plan, wanted) {
  const out = [], code = plan.r.code, eff = plan.preset ? PRESETS[plan.preset].name : '';
  const req = k => k && PRESETS[k] ? PRESETS[k].name : '';
  if (plan.swapFrom) out.push(callout('warn', T(L(`<b>${plan.swapFrom} has no ${req(wanted)} preset.</b> Firmware 2.8 moves the node to ${code}, which has it: ${fmt(plan.r.a, 3)}–${mhz(plan.r.b)}.`, `<b>В ${plan.swapFrom} нет пресета ${req(wanted)}.</b> Прошивка 2.8 переводит узел в ${code}, где он есть: ${fmt(plan.r.a, 3)}–${mhz(plan.r.b)}.`, `<b>У ${plan.swapFrom} немає пресету ${req(wanted)}.</b> Прошивка 2.8 переводить вузол у ${code}, де він є: ${fmt(plan.r.a, 3)}–${mhz(plan.r.b)}.`))));
  const fb = plan.fallback;
  if (fb && fb.why === 'unknown') out.push(callout('warn', T(L(`<b>Preset #${esc(fb.code)} is unknown or retired.</b> Firmware 2.8 runs the region's default preset, ${eff}.`, `<b>Пресет #${esc(fb.code)} неизвестен или устарел.</b> Прошивка 2.8 запускает пресет региона по умолчанию, ${eff}.`, `<b>Пресет #${esc(fb.code)} невідомий або застарілий.</b> Прошивка 2.8 запускає пресет регіону за замовчуванням, ${eff}.`))));
  if (fb && fb.why === 'region') out.push(callout('warn', T(L(`<b>${req(fb.from)} is not available in ${code}.</b> Firmware 2.8 replaces it with the region's default preset, ${eff}.`, `<b>${req(fb.from)} недоступен в ${code}.</b> Прошивка 2.8 заменяет его пресетом региона по умолчанию, ${eff}.`, `<b>${req(fb.from)} недоступний у ${code}.</b> Прошивка 2.8 замінює його пресетом регіону за замовчуванням, ${eff}.`))));
  if (fb && fb.why === 'span') {
    const band = kHz((plan.r.b - plan.r.a) * 1000), bw = kHz(fb.bw);
    out.push(callout('warn', T(fb.from === 'CUSTOM'
      ? L(`<b>${bw} is wider than the whole ${code} band (${band}).</b> Firmware 2.7 switches the node to the LongFast preset.`, `<b>Полоса ${bw} шире всего диапазона ${code} (${band}).</b> Прошивка 2.7 переключает узел на пресет LongFast.`, `<b>Смуга ${bw} ширша за весь діапазон ${code} (${band}).</b> Прошивка 2.7 перемикає вузол на пресет LongFast.`)
      : L(`<b>${req(fb.from)} needs ${bw}, more than the whole ${code} band (${band}).</b> Firmware 2.7 falls back to LongFast.`, `<b>Для ${req(fb.from)} нужна полоса ${bw}, а весь диапазон ${code} — ${band}.</b> Прошивка 2.7 переходит на LongFast.`, `<b>Для ${req(fb.from)} потрібна смуга ${bw}, а весь діапазон ${code} — ${band}.</b> Прошивка 2.7 переходить на LongFast.`))));
  }
  if (plan.unknown27 && plan.unknownPreset) out.push(callout('bad', T(L(`<b>Firmware 2.7 does not know preset #${esc(plan.unknownPreset)}.</b> A 2.7 node runs LongFast settings under the name “Invalid”.`, `<b>Прошивка 2.7 не знает пресет #${esc(plan.unknownPreset)}.</b> Узел на 2.7 работает с настройками LongFast под именем «Invalid».`, `<b>Прошивка 2.7 не знає пресет #${esc(plan.unknownPreset)}.</b> Вузол на 2.7 працює з налаштуваннями LongFast під назвою «Invalid».`))));
  else if (plan.unknown27) out.push(callout('bad', T(L(`<b>Firmware 2.7 does not know ${req(wanted)}.</b> It came in 2.8, so a 2.7 node runs LongFast settings instead.`, `<b>Прошивка 2.7 не знает ${req(wanted)}.</b> Он появился в 2.8, поэтому узел на 2.7 работает с настройками LongFast.`, `<b>Прошивка 2.7 не знає ${req(wanted)}.</b> Він з’явився у 2.8, тому вузол на 2.7 працює з налаштуваннями LongFast.`))
    + (plan.how === 'preset' ? ' ' + T(L('With no channel name it hashes the name “Invalid” to pick the slot.', 'Без имени канала он выбирает слот по хэшу имени «Invalid».', 'Без назви каналу він вибирає слот за хешем назви «Invalid».')) : '')));
  if (plan.bw27) {
    const want = kHz(plan.params.bw), got = kHz(plan.bw27.kHz);
    out.push(plan.bw27.refused
      ? callout('bad', T(L(`<b>Firmware 2.7 cannot run ${want}.</b> It keeps the bandwidth as a whole number, ${got}, and passes that to the radio, which has no such bandwidth. The node saves it and restarts, and then its radio is not set up: it is off the mesh until you change the bandwidth back. Firmware 2.8 understands ${want}.`, `<b>Прошивка 2.7 не может работать с полосой ${want}.</b> Она хранит полосу целым числом, ${got}, и передаёт его радио, а такой полосы у него нет. Узел сохраняет её и перезагружается, после чего радио не настроено: узел вне сети, пока вы не вернёте полосу. Прошивка 2.8 понимает ${want}.`, `<b>Прошивка 2.7 не може працювати зі смугою ${want}.</b> Вона зберігає смугу цілим числом, ${got}, і передає його радіо, а такої смуги в нього немає. Вузол зберігає її й перезавантажується, після чого радіо не налаштоване: вузол поза мережею, доки ви не повернете смугу. Прошивка 2.8 розуміє ${want}.`)))
      : callout('warn', T(L(`<b>Firmware 2.7 lays these slots out ${got} apart, not ${want}.</b> It keeps the bandwidth as a whole number; an SX126x radio still runs ${want}, while an SX127x refuses it and its radio does not start after the restart. Firmware 2.8 uses ${want} for both, so its slots differ.`, `<b>Прошивка 2.7 размечает слоты через ${got}, а не через ${want}.</b> Она хранит полосу целым числом; радио SX126x всё равно работает на ${want}, а SX127x такую полосу не принимает, и после перезагрузки его радио не запускается. Прошивка 2.8 везде берёт ${want}, поэтому её слоты другие.`, `<b>Прошивка 2.7 розмічає слоти через ${got}, а не через ${want}.</b> Вона зберігає смугу цілим числом; радіо SX126x все одно працює на ${want}, а SX127x такої смуги не приймає, і після перезавантаження його радіо не запускається. Прошивка 2.8 всюди бере ${want}, тому її слоти інші.`))));
  }
  if (plan.defaultBlanked) {
    const slotWhy = plan.how === 'preset' ? L(` Its slot comes from the preset name “${esc(plan.name)}”.`, ` Слот выбирается по имени пресета «${esc(plan.name)}».`, ` Слот вибирається за назвою пресету «${esc(plan.name)}».`)
      : plan.how === 'pinned' ? L(` Its slot, ${plan.slot}, is pinned in the LoRa settings.`, ` Его слот, ${plan.slot}, закреплён в настройках LoRa.`, ` Його слот, ${plan.slot}, закріплено в налаштуваннях LoRa.`)
      : plan.how === 'region' ? L(` ${code} fixes its slot at ${plan.slot}.`, ` В ${code} слот всегда ${plan.slot}.`, ` У ${code} слот завжди ${plan.slot}.`) : L('', '', '');
    out.push(callout('', T(L(`<b>“Default” counts as no name.</b> The firmware blanks a channel named “Default”, so this is the default channel.`, `<b>«Default» считается пустым именем.</b> Прошивка стирает имя канала «Default», так что это канал по умолчанию.`, `<b>«Default» вважається порожньою назвою.</b> Прошивка стирає назву каналу «Default», тож це канал за замовчуванням.`)) + T(slotWhy)));
  }
  return out;
}

function buildForm() {
  const reg = validRegion();
  const groups = [
    ['std', L('Regions', 'Регионы', 'Регіони'), r => !r.since && !r.only27],
    ['old', L('Firmware 2.7 only', 'Только прошивка 2.7', 'Лише прошивка 2.7'), r => r.only27],
    ['new', L('Firmware 2.8, alpha builds only', 'Прошивка 2.8, только альфа-сборки', 'Прошивка 2.8, лише альфа-збірки'), r => r.since && !r.ham],
    ['ham', L('Amateur radio: licence needed, firmware 2.8 (alpha)', 'Радиолюбители: нужна лицензия, прошивка 2.8 (альфа)', 'Радіоаматори: потрібна ліцензія, прошивка 2.8 (альфа)'), r => r.ham],
  ];
  const list = regionsFor(S.fw);
  $('#region').innerHTML = groups.map(([, label, f]) => {
    const rs = list.filter(f);
    return rs.length ? `<optgroup label="${esc(T(label))}">${rs.map(r => `<option value="${r.code}"${r.code === S.r ? ' selected' : ''}>${r.code} — ${esc(T(r.label))}</option>`).join('')}</optgroup>` : '';
  }).join('');
  const presets = regionPresets(reg, S.fw);
  if (S.p !== 'CUSTOM' && !presets.includes(S.p)) S.p = presets.includes(reg.def) ? reg.def : presets[0];
  // Each preset with the coding rate the node sends (radioPlan): 2.7.20+ sends the set one, else 4/5; 2.8 the preset's own
  // unless a higher one is set.
  const sentCr = cr => S.fw === '27' ? (S.pcr >= 5 ? S.pcr : 5) : Math.max(cr, S.pcr);
  $('#preset').innerHTML = presets.map(k => {
    const pp0 = presetParams(k, reg), pp = { ...pp0, cr: sentCr(pp0.cr) };
    return `<option value="${k}"${k === S.p ? ' selected' : ''}>${PRESETS[k].name} · ${modemText(pp)}${k === reg.def ? ' ' + T(L('(default)', '(по умолчанию)', '(за замовчуванням)')) : ''}</option>`;
  }).join('') + `<option value="CUSTOM"${S.p === 'CUSTOM' ? ' selected' : ''}>${esc(T(L('Custom: bandwidth, SF, CR', 'Свои: полоса, SF, CR', 'Власні: смуга, SF, CR')))}</option>`;
  if (!bwOptions(reg).includes(S.bw)) S.bw = presetParams(reg.def, reg).bw;   // e.g. a 2.4 GHz bandwidth after a region change
  // A bandwidth from the link that the list lacks shows as itself, selected and disabled: picking any listed one is then a
  // change that clears the error.
  $('#bw').innerHTML = ('bw' in bad ? `<option value="" selected disabled>${esc(bad.bw)} — ${esc(T(L('not offered', 'нет в списке', 'немає в списку')))}</option>` : '') + bwOptions(reg)
    .map(b => `<option value="${b}"${b === S.bw && !('bw' in bad) ? ' selected' : ''}>${fmt(b, b % 1 ? (b * 10 % 1 ? 3 : 1) : 0)}</option>`).join('');
  const ownCr = S.p === 'CUSTOM' ? 5 : presetParams(S.p, reg).cr;
  // 2.7.20+ stores a coding rate that was never set as 4/5 (radioPlan cr27)
  const unset = S.fw === '27' && ownCr !== 5 ? L('Not set: 4/5 from 2.7.20 on', 'Не задана: 4/5 с 2.7.20', 'Не задана: 4/5 з 2.7.20') : L(`As the preset (4/${ownCr})`, `Как в пресете (4/${ownCr})`, `Як у пресеті (4/${ownCr})`);
  $('#pcr').innerHTML = [0, 5, 6, 7, 8].map(n => `<option value="${n}"${n === S.pcr ? ' selected' : ''}>${n ? `4/${n}` : esc(T(unset))}</option>`).join('');
  $('#fw').value = S.fw;
  $('#pcrField').hidden = S.p === 'CUSTOM';
  $('#custom').hidden = S.p !== 'CUSTOM';
  $('#sf').value = S.sf; $('#cr').value = S.cr;
  $('#name').value = S.n;
  $('#name').placeholder = S.p === 'CUSTOM' ? 'Custom' : PRESETS[S.p].name;
  $('#slot').value = S.s; $('#ovr').value = S.o; $('#off').value = S.f;
  for (const id in bad) if (id !== 'bw') $('#' + id).value = bad[id];   // a list shows the value in use
  $('#pki').checked = S.pki; $('#sig').checked = S.sig;
  if (!msgEdited) $('#msg').value = T(MSG_DEFAULT);
  if (S.s || S.o || S.f) $('#adv').open = true;
}

function dataBytes(textLen) {
  const vlen = n => n < 128 ? 1 : 2;
  let d = 2 + 2; // portnum, bitfield
  if (textLen) d += 1 + vlen(textLen) + textLen;
  if (S.sig) d += 66;
  if (S.pki) d += 12;
  return d;
}

// A live region is written only when its content changes, so a screen reader announces a new result, not each keystroke
const shown = {};
function show(sel, v, prop = 'innerHTML') { if (shown[sel] === v) return; shown[sel] = v; $(sel)[prop] = v; }

function render() {
  const reg = REGION[S.r];
  const plan = radioPlan(cfg());
  const params = plan.params;
  // Region line
  const rn = [`${fmt(reg.a, 3)}–${fmt(reg.b, 3)} ${T(MHZ)}`, `${T(L('up to', 'до', 'до'))} ${reg.pow} ${T(L('dBm', 'дБм', 'дБм'))}`,
    reg.duty < 100 ? T(L(`transmit at most ${fmt(reg.duty, 1)}% of the time`, `передача не больше ${fmt(reg.duty, 1)}% времени`, `передача не більше ${fmt(reg.duty, 1)}% часу`)) : T(L('no duty-cycle limit', 'без лимита передачи', 'без ліміту передачі'))];
  let rnote = rn.join(' · ');
  if (reg.since) rnote += ' · ' + T(FW_TAGS.since);
  if (reg.ham) rnote += ' · ' + T(L('licensed operators only', 'только для лицензированных операторов', 'лише для ліцензованих операторів'));
  $('#rnote').textContent = rnote;
  const nb = new TextEncoder().encode(S.n).length;
  $('#nameInfo').textContent = nameCut ? T(L(`“${nameCut.from}” is ${nBytes.en(nameCut.bytes)}, but a node keeps only ${NAME_BYTES}, so it stops at “${S.n}”.`, `«${nameCut.from}» занимает ${nBytes.ru(nameCut.bytes)}, а узел хранит только ${NAME_BYTES}, поэтому имя обрезано до «${S.n}».`, `«${nameCut.from}» займає ${nBytes.uk(nameCut.bytes)}, а вузол зберігає лише ${NAME_BYTES}, тому назву обрізано до «${S.n}».`)) + ' ' + T(MB_NOTE).replace(/^./, c => c.toUpperCase()) + '.'
    : S.n ? T(L(`${nb} of ${NAME_BYTES} bytes`, `${nb} из ${NAME_BYTES} байт`, `${nb} з ${NAME_BYTES} байтів`)) + (/[^\x00-\x7f]/.test(S.n) ? ': ' + T(MB_NOTE) : '') : '';
  // Coding rate on top of a preset
  if (S.p !== 'CUSTOM') {
    const own = presetParams(S.p, reg).cr, name = PRESETS[S.p].name, set = S.pcr;
    $('#pcrNote').textContent = T(plan.cr27 ? L(`Firmware 2.7.20 and later store 4/5 here whenever the LoRa settings are saved from an app or the CLI, so ${name} sends at 4/5, not its own 4/${own}. A node whose LoRa settings were last saved on an older 2.7 release sends at 4/${own}, and so does firmware 2.8.`, `Прошивка 2.7.20 и новее записывает сюда 4/5 при каждом сохранении настроек LoRa из приложения или CLI, поэтому ${name} передаёт на 4/5, а не на свои 4/${own}. Узел, чьи настройки LoRa последний раз сохраняли на более старой 2.7, передаёт на 4/${own}, как и прошивка 2.8.`, `Прошивка 2.7.20 і новіша записує сюди 4/5 під час кожного збереження налаштувань LoRa із застосунку чи CLI, тому ${name} передає на 4/5, а не на свої 4/${own}. Вузол, чиї налаштування LoRa востаннє зберігали на старішій 2.7, передає на 4/${own}, як і прошивка 2.8.`)
      : !set ? L("Change it only if you set Coding rate in the LoRa settings: the firmware still applies it with a preset.", 'Меняйте, только если задали «Скорость кодирования» в настройках LoRa: прошивка применяет её и с пресетом.', 'Змінюйте, лише якщо задали «Швидкість кодування» в налаштуваннях LoRa: прошивка застосовує її й з пресетом.')
      : set === own ? L(`The preset's own rate.`, 'Это скорость самого пресета.', 'Це швидкість самого пресету.')
      : plan.crIgnored ? L(`Firmware 2.8 only raises the coding rate, so ${name} stays at 4/${own}. Firmware 2.7.18 and later would send at 4/${set}.`, `Прошивка 2.8 только повышает скорость кодирования, поэтому ${name} остаётся на 4/${own}. Прошивка 2.7.18 и новее передавала бы на 4/${set}.`, `Прошивка 2.8 лише підвищує швидкість кодування, тому ${name} лишається на 4/${own}. Прошивка 2.7.18 і новіша передавала б на 4/${set}.`)
      : S.fw === '27' && set < own ? L(`Firmware 2.7.18 and later take any rate you set: 4/${set} instead of the preset's 4/${own}. Earlier 2.7 releases and firmware 2.8 would ignore it.`, `Прошивка 2.7.18 и новее берёт любую заданную скорость: 4/${set} вместо 4/${own} пресета. Ранние выпуски 2.7 и прошивка 2.8 её бы проигнорировали.`, `Прошивка 2.7.18 і новіша бере будь-яку задану швидкість: 4/${set} замість 4/${own} пресету. Ранні випуски 2.7 і прошивка 2.8 її б проігнорували.`)
      : L(`The firmware sends at 4/${set} instead of the preset's 4/${own}: longer on air, a little more robust. The rate travels in each packet header, so other nodes still hear it.`, `Прошивка передаёт на 4/${set} вместо 4/${own} пресета: дольше в эфире, чуть устойчивее. Скорость указана в заголовке каждого пакета, так что другие узлы его слышат.`, `Прошивка передає на 4/${set} замість 4/${own} пресету: довше в ефірі, трохи стійкіше. Швидкість указано в заголовку кожного пакета, тож інші вузли його чують.`));
  }

  // Frequency
  $('#freq').innerHTML = plan.count ? `${fmt(plan.freq, plan.freq < 1000 && params.bw < 100 ? 4 : 3)}<small>${T(MHZ)}</small>` : '—';
  const howText = {
    preset: L(`hash of the preset name “${esc(plan.name)}”`, `хэш имени пресета «${esc(plan.name)}»`, `хеш назви пресету «${esc(plan.name)}»`),
    name: L(`hash of your channel name “${esc(plan.name)}”`, `хэш имени вашего канала «${esc(plan.name)}»`, `хеш назви вашого каналу «${esc(plan.name)}»`),
    pinned: L('the pinned slot', 'закреплённый слот', 'закріплений слот'),
    region: L("the region's fixed slot", 'фиксированный слот региона', 'фіксований слот регіону'),
    none: L('—', '—', '—'),
  }[plan.how];
  const fstats = [
    [L('Slot', 'Слот', 'Слот'), plan.count && !plan.overridden ? T(L(`${plan.slot} of ${plan.count}`, `${plan.slot} из ${plan.count}`, `${plan.slot} з ${plan.count}`)) : '—'],
    [L('Chosen by', 'Как выбран', 'Як вибрано'), plan.overridden ? T(L('the override frequency', 'своя частота', 'власна частота')) : T(howText)],
    [L('Slot width', 'Ширина слота', 'Ширина слота'), kHz(plan.width * 1000)],
    [L('Modem', 'Модем', 'Модем'), modemText(params)],
    [L('Band', 'Полоса', 'Смуга'), `${fmt(reg.a, 3)}–${fmt(reg.b, 3)} ${T(MHZ)}`],
    [L('Power limit', 'Предел мощности', 'Межа потужності'), `${reg.pow} ${T(L('dBm', 'дБм', 'дБм'))}`],
  ];
  $('#fstats').innerHTML = fstats.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');

  // Slot strip
  const def = radioPlan(cfg({ name: '', channelNum: 0 }));
  if (plan.count && plan.count <= 400) {
    const w = 1000 / plan.count, gap = plan.count > 120 ? 0 : Math.min(2, w * 0.15);
    const rects = Array.from({ length: plan.count }, (_, i) => {
      const cls = i + 1 === plan.slot && !plan.overridden ? 'on' : i + 1 === def.slot ? 'def' : '';
      return `<rect x="${(i * w + gap / 2).toFixed(2)}" y="4" width="${Math.max(0.6, w - gap).toFixed(2)}" height="28" rx="${w > 8 ? 2 : 0}"${cls ? ` class="${cls}"` : ''}><title>${T(L('Slot', 'Слот', 'Слот'))} ${i + 1}: ${fmt(reg.a + plan.gridBw / 2000 + plan.padding + i * plan.width, 3)} ${T(MHZ)}</title></rect>`;
    }).join('');
    $('#strip').innerHTML = `<svg viewBox="0 0 1000 36" preserveAspectRatio="none" role="img" aria-label="${esc(T(plan.overridden ? L(`Band split into ${nSlots.en(plan.count)}; the override frequency is used instead`, `Полоса разбита на ${nSlots.ru(plan.count)}; вместо слота — своя частота`, `Смугу поділено на ${nSlots.uk(plan.count)}; замість слота — власна частота`) : L(`Band split into ${nSlots.en(plan.count)}; yours is slot ${plan.slot}`, `Полоса разбита на ${nSlots.ru(plan.count)}; ваш — ${plan.slot}`, `Смугу поділено на ${nSlots.uk(plan.count)}; ваш — ${plan.slot}`)))}">${rects}</svg>
      <div class="strip-scale"><span>${fmt(reg.a, 3)}</span><span class="strip-key"><i class="k-on"></i>${esc(T(L('your slot', 'ваш слот', 'ваш слот')))}${def.slot !== plan.slot ? ` <i class="k-def"></i>${esc(T(L('default channel', 'канал по умолчанию', 'канал за замовчуванням')))}` : ''}</span><span>${fmt(reg.b, 3)} ${T(MHZ)}</span></div>`;
  } else $('#strip').innerHTML = '';

  const fn = firmwareNotes(plan, S.p);
  if (!plan.count) fn.push(callout('bad', T(L('This bandwidth does not fit in this region’s band.', 'Эта полоса не помещается в диапазон региона.', 'Ця смуга не вміщається в діапазон регіону.'))));
  if (plan.pinnedBad) fn.push(callout('bad', T(L(`Slot ${S.s} does not exist here: this modem has ${nSlots.en(plan.count)} in ${reg.code}. Firmware 2.8 rejects the setting and keeps the slot from the name.`, `Слота ${S.s} здесь нет: для этого модема в ${reg.code} всего ${nSlots.ru(plan.count)}. Прошивка 2.8 отклонит настройку и оставит слот по имени.`, `Слота ${S.s} тут немає: для цього модема в ${reg.code} лише ${nSlots.uk(plan.count)}. Прошивка 2.8 відхилить налаштування й залишить слот за назвою.`))));
  fn.push(overrideNote(plan));
  if (plan.bwClamped) fn.push(callout('warn', T(L('This custom bandwidth does not fit the region, so the firmware falls back to the default preset’s bandwidth.', 'Такая полоса не помещается в регион, поэтому прошивка возьмёт полосу пресета по умолчанию.', 'Така смуга не вміщається в регіон, тому прошивка візьме смугу пресету за замовчуванням.'))));
  if (plan.how === 'name' && plan.count > 1 && !plan.overridden) {
    // Where Ukraine's national network applies, the slot advice is its slot 1 (uaNetNote), not the default channel's
    const stay = UA_NET.regions.includes(reg.code) ? '' : T(L(` To stay with them, set Frequency slot = ${def.slot} in the LoRa settings.`, ` Чтобы остаться с ними, укажите в настройках LoRa «Частотный слот» = ${def.slot}.`, ` Щоб залишитися з ними, вкажіть у налаштуваннях LoRa «Частотний слот» = ${def.slot}.`));
    if (def.slot !== plan.slot) fn.push(callout('warn', T(L(`<b>Your channel name moves the node.</b> “${esc(plan.name)}” lands on slot ${plan.slot} (${mhz(plan.freq)}). Nodes that keep the default channel stay on slot ${def.slot} (${mhz(def.freq)}) and will not hear you.`, `<b>Имя канала сдвигает узел.</b> «${esc(plan.name)}» попадает в слот ${plan.slot} (${mhz(plan.freq)}). Узлы с каналом по умолчанию остаются в слоте ${def.slot} (${mhz(def.freq)}) и вас не услышат.`, `<b>Назва каналу зсуває вузол.</b> «${esc(plan.name)}» потрапляє в слот ${plan.slot} (${mhz(plan.freq)}). Вузли з каналом за замовчуванням залишаються в слоті ${def.slot} (${mhz(def.freq)}) і вас не почують.`)) + stay));
    else fn.push(callout('ok', T(L(`“${esc(plan.name)}” happens to land on the same slot as the default channel, so you share its frequency.`, `«${esc(plan.name)}» случайно попадает в тот же слот, что и канал по умолчанию, так что частота общая.`, `«${esc(plan.name)}» випадково потрапляє в той самий слот, що й канал за замовчуванням, тож частота спільна.`))));
  }
  if (plan.count === 1 && !plan.overridden) fn.push(callout('', T(L('This modem has a single slot here, so every channel name uses the same frequency. Channels are told apart only by name and key.', 'Здесь у этого модема один слот, поэтому любое имя канала даёт ту же частоту. Каналы различаются только именем и ключом.', 'Тут у цього модема один слот, тому будь-яка назва каналу дає ту саму частоту. Канали розрізняються лише назвою та ключем.'))));
  fn.push(edgeNote(plan));
  fn.push(uaNetNote(plan, cfg()));
  fn.push(versionNote(plan, cfg()));
  if (S.f) fn.push(callout('', T(L(`Offset ${fmt(S.f, 3)} MHz is included in the frequency above.`, `Сдвиг ${fmt(S.f, 3)} МГц уже учтён в частоте выше.`, `Зсув ${fmt(S.f, 3)} МГц уже враховано в частоті вище.`))));
  if (reg.ham) fn.push(callout('warn', T(L('Amateur bands are for licensed operators. Licensed (ham) mode sends without encryption and identifies with your call sign.', 'Любительские диапазоны только для лицензированных операторов. В режиме радиолюбителя сообщения идут без шифрования и с вашим позывным.', 'Аматорські діапазони лише для ліцензованих операторів. У режимі радіоаматора повідомлення йдуть без шифрування і з вашим позивним.'))));
  $('#fnotes').innerHTML = fn.join('');

  // Airtime
  const text = $('#msg').value;
  const tb = new TextEncoder().encode(text).length;
  const data = dataBytes(tb);
  const pl = 16 + data;
  const tooLong = pl > 255;
  const at = airtime(Math.min(pl, 255), params, !!reg.wide);
  $('#msgInfo').textContent = T(L(`${nBytes.en(tb)} of text · packet ${nBytes.en(pl)} (16-byte header + ${data})`, `${nBytes.ru(tb)} текста · пакет ${nBytes.ru(pl)} (заголовок 16 + ${data})`, `${nBytes.uk(tb)} тексту · пакет ${nBytes.uk(pl)} (заголовок 16 + ${data})`))
    + (/[^\x00-\x7f]/.test(text) ? ' · ' + T(MB_NOTE) : '');
  const airNum = fmt(at.ms >= 1000 ? at.ms / 1000 : at.ms, at.ms >= 1000 ? 2 : 0), airUnit = at.ms >= 1000 ? T(L('s', 'с', 'с')) : T(L('ms', 'мс', 'мс'));
  $('#air').innerHTML = `${airNum}<small>${airUnit}</small>`;
  // The one line a screen reader announces: frequency, slot and time on air
  const where = !plan.count ? T(L('no slot', 'нет слота', 'немає слота')) : plan.overridden ? `${mhz(plan.freq)}, ${T(L('override frequency', 'своя частота', 'власна частота'))}`
    : `${mhz(plan.freq)}, ${T(L(`slot ${plan.slot} of ${plan.count}`, `слот ${plan.slot} из ${plan.count}`, `слот ${plan.slot} з ${plan.count}`))}`;
  const warnTail = warnLeads(fn).map(w => ` ${T(L('Warning', 'Внимание', 'Увага'))}: ${w}`).join('');
  show('#live', `${where}; ${T(L('time on air', 'время в эфире', 'час в ефірі'))} ${airNum} ${airUnit}.${warnTail}`, 'textContent');
  const astats = [
    [L('Packet', 'Пакет', 'Пакет'), T(L(nBytes.en(Math.min(pl, 255)), nBytes.ru(Math.min(pl, 255)), nBytes.uk(Math.min(pl, 255))))],
    [L('Data rate', 'Скорость', 'Швидкість'), `${fmt(bitrate(params), 0)} ${T(L('bit/s', 'бит/с', 'біт/с'))}`],
    [L('Symbol time', 'Длина символа', 'Тривалість символу'), ms(at.tSym)],
    [L('Preamble', 'Преамбула', 'Преамбула'), `${at.preamble} ${T(L('symbols', 'символов', 'символів'))} · ${ms(at.pre)}`],
    [L('Payload symbols', 'Символов данных', 'Символів даних'), String(at.nPay)],
    [L('Low data rate optimisation', 'Оптимизация низкой скорости', 'Оптимізація низької швидкості'), at.ldro ? T(reg.wide ? L('on: the SX1280 counts SF11–12 this way', 'вкл.: SX1280 так считает SF11–12', 'увімк.: SX1280 так рахує SF11–12') : L('on', 'вкл.', 'увімк.')) : T(L('off', 'выкл.', 'вимк.'))],
  ];
  $('#astats').innerHTML = astats.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('');
  const an = [];
  const room = Math.max(0, 255 - dataBytes(0) - 16 - 3);
  if (tooLong) an.push(callout('bad', T(L(`Too long: a LoRa packet holds 255 bytes, so this text can be at most ${nBytes.en(room)} here. The apps stop at 200 bytes of text.`, `Слишком длинно: пакет LoRa вмещает 255 байт, так что на текст здесь остаётся ${nBytes.ru(room)}. Приложения ограничивают текст 200 байтами.`, `Занадто довгий текст: пакет LoRa вміщує 255 байтів, тож на текст тут лишається ${nBytes.uk(room)}. Застосунки обмежують текст 200 байтами.`))));
  an.push(callout('', T(L(`Relays send it again. With the default hop limit of 3, a message that crosses three relays holds the channel for at least ${ms(at.ms * 4)}.`, `Ретрансляторы передают его повторно. С лимитом хопов 3 по умолчанию сообщение через три ретранслятора занимает эфир минимум на ${ms(at.ms * 4)}.`, `Ретранслятори передають його повторно. Із лімітом хопів 3 за замовчуванням повідомлення через три ретранслятори займає ефір щонайменше на ${ms(at.ms * 4)}.`))));
  $('#anotes').innerHTML = an.join('');

  // Duty cycle
  const duty = reg.duty;
  if (duty < 100) {
    const budget = 3600 * duty / 100;
    const per = at.ms / 1000;
    const n = Math.floor(budget / per);
    const share = Math.min(100, per / budget * 100);
    $('#duty').innerHTML = `<div class="meter"><span class="lbl">${esc(T(L(`One message uses ${fmt(share, share < 1 ? 2 : 1)}% of the hourly budget`, `Одно сообщение тратит ${fmt(share, share < 1 ? 2 : 1)}% часового лимита`, `Одне повідомлення витрачає ${fmt(share, share < 1 ? 2 : 1)}% годинного ліміту`)))}</span><div class="bar"><i></i></div></div>`
      + callout('warn', T(L(`<b>${reg.code} allows ${fmt(duty, 1)}% of each hour on air: ${fmt(budget, 0)} s.</b> That is about ${fmt(n, 0)} messages of this size an hour, counting everything the node sends and relays. When the hour's budget is used up, the firmware refuses to send until it frees up. Position, telemetry and node info stop at half the budget.`, `<b>${reg.code} разрешает ${fmt(duty, 1)}% эфира в час: ${fmt(budget, 0)} с.</b> Это около ${fmt(n, 0)} таких сообщений в час, включая всё, что узел ретранслирует. Когда часовой лимит исчерпан, прошивка не отправляет ничего, пока он не освободится. Координаты, телеметрия и сведения об узле останавливаются уже на половине лимита.`, `<b>${reg.code} дозволяє ${fmt(duty, 1)}% ефіру на годину: ${fmt(budget, 0)} с.</b> Це близько ${fmt(n, 0)} таких повідомлень на годину, включно з усім, що вузол ретранслює. Коли годинний ліміт вичерпано, прошивка нічого не надсилає, доки він не звільниться. Координати, телеметрія й відомості про вузол зупиняються вже на половині ліміту.`))
        + (reg.dutyFixed ? ' ' + T(L(`For ROUTER and ROUTER_LATE roles the limit is ${reg.dutyFixed}%.`, `Для ролей ROUTER и ROUTER_LATE лимит ${reg.dutyFixed}%.`, `Для ролей ROUTER і ROUTER_LATE ліміт ${reg.dutyFixed}%.`)) : ''));
    $('#duty .bar i').style.width = `${Math.max(0.6, share)}%`;
    if (share > 2) $('#duty .bar i').className = share > 10 ? 'bad' : 'warn';
  } else {
    $('#duty').innerHTML = callout('ok', T(L('No duty-cycle limit in this region. The firmware still holds back position, telemetry and node info when the channel is more than 25–40% busy.', 'В этом регионе нет лимита передачи. Но прошивка всё равно придерживает координаты, телеметрию и сведения об узле, когда эфир занят больше чем на 25–40%.', 'У цьому регіоні немає ліміту передачі. Але прошивка все одно притримує координати, телеметрію й відомості про вузол, коли ефір зайнятий більш ніж на 25–40%.')));
  }

  renderTable(reg, data, tooLong);
  markFields();
  save();
}

// Fields holding a value outside their limits, and a warning over the results while one of them counts
function markFields() {
  for (const id of Object.keys(NUMS)) {
    const on = id in bad;
    $('#' + id).ariaInvalid = on ? 'true' : 'false';
    $(`#${id}Err`).textContent = on ? T(NUMS[id].msg) : '';
    $(`#${id}Err`).hidden = !on;
  }
  const used = Object.keys(bad).filter(id => S.p === 'CUSTOM' || !['sf', 'cr', 'bw'].includes(id));
  const shown = v => fmt(v, Number.isInteger(v) ? 0 : Math.min(6, (String(v).split('.')[1] || '').length));
  const list = used.map(id => `${esc(T(NUMS[id].short))} = ${shown(S[NUMS[id].k])}`).join(', ');
  show('#stale', used.length ? callout('bad', T(L(`<b>The result is not for the value you typed.</b> It still uses ${list}. Correct the marked field to update it.`, `<b>Результат посчитан не для введённого значения.</b> В нём по-прежнему ${list}. Исправьте отмеченное поле, чтобы обновить результат.`, `<b>Результат пораховано не для введеного значення.</b> У ньому досі ${list}. Виправте позначене поле, щоб його оновити.`))) : '');
}

function renderTable(reg, data, tooLong) {
  $('#tblH').textContent = T(L(`Presets in ${reg.code}`, `Пресеты в ${reg.code}`, `Пресети в ${reg.code}`));
  const pl = Math.min(255, 16 + data);
  const heads = [L('Preset', 'Пресет', 'Пресет'), L('Modem', 'Модем', 'Модем'), L('Data rate', 'Скорость', 'Швидкість'), L('Time on air', 'Время в эфире', 'Час в ефірі'), L('Slots', 'Слотов', 'Слотів'), L('Frequency', 'Частота', 'Частота'), ...(reg.duty < 100 ? [L('Messages an hour', 'Сообщений в час', 'Повідомлень на годину')] : [])];
  const rows = regionPresets(reg, S.fw).map(k => {
    const p = radioPlan(cfg({ usePreset: true, preset: k }));
    const at = airtime(pl, p.params, !!reg.wide);
    const cells = [
      `<b>${PRESETS[k].name}</b>${k === reg.def ? ` <span class="badge">${esc(T(L('default', 'по умолч.', 'за замовч.')))}</span>` : ''}${p.preset && p.preset !== k ? ` <span class="fine">${esc(T(L(`runs as ${PRESETS[p.preset].name}`, `работает как ${PRESETS[p.preset].name}`, `працює як ${PRESETS[p.preset].name}`)))}</span>` : ''}`,
      modemText(p.params), `${fmt(bitrate(p.params), 0)} ${T(L('bit/s', 'бит/с', 'біт/с'))}`, ms(at.ms), String(p.count || '—'),
      p.count ? mhz(p.freq) : '—',
      ...(reg.duty < 100 ? [fmt(Math.floor(3600 * reg.duty / 100 / (at.ms / 1000)), 0)] : []),
    ];
    return `<tr${k === S.p ? ' class="pick"' : ''}>${cells.map((c, i) => `<td data-label="${esc(T(heads[i]))}"${i >= 2 ? ' class="num"' : ''}>${c}</td>`).join('')}</tr>`;
  });
  $('#tbl').innerHTML = `<thead><tr>${heads.map((h, i) => `<th${i >= 2 ? ' class="num"' : ''}>${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
}

// Channel links ---------------------------------------------------------------
const KEY_TEXT = {
  none: L('No encryption', 'Без шифрования', 'Без шифрування'),
  default: L('Default public key (AQ==)', 'Общий ключ по умолчанию (AQ==)', 'Спільний ключ за замовчуванням (AQ==)'),
  simple: i => L(`Public key #${i} (simple${i - 1})`, `Общий ключ №${i} (simple${i - 1})`, `Спільний ключ №${i} (simple${i - 1})`),
  defaultLong: L('Default public key, full form', 'Общий ключ по умолчанию, полная запись', 'Спільний ключ за замовчуванням, повний запис'),
  aes128: L('Private AES-128 key', 'Личный ключ AES-128', 'Приватний ключ AES-128'),
  aes256: L('Private AES-256 key', 'Личный ключ AES-256', 'Приватний ключ AES-256'),
  node: L('No key: it uses your node’s primary channel key', 'Без ключа: берёт ключ основного канала вашего узла', 'Без ключа: бере ключ основного каналу вашого вузла'),
};
const LINK_ERR = {
  chars: ch => L(`This is not a channel link: it has “${ch}”, which a base64 link does not use.`, `Это не ссылка канала: в ней есть «${ch}», а в base64 такого символа нет.`, `Це не посилання каналу: у ньому є «${ch}», а в base64 такого символу немає.`),
  nofrag: L('The link has no channel data after the # sign.', 'В ссылке нет данных канала после знака #.', 'У посиланні немає даних каналу після знака #.'),
  notchannel: L('This is not a channel link; those start with https://meshtastic.org/e/.', 'Это не ссылка канала; такие начинаются с https://meshtastic.org/e/.', 'Це не посилання каналу; такі починаються з https://meshtastic.org/e/.'),
  other: L('Could not read the channel data: the link may be cut off. Copy it again in full.', 'Не удалось прочитать данные канала: возможно, ссылка обрезана. Скопируйте её целиком ещё раз.', 'Не вдалося прочитати дані каналу: можливо, посилання обрізане. Скопіюйте його повністю ще раз.'),
};
function precisionText(bits) {
  if (bits == null) return '—';
  if (bits === 0) return T(L('not shared', 'не передаётся', 'не передається'));
  if (bits >= 32) return T(L('exact', 'точно', 'точно'));
  const km = 0.5 * 2 ** (32 - bits) * 1e-7 * 111.32;
  return km >= 1 ? `≈${fmt(km, 1)} ${T(L('km', 'км', 'км'))}` : `≈${fmt(km * 1000, 0)} ${T(L('m', 'м', 'м'))}`;
}
function describeLink(set, label) {
  const l = set.lora;
  const parts = [`<h3>${esc(T(label))} <span class="badge ${set.add ? '' : 'warn'}">${esc(T(set.add ? L('adds channels', 'добавляет каналы', 'додає канали') : L('replaces channels', 'заменяет каналы', 'замінює канали')))}</span></h3>`];
  let plan = null, presetName = 'LongFast';
  if (l) {
    const c = loraToCfg(l, set.channels[0]?.name || '', S.fw, S.r);
    const rows = [];
    const why = { new: L('needs firmware 2.8, which has only alpha builds so far', 'нужна прошивка 2.8, у которой пока только альфа-сборки', 'потрібна прошивка 2.8, яка поки має лише альфа-збірки'), gone: L('removed in firmware 2.8: such nodes move to EU_868', 'удалён в прошивке 2.8: такие узлы переходят на EU_868', 'вилучений у прошивці 2.8: такі вузли переходять на EU_868'), unknown: L('not known to this page', 'неизвестен этой странице', 'невідомий цій сторінці') };
    if (c.error === 'region') rows.push([L('Region', 'Регион', 'Регіон'), `${esc(c.code)} · ${esc(T(why[c.why]))}`]);
    else {
      plan = radioPlan(c);
      presetName = plan.presetName;
      rows.push([L('Region', 'Регион', 'Регіон'), c.unset ? `<span class="badge warn">UNSET</span> ${esc(T(L(`not in the link; ${c.region} from the form is used below`, `не задан в ссылке; ниже взят ${c.region} из формы`, `не задано в посиланні; нижче взято ${c.region} з форми`)))}` : `${plan.r.code} · ${esc(T(plan.r.label))}`]);
      rows.push([L('Modem', 'Модем', 'Модем'), `${plan.preset ? `${plan.unknown27 ? 'LongFast' : PRESETS[plan.preset].name} · ` : `${T(L('custom', 'свои', 'власні'))} · `}${modemText(plan.params)}`]);
      if (plan.r.code !== c.region || plan.fallback || plan.unknown27) rows.push([L('In the link', 'В ссылке', 'У посиланні'), `${c.region} · ${c.unknownPreset ? `${T(L('preset', 'пресет', 'пресет'))} #${esc(c.unknownPreset)} · ${esc(T(L('unknown or retired', 'неизвестный или устаревший', 'невідомий або застарілий')))}` : c.usePreset ? PRESETS[c.preset].name : T(L('custom', 'свои', 'власні'))}`]);
      rows.push([L('Frequency', 'Частота', 'Частота'), plan.count ? `<b>${mhz(plan.freq)}</b> · ${plan.overridden ? T(L('override frequency', 'своя частота', 'власна частота')) : T(L(`slot ${plan.slot} of ${plan.count}`, `слот ${plan.slot} из ${plan.count}`, `слот ${plan.slot} з ${plan.count}`))}` : '—']);
    }
    if (l.hopLimit) rows.push([L('Hop limit', 'Лимит хопов', 'Ліміт хопів'), String(l.hopLimit)]);
    const capR = plan && plan.r.pow && l.txPower > plan.r.pow ? plan.r : null;   // RadioInterface: above the region limit, the limit (unless licensed)
    // On import both apps keep the node's own tx_power and config_ok_to_mqtt (Android ChannelImportSummary, iOS saveChannelSet)
    const kept = ` · <span class="fine">${esc(T(L('in the link; the Android and iOS apps keep the node’s own value', 'в ссылке; приложения для Android и iOS оставляют значение узла', 'у посиланні; застосунки для Android та iOS залишають значення вузла')))}</span>`;
    rows.push([L('TX power', 'Мощность', 'Потужність'), (l.txPower ? `${l.txPower} ${T(L('dBm', 'дБм', 'дБм'))}${capR ? ` <span class="badge warn">${esc(T(L(`sends ${capR.pow}: the ${capR.code} limit`, `передаёт ${capR.pow}: предел ${capR.code}`, `передає ${capR.pow}: межа ${capR.code}`)))}</span>` : ''}` : T(L('region maximum', 'максимум региона', 'максимум регіону'))) + kept]);
    if (!l.txEnabled) rows.push([L('Transmit', 'Передача', 'Передача'), `<span class="badge bad">${esc(T(L('off', 'выключена', 'вимкнена')))}</span>`]);
    if (l.channelNum) rows.push([L('Pinned slot', 'Закреплённый слот', 'Закріплений слот'), String(l.channelNum)]);
    if (l.overrideFreq) rows.push([L('Override frequency', 'Своя частота', 'Власна частота'), mhz(l.overrideFreq)]);
    if (l.offset) rows.push([L('Frequency offset', 'Сдвиг частоты', 'Зсув частоти'), mhz(l.offset)]);
    if (l.overrideDuty) rows.push([L('Duty-cycle limit', 'Лимит передачи', 'Ліміт передачі'), `<span class="badge warn">${esc(T(L('overridden', 'отключён', 'вимкнено')))}</span>`]);
    if (l.ignoreMqtt) rows.push([L('MQTT', 'MQTT', 'MQTT'), T(L('ignores packets that came through MQTT', 'игнорирует пакеты, пришедшие через MQTT', 'ігнорує пакети, що надійшли через MQTT'))]);
    if (l.okToMqtt) rows.push([L('OK to MQTT', 'Разрешение MQTT', 'Дозвіл MQTT'), T(L('lets others upload its packets to MQTT', 'разрешает другим выгружать его пакеты в MQTT', 'дозволяє вивантажувати свої пакети в MQTT')) + kept]);
    if (l.ignoreIncoming) rows.push([L('Ignored nodes', 'Игнорируемые узлы', 'Ігноровані вузли'), String(l.ignoreIncoming)]);
    parts.push(`<dl class="stats">${rows.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
    if (plan) parts.push(...firmwareNotes(plan, c.preset), overrideNote(plan), edgeNote(plan), uaNetNote(plan, c), versionNote(plan, c));
  } else {
    // The node keeps its own radio: unnamed channels take its preset's name, here the form's
    presetName = radioPlan(cfg()).presetName;
    parts.push(callout('', T(set.linkLora
      ? L('This link adds channels, so the apps leave the radio alone: the node keeps its own region, preset and frequency, and the LoRa settings in the link are not applied.', 'Эта ссылка добавляет каналы, поэтому приложения не трогают радио: узел оставит свой регион, пресет и частоту, а настройки LoRa из ссылки не применятся.', 'Це посилання додає канали, тому застосунки не чіпають радіо: вузол залишить свій регіон, пресет і частоту, а налаштування LoRa з посилання не застосуються.')
      : L('This link carries no radio settings, so a node that opens it keeps its own region, preset and frequency.', 'В ссылке нет настроек радио, поэтому узел, открывший её, оставит свой регион, пресет и частоту.', 'У посиланні немає налаштувань радіо, тому вузол, який його відкриє, залишить свій регіон, пресет і частоту.'))
      + ' ' + T(L(`Its channels are added after the node’s own; unnamed ones take the name of the node’s preset, ${esc(presetName)} in the form above.`, `Её каналы добавятся после каналов узла; безымянные получат имя пресета узла, ${esc(presetName)} в форме выше.`, `Його канали додадуться після каналів вузла; безіменні отримають назву пресету вузла, ${esc(presetName)} у формі вище.`))));
  }
  const heads = [L('Channel', 'Канал', 'Канал'), L('Name', 'Имя', 'Назва'), L('Key', 'Ключ', 'Ключ'), L('Hash', 'Хэш', 'Хеш'), L('MQTT', 'MQTT', 'MQTT'), L('Position', 'Координаты', 'Координати')];
  // Channels::getKey: a secondary with no key uses the primary's; fixupChannel blanks "Default" and drops AEAD without a key
  const primaryKey = set.channels.length ? keyInfo(set.channels[0].psk) : null;
  const chans = set.channels.map((c, i) => {
    // Added channels are secondaries: one with no key uses the node's own primary key, which the link does not show
    const borrowed = (set.add || i > 0) && c.psk.length === 0;
    const key = borrowed ? (set.add ? { kind: 'node', bytes: null } : primaryKey) : keyInfo(c.psk);
    const fit = fitName(c.name);
    const stored = fit.name === 'Default' ? '' : fit.name;
    const name = stored || presetName;
    const aead = S.fw === '28' && c.aead && !!key.bytes && key.bytes.length > 0;
    const h = key.bytes ? channelHash(name, key, aead) : null;
    const keyLabel = key.kind === 'simple' ? KEY_TEXT.simple(key.idx) : KEY_TEXT[key.kind];
    const cells = [
      set.add ? T(L('added', 'добавится', 'додасться')) : i === 0 ? T(L('primary', 'основной', 'основний')) : T(L(`secondary ${i}`, `доп. ${i}`, `дод. ${i}`)),
      stored ? `<b>${esc(fit.name)}</b>${fit.cut ? ` <span class="badge bad">${esc(T(L(nBytes.en(fit.bytes), nBytes.ru(fit.bytes), nBytes.uk(fit.bytes))))}</span>` : ''}` : `<b>${esc(presetName)}</b> <span class="fine">${esc(T(c.name ? L('(named “Default”, which counts as the default name)', '(имя «Default» считается именем по умолчанию)', '(назва «Default» вважається назвою за замовчуванням)') : L('(default name)', '(имя по умолчанию)', '(назва за замовчуванням)')))}</span>`,
      `${esc(T(keyLabel))}${borrowed && !set.add ? ' · ' + esc(T(L("the primary channel's key", 'ключ основного канала', 'ключ основного каналу'))) : ''}${key.padded ? ' · ' + esc(T(L('short key, padded with zeros', 'короткий ключ, дополненный нулями', 'короткий ключ, доповнений нулями'))) : ''}${aead ? ' · AEAD' : ''}`,
      h === null ? '—' : `<span class="mono">0x${h.toString(16).padStart(2, '0')}</span>`,
      [c.uplink && T(L('up', 'вверх', 'вгору')), c.downlink && T(L('down', 'вниз', 'вниз'))].filter(Boolean).join(', ') || '—',
      precisionText(c.precision) + (c.muted ? ' · ' + T(L('muted', 'без звука', 'без звуку')) : ''),
    ];
    return { html: `<tr>${cells.map((x, j) => `<td data-label="${esc(T(heads[j]))}">${x}</td>`).join('')}</tr>`, name, key, h, aead };
  });
  for (const c of set.channels) {
    const fit = fitName(c.name);
    if (fit.cut) parts.push(callout('bad', T(L(`<b>“${esc(c.name)}” is ${nBytes.en(fit.bytes)}.</b> A node keeps at most ${NAME_BYTES} bytes of a channel name (${MB_NOTE.en}), so it cannot take this one: its decoder refuses a longer name, and an app may cut it before sending. Cut to “${esc(fit.name)}”, it would have the hash and frequency shown here.`, `<b>«${esc(c.name)}» занимает ${nBytes.ru(fit.bytes)}.</b> Узел хранит не больше ${NAME_BYTES} байт имени канала (${MB_NOTE.ru}), так что такое имя он не примет: декодер отвергает длинное имя, а приложение может обрезать его перед отправкой. Обрезанное до «${esc(fit.name)}», оно получит хэш и частоту, показанные здесь.`, `<b>«${esc(c.name)}» займає ${nBytes.uk(fit.bytes)}.</b> Вузол зберігає не більше ${NAME_BYTES} байтів назви каналу (${MB_NOTE.uk}), тож такої назви він не прийме: декодер відкидає довгу назву, а застосунок може обрізати її перед надсиланням. Обрізана до «${esc(fit.name)}», вона матиме хеш і частоту, показані тут.`))));
  }
  if (chans.length) parts.push(`<div class="scroll"><table class="data stack"><thead><tr>${heads.map(x => `<th>${esc(T(x))}</th>`).join('')}</tr></thead><tbody>${chans.map(c => c.html).join('')}</tbody></table></div>`);
  if (chans.some(c => !['aes128', 'aes256', 'node'].includes(c.key.kind)))
    parts.push(`<p class="hint">${esc(T(L('Channels with a public or no key can be read by anyone with the same channel name and preset.', 'Каналы с общим ключом или без ключа может читать любой, у кого то же имя канала и пресет.', 'Канали зі спільним ключем або без ключа може читати будь-хто, у кого та сама назва каналу й пресет.')))}</p>`);
  return { html: parts.join(''), plan, chans };
}

function renderLinks() {
  const inputs = [['#la', L('Link A', 'Ссылка A', 'Посилання A')], ['#lb', L('Link B', 'Ссылка B', 'Посилання B')]];
  const res = inputs.map(([sel, label]) => {
    const v = $(sel).value;
    if (!v.trim()) return null;
    try { const set = parseLink(v); return { set, label, ...describeLink(set, label) }; }
    catch (e) { return { error: e.message === 'chars' ? LINK_ERR.chars(e.ch) : LINK_ERR[e.message] || LINK_ERR.other, label }; }
  });
  $('#lout').innerHTML = res.map(r => r ? `<div class="link-card">${r.error ? `<h3>${esc(T(r.label))}</h3>` + callout('bad', esc(T(r.error))) : r.html}</div>` : '').join('');
  const [a, b] = res;
  const cmp = [];
  if (a && b && !a.error && !b.error) {
    // Whether the radios hear each other: null when one link does not set the radio
    let hear = null;
    if (a.plan && b.plan) {
      const pa = a.plan.params, pb = b.plan.params;
      // A frequency within a tenth of the bandwidth is the same channel: a crystal correction (offset) is not a split
      const fa = a.plan.freq, fb = b.plan.freq, df = Math.abs(fa - fb), tol = Math.min(pa.bw, pb.bw) / 10000;
      hear = pa.bw === pb.bw && pa.sf === pb.sf && df < tol;
      if (pa.bw !== pb.bw || pa.sf !== pb.sf) cmp.push(callout('bad', T(L(`<b>Different modem.</b> A uses ${modemText(pa)}, B uses ${modemText(pb)}. LoRa radios need the same bandwidth and spreading factor to hear each other.`, `<b>Разные настройки модема.</b> У A ${modemText(pa)}, у B ${modemText(pb)}. Чтобы слышать друг друга, нужны одинаковые полоса и SF.`, `<b>Різні налаштування модема.</b> У A ${modemText(pa)}, у B ${modemText(pb)}. Щоб чути один одного, потрібні однакові смуга й SF.`))));
      else if (!hear) cmp.push(callout('bad', T(L(`<b>Different frequency.</b> A is on ${mhz(fa)}, B on ${mhz(fb)}. They cannot hear each other.`, `<b>Разные частоты.</b> A на ${mhz(fa)}, B на ${mhz(fb)}. Они не слышат друг друга.`, `<b>Різні частоти.</b> A на ${mhz(fa)}, B на ${mhz(fb)}. Вони не чують один одного.`))));
      else {
        const k = num3(df * 1000), bw = kHz(Math.min(pa.bw, pb.bw));
        cmp.push(callout('ok', T(df <= 0.0005
          ? L(`<b>Same frequency and modem.</b> Both use ${mhz(fa)}, ${modemText(pa)}, so the radios hear each other.`, `<b>Частота и модем совпадают.</b> Оба на ${mhz(fa)}, ${modemText(pa)}, так что радио слышат друг друга.`, `<b>Частота й модем збігаються.</b> Обидва на ${mhz(fa)}, ${modemText(pa)}, тож радіо чують одне одного.`)
          : L(`<b>Same frequency and modem.</b> A is on ${mhz(fa)} and B on ${mhz(fb)}, only ${k} kHz apart (a frequency offset): less than a tenth of the ${bw} bandwidth, which LoRa receivers tolerate. With ${modemText(pa)} on both, the radios hear each other.`, `<b>Частота и модем совпадают.</b> A на ${mhz(fa)}, B на ${mhz(fb)}, разница всего ${k} кГц (сдвиг частоты): меньше десятой части полосы ${bw}, это приёмники LoRa выдерживают. С ${modemText(pa)} на обоих узлах радио слышат друг друга.`, `<b>Частота й модем збігаються.</b> A на ${mhz(fa)}, B на ${mhz(fb)}, різниця лише ${k} кГц (зсув частоти): менше десятої частини смуги ${bw}, це приймачі LoRa витримують. З ${modemText(pa)} на обох радіо чують одне одного.`))));
        if (pa.cr !== pb.cr) cmp.push(callout('', T(L('Only the coding rate differs. LoRa sends it in each packet header, so this does not stop reception.', 'Отличается только скорость кодирования. LoRa передаёт её в заголовке пакета, так что приёму это не мешает.', 'Відрізняється лише швидкість кодування. LoRa передає її в заголовку пакета, тож прийманню це не заважає.'))));
        const ra = a.plan.r, rb = b.plan.r;
        if (ra.code !== rb.code) {
          // Name only the limits that differ (RDEF power_limit and duty_cycle)
          const duty = r => r.duty < 100 ? `${fmt(r.duty, 1)}%` : T(L('no limit', 'без лимита', 'без ліміту'));
          const diff = [ra.pow !== rb.pow && L(`power ${ra.pow} and ${rb.pow} dBm`, `мощность ${ra.pow} и ${rb.pow} дБм`, `потужність ${ra.pow} і ${rb.pow} дБм`),
            ra.duty !== rb.duty && L(`duty cycle ${duty(ra)} and ${duty(rb)}`, `лимит передачи ${duty(ra)} и ${duty(rb)}`, `ліміт передачі ${duty(ra)} і ${duty(rb)}`)].filter(Boolean).map(x => T(x)).join('; ');
          cmp.push(diff ? callout('warn', T(L(`The regions differ (${ra.code} and ${rb.code}), and so do their limits: ${diff}.`, `Регионы разные (${ra.code} и ${rb.code}), и лимиты у них разные: ${diff}.`, `Регіони різні (${ra.code} і ${rb.code}), і ліміти в них різні: ${diff}.`)))
            : callout('', T(L(`The regions differ (${ra.code} and ${rb.code}) but have the same power and duty-cycle limits: ${ra.pow} dBm, ${duty(ra)}.`, `Регионы разные (${ra.code} и ${rb.code}), но предел мощности и лимит передачи у них одинаковые: ${ra.pow} дБм, ${duty(ra)}.`, `Регіони різні (${ra.code} і ${rb.code}), але межа потужності й ліміт передачі в них однакові: ${ra.pow} дБм, ${duty(ra)}.`))));
        }
      }
    } else {
      // Why there is no radio to compare: the link keeps the node's own (add, or no LoRa settings), or its region is unknown here
      const why = [[a, 'A'], [b, 'B']].filter(([r]) => !r.plan).map(([r, x]) => r.set.add
        ? L(`Link ${x} adds channels and leaves the node’s radio settings as they are.`, `Ссылка ${x} добавляет каналы и не меняет настройки радио узла.`, `Посилання ${x} додає канали й не змінює налаштувань радіо вузла.`)
        : L(`The region in link ${x} cannot be checked here.`, `Регион в ссылке ${x} здесь не проверить.`, `Регіон у посиланні ${x} тут не перевірити.`));
      const both = !a.plan && !b.plan && a.set.add && b.set.add;
      cmp.push(callout('', (both ? T(L('Neither link sets the radio: both only add channels.', 'Ни одна ссылка не задаёт настройки радио: обе только добавляют каналы.', 'Жодне посилання не задає налаштувань радіо: обидва лише додають канали.')) : why.map(x => T(x)).join(' '))
        + ' ' + T(L('Only the channels are compared.', 'Сравниваются только каналы.', 'Порівнюються лише канали.'))));
    }
    // A channel is shared when name, key and (2.8) AEAD all match: AEAD changes both the hash and the cipher
    const known = (x, y) => x.key.bytes && y.key.bytes;
    const same = (x, y) => known(x, y) && y.name === x.name && y.key.bytes.join() === x.key.bytes.join();
    const shared = a.chans.filter(x => b.chans.some(y => same(x, y) && y.aead === x.aead));
    const aeadDiff = a.chans.filter(x => b.chans.some(y => same(x, y) && y.aead !== x.aead));
    // A channel added without its own key takes its node's primary key, which the link does not carry: when the other
    // link has a channel of that name, the links cannot tell whether the keys match
    const unsure = a.chans.filter(x => !shared.includes(x) && b.chans.some(y => !known(x, y) && y.name === x.name && y.aead === x.aead));
    const names = list => list.map(x => `<b>${esc(x.name)}</b>`).join(', ');
    if (shared.length && hear === false) cmp.push(callout('warn', T(L(`<b>The channels match, but the radios do not.</b> Shared channels: ${names(shared)}. These radios will not hear each other over the air, so the nodes cannot exchange messages directly.`, `<b>Каналы совпадают, а радио — нет.</b> Общие каналы: ${names(shared)}. Эти радио не услышат друг друга в эфире, так что напрямую узлы сообщениями не обменяются.`, `<b>Канали збігаються, а радіо — ні.</b> Спільні канали: ${names(shared)}. Ці радіо не почують одне одного в ефірі, тож напряму вузли повідомленнями не обміняються.`))));
    else if (shared.length) cmp.push(callout('ok', T(hear ? L(`Shared channels: ${names(shared)}. Messages on them can be read on both nodes.`, `Общие каналы: ${names(shared)}. Сообщения в них читаются на обоих узлах.`, `Спільні канали: ${names(shared)}. Повідомлення в них читаються на обох вузлах.`)
      : L(`Shared channels: ${names(shared)}. Messages on them can be read on both nodes once their radios hear each other.`, `Общие каналы: ${names(shared)}. Сообщения в них читаются на обоих узлах, если их радио слышат друг друга.`, `Спільні канали: ${names(shared)}. Повідомлення в них читаються на обох вузлах, якщо їхні радіо чують одне одного.`))));
    else if (!unsure.length) cmp.push(callout('warn', T(hear ? L('<b>No shared channel.</b> The nodes can relay each other’s packets but cannot read each other’s messages: channel name and key must both match.', '<b>Общих каналов нет.</b> Узлы могут ретранслировать пакеты друг друга, но не прочитают сообщения: должны совпадать и имя канала, и ключ.', '<b>Спільних каналів немає.</b> Вузли можуть ретранслювати пакети один одного, але не прочитають повідомлень: мають збігатися і назва каналу, і ключ.')
      : L('<b>No shared channel.</b> To read each other’s messages, the nodes need a channel whose name and key both match.', '<b>Общих каналов нет.</b> Чтобы читать сообщения друг друга, узлам нужен канал, у которого совпадают и имя, и ключ.', '<b>Спільних каналів немає.</b> Щоб читати повідомлення один одного, вузлам потрібен канал, у якого збігаються і назва, і ключ.'))));
    if (unsure.length) cmp.push(callout(shared.length ? '' : 'warn', T(unsure.length === 1
      ? L(`<b>The links cannot tell whether this channel is shared:</b> ${names(unsure)}. At least one link adds it without its own key, so it takes the node’s primary channel key, which the link does not carry. It is shared only if the keys turn out the same; to be sure, copy the channel from one node to the other.`, `<b>По ссылкам не понять, общий ли этот канал:</b> ${names(unsure)}. Хотя бы одна ссылка добавляет его без своего ключа, и он берёт ключ основного канала узла, а этого ключа в ссылке нет. Канал общий, только если ключи совпадут; чтобы не гадать, перенесите канал ссылкой с одного узла на другой.`, `<b>За посиланнями не зрозуміти, чи спільний цей канал:</b> ${names(unsure)}. Принаймні одне посилання додає його без власного ключа, тож він бере ключ основного каналу вузла, а цього ключа в посиланні немає. Канал спільний, лише якщо ключі збігаються; щоб не гадати, перенесіть канал посиланням з одного вузла на інший.`)
      : L(`<b>The links cannot tell whether these channels are shared:</b> ${names(unsure)}. At least one link adds them without their own key, so they take the node’s primary channel key, which the link does not carry. They are shared only if the keys turn out the same; to be sure, copy the channels from one node to the other.`, `<b>По ссылкам не понять, общие ли эти каналы:</b> ${names(unsure)}. Хотя бы одна ссылка добавляет их без своего ключа, и они берут ключ основного канала узла, а этого ключа в ссылке нет. Каналы общие, только если ключи совпадут; чтобы не гадать, перенесите каналы ссылкой с одного узла на другой.`, `<b>За посиланнями не зрозуміти, чи спільні ці канали:</b> ${names(unsure)}. Принаймні одне посилання додає їх без власного ключа, тож вони беруть ключ основного каналу вузла, а цього ключа в посиланні немає. Канали спільні, лише якщо ключі збігаються; щоб не гадати, перенесіть канали посиланням з одного вузла на інший.`))));
    if (aeadDiff.length) cmp.push(callout('bad', T(L(`Same name and key, but AEAD is on for only one node: ${names(aeadDiff)}. Its packets carry another hash and cipher, so the nodes cannot read each other’s messages on it.`, `Имя и ключ совпадают, но AEAD включён только на одном узле: ${names(aeadDiff)}. У его пакетов другой хэш и шифр, так что узлы не прочитают сообщения друг друга в этом канале.`, `Назва й ключ збігаються, але AEAD увімкнено лише на одному вузлі: ${names(aeadDiff)}. Його пакети мають інший хеш і шифр, тож вузли не прочитають повідомлень один одного в цьому каналі.`))));
    const sameNameDiffKey = a.chans.filter(x => b.chans.some(y => known(x, y) && y.name === x.name && y.key.bytes.join() !== x.key.bytes.join()));
    if (sameNameDiffKey.length) cmp.push(callout('bad', T(L(`Same name, different key: ${sameNameDiffKey.map(x => `<b>${esc(x.name)}</b>`).join(', ')}. Copy the channel from one node to the other instead of retyping it.`, `Одинаковое имя, но разные ключи: ${sameNameDiffKey.map(x => `<b>${esc(x.name)}</b>`).join(', ')}. Перенесите канал ссылкой с одного узла на другой, а не набирайте заново.`, `Однакова назва, але різні ключі: ${sameNameDiffKey.map(x => `<b>${esc(x.name)}</b>`).join(', ')}. Перенесіть канал посиланням з одного вузла на інший, а не набирайте заново.`))));
  }
  $('#cmp').innerHTML = cmp.join('');
  // Announce each link's result or error, then the comparison's first finding, as plain text
  show('#linkLive', [...res.filter(Boolean).map(r => `${T(r.label)}: ${r.error ? T(r.error) : T(L('read', 'прочитана', 'прочитано'))}.`), ...(cmp.length ? [plain(cmp[0])] : [])].join(' '), 'textContent');
}

// State, events ----------------------------------------------------------------
function save() {
  const p = new URLSearchParams();
  if (S.fw !== DEFAULTS.fw) p.set('fw', S.fw);
  p.set('r', S.r); p.set('p', S.p);
  if (S.n) p.set('n', S.n);
  if (S.p === 'CUSTOM') { p.set('bw', S.bw); p.set('sf', S.sf); p.set('cr', S.cr); }
  else if (S.pcr) p.set('pcr', S.pcr);
  if (S.s) p.set('s', S.s); if (S.o) p.set('o', S.o); if (S.f) p.set('f', S.f);
  if (S.pki) p.set('pki', '1'); if (S.sig) p.set('sig', '1');
  history.replaceState(null, '', '#' + p.toString());
}
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'msg') { msgEdited = true; render(); return; }
  if (t.id === 'name' && setName(t.value).cut) t.value = S.n;
  if (t.id in NUMS) setNum(t.id, t.value);
  if (t.id === 'pki') S.pki = t.checked;
  if (t.id === 'sig') S.sig = t.checked;
  if (['name', 'sf', 'cr', 'slot', 'ovr', 'off', 'pki', 'sig'].includes(t.id)) render();
});
$('#form').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'fw') { S.fw = t.value; buildForm(); }
  if (t.id === 'region') { S.r = t.value; buildForm(); }
  if (t.id === 'preset') { S.p = t.value; if (S.p === 'CUSTOM') { const pp = presetParams(REGION[S.r].def, REGION[S.r]); S.bw = pp.bw; S.sf = pp.sf; S.cr = pp.cr; } buildForm(); }
  if (t.id === 'bw') { setNum('bw', t.value); if (!('bw' in bad)) t.querySelector('option[disabled]')?.remove(); }   // the link's bad value, now replaced
  if (t.id === 'pcr') S.pcr = +t.value;
  render();
  renderLinks();   // link cards read the form's firmware, region (UNSET links) and preset (add links)
});
$('#form').addEventListener('submit', e => e.preventDefault());
addEventListener('hashchange', () => { readHash(); buildForm(); render(); renderLinks(); });
$('#reset').addEventListener('click', () => {
  Object.assign(S, DEFAULTS); nameCut = null;
  for (const id in bad) delete bad[id];
  msgEdited = false; $('#adv').open = false; buildForm(); render(); renderLinks();
});
['#la', '#lb'].forEach(s => $(s).addEventListener('input', renderLinks));
$('#sample').addEventListener('click', () => { $('#la').value = sampleLink(); renderLinks(); });
$('#clearLinks').addEventListener('click', () => { $('#la').value = ''; $('#lb').value = ''; renderLinks(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); renderLinks(); });

RH.applyDict(D);
buildForm();
render();
