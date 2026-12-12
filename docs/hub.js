"use strict";
// Radio hub shell: language switch, shared strings and small helpers for every tool page.
(() => {
  const HUB = {"shell":{"skip":{"en":"Skip to content","ru":"Перейти к содержимому"},"top1":{"en":"Radio hub.","ru":"Радиохаб."},"top2":{"en":"Free tools for Meshtastic and LoRa. Everything runs in your browser.","ru":"Бесплатные инструменты для Meshtastic и LoRa. Всё работает в браузере."},"store":{"en":"Find a tool","ru":"Найти программу"},"guides":{"en":"Guides","ru":"Руководства"},"recover":{"en":"Recover download","ru":"Восстановить загрузку"},"support":{"en":"Support","ru":"Поддержка"},"menu":{"en":"Menu","ru":"Меню"},"footIntro":{"en":"Free browser tools for Meshtastic and LoRa radio. Calculations run on your device; nothing is sent anywhere.","ru":"Бесплатные браузерные инструменты для Meshtastic и LoRa. Всё считается на вашем устройстве, ничего никуда не отправляется."},"source":{"en":"Source code (MIT)","ru":"Исходный код (MIT)"},"privacy":{"en":"Privacy","ru":"Конфиденциальность"},"license":{"en":"Licenses","ru":"Лицензии"},"terms":{"en":"Terms","ru":"Условия"},"tm":{"en":"Unofficial community tools, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.","ru":"Неофициальные инструменты сообщества, не связаны с Meshtastic LLC и не одобрены ею. Meshtastic® — зарегистрированная торговая марка Meshtastic LLC."},"open":{"en":"Open","ru":"Открыть"},"ghBase":{"en":"© 2026 Perunlight. Source code under the MIT license.","ru":"© 2026 Perunlight. Исходный код под лицензией MIT."}},"hub":{"name":{"en":"Radio hub","ru":"Радиохаб"},"title":{"en":"Radio hub: free Meshtastic and LoRa tools","ru":"Радиохаб: бесплатные инструменты для Meshtastic и LoRa"},"desc":"Free browser tools for Meshtastic and LoRa radio: pick a board, find your channel frequency and airtime, work out a link budget and antenna lengths, and read a boot log. Nothing is uploaded.","kicker":{"en":"Free tools · Meshtastic and LoRa","ru":"Бесплатные инструменты · Meshtastic и LoRa"},"lede":{"en":"Pick the hardware, work out the channel, the link and the antenna, and read the boot log when a node will not start. Every calculation runs in your browser; nothing is uploaded.","ru":"Подберите железо, рассчитайте канал, радиолинию и антенну, а если узел не запускается, разберите его лог загрузки. Всё считается в браузере, ничего никуда не отправляется."},"a1h":{"en":"How these tools work","ru":"Как это работает"},"a1":{"en":"Each page is a small static app. Your inputs, logs and channel links stay in your browser: there is no account, no tracking and no server-side processing.","ru":"Каждая страница — небольшое статическое приложение. Введённые данные, логи и ссылки каналов остаются в вашем браузере: без регистрации, без слежки и без обработки на сервере."},"a2h":{"en":"Where the numbers come from","ru":"Откуда цифры"},"a2":{"en":"Regions, presets, frequency slots, airtime and limits follow the Meshtastic firmware source; radio and cable figures follow manufacturer datasheets. Each tool lists its sources. Check results against your own hardware and local rules.","ru":"Регионы, пресеты, частотные слоты, эфирное время и лимиты взяты из исходников прошивки Meshtastic, характеристики радио и кабелей — из даташитов производителей. У каждого инструмента указаны источники. Сверяйте результат со своим железом и местными правилами."},"srcH":{"en":"Sources","ru":"Источники"},"linksH":{"en":"Links","ru":"Ссылки"}},"groups":{"plan":{"id":"plan","name":{"en":"Plan a node","ru":"Спланировать узел"},"text":{"en":"Choose a board, then check the frequency, the airtime and the range before you buy parts or climb a mast.","ru":"Выберите плату, затем проверьте частоту, эфирное время и дальность, прежде чем покупать детали или лезть на мачту."}},"build":{"id":"build","name":{"en":"Build","ru":"Собрать"},"text":{"en":"Cut lengths for simple antennas you can make from wire, tube and coax.","ru":"Размеры простых антенн, которые можно сделать из провода, трубки и кабеля."}},"fix":{"id":"fix","name":{"en":"Fix","ru":"Починить"},"text":{"en":"When a node does not start its radio, the boot log usually says why.","ru":"Если узел не запускает радио, причина обычно видна в логе загрузки."}}},"tools":{"meshtastic-node-planner":{"short":{"en":"Planner","ru":"Конструктор"},"name":{"en":"Node planner","ru":"Конструктор узла"},"title":{"en":"Meshtastic node planner","ru":"Конструктор узла Meshtastic"},"kicker":{"en":"Plan · hardware","ru":"План · железо"},"lede":{"en":"Answer four questions. The page picks a board, says which band version to buy, lists the other parts and gives a setup checklist.","ru":"Ответьте на четыре вопроса. Страница подберёт плату, подскажет, какую частотную версию брать, соберёт список остальных деталей и чек-лист настройки."},"card":{"en":"Region, use and build style in; a ranked board choice, the band version to buy, a parts list and a solar estimate out.","ru":"На входе регион, задача и способ сборки; на выходе подходящая плата, нужная частотная версия, список деталей и расчёт солнечной панели."}},"meshtastic-channel-calculator":{"short":{"en":"Channel","ru":"Канал"},"name":{"en":"Channel calculator","ru":"Калькулятор канала"},"title":{"en":"Meshtastic channel calculator: frequency, airtime, channel links","ru":"Калькулятор канала Meshtastic: частота, эфир, ссылки каналов"},"kicker":{"en":"Plan · frequency and airtime","ru":"План · частота и эфир"},"lede":{"en":"Find the exact frequency your mesh uses, how long each message stays on air and how much your region lets you send. Paste a channel link to see what it sets, or compare two nodes that cannot hear each other.","ru":"Узнайте точную частоту вашей сети, сколько эфира занимает сообщение и сколько разрешает передавать регион. Вставьте ссылку канала, чтобы увидеть её настройки, или сравните два узла, которые не слышат друг друга."},"card":{"en":"The frequency slot your channel name picks, time on air for every preset, your duty-cycle budget, and a decoder for channel links and QR codes.","ru":"Частотный слот, который выбирает имя канала, эфирное время для каждого пресета, лимит передачи в регионе и разбор ссылок каналов из QR-кодов."}},"lora-link-budget":{"short":{"en":"Link","ru":"Радиолиния"},"name":{"en":"Link budget","ru":"Калькулятор радиолинии"},"title":{"en":"LoRa link budget and range calculator","ru":"Калькулятор радиолинии LoRa: запас и дальность"},"kicker":{"en":"Plan · range","ru":"План · дальность"},"lede":{"en":"Power, antennas, cable and preset in; link margin, line-of-sight range, radio horizon and the mast height that clears the Fresnel zone out.","ru":"На входе мощность, антенны, кабель и пресет; на выходе запас по затуханию, дальность в прямой видимости, радиогоризонт и высота мачты, при которой зона Френеля свободна."},"card":{"en":"Link margin for a Meshtastic preset, free-space and horizon range, cable and connector losses, and the Fresnel clearance a path needs.","ru":"Запас радиолинии для пресета Meshtastic, дальность в свободном пространстве и до горизонта, потери в кабеле и разъёмах и просвет зоны Френеля."}},"lora-antenna-calculator":{"short":{"en":"Antenna","ru":"Антенна"},"name":{"en":"Antenna calculator","ru":"Калькулятор антенн"},"title":{"en":"LoRa antenna calculator: ground plane, dipole, J-pole, collinear","ru":"Калькулятор антенн LoRa: GP, диполь, J-pole, коллинеар"},"kicker":{"en":"Build · antennas","ru":"Сборка · антенны"},"lede":{"en":"Cut lengths for a ground plane, a dipole, a J-pole and a coaxial collinear at your exact frequency, plus SWR in plain numbers.","ru":"Размеры GP, диполя, J-pole и коаксиального коллинеара на вашу точную частоту, плюс КСВ простыми словами."},"card":{"en":"Element and radial lengths for the usual DIY antennas at your frequency, with the coax velocity factor and what an SWR reading costs you.","ru":"Длины элементов и противовесов для популярных самодельных антенн на вашу частоту, с учётом коэффициента укорочения кабеля и того, во что обходится КСВ."}},"meshtastic-boot-log-doctor":{"short":{"en":"Boot log","ru":"Лог загрузки"},"name":{"en":"Boot log doctor","ru":"Разбор лога загрузки"},"title":{"en":"Meshtastic boot log doctor","ru":"Разбор лога загрузки Meshtastic"},"kicker":{"en":"Fix · radio does not start","ru":"Починить · радио не запускается"},"lede":{"en":"Paste a Meshtastic node's serial boot log. The page explains why the LoRa radio did or did not start.","ru":"Вставьте лог загрузки узла Meshtastic из последовательного порта. Страница объяснит, почему радио LoRa запустилось или нет."},"card":{"en":"RadioLib codes, TCXO and crystal mismatches, SPI wiring, region and brownouts, explained in plain language with what to do next.","ru":"Коды RadioLib, ошибки TCXO и кварца, проводка SPI, регион и просадки питания простыми словами и с подсказкой, что делать."}}}};
  const KEY = 'rh-lang';
  const guess = /^(ru|uk|be|kk)\b/i.test(navigator.language || '') ? 'ru' : 'en';
  let lang;
  try { lang = localStorage.getItem(KEY) || guess; } catch (e) { lang = guess; }
  if (lang !== 'en' && lang !== 'ru') lang = 'en';
  const subs = [];
  const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en ?? '');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lookup = key => key.split('.').reduce((v, k) => (v == null ? v : v[k]), HUB);
  const fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n))
    ? n.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—';

  function applyShell() {
    document.documentElement.lang = lang;
    $$('[data-s]').forEach(e => { const v = lookup(e.dataset.s); if (v) e.textContent = T(v); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const t = document.body.dataset.title;
    if (t) { const v = lookup(t); if (v) document.title = `${T(v)} | Perunlight`; }
  }
  function applyDict(dict) {
    $$('[data-i]').forEach(e => { const v = dict[e.dataset.i]; if (v) e.textContent = T(v); });
    $$('[data-ih]').forEach(e => { const v = dict[e.dataset.ih]; if (v) e.innerHTML = T(v); });
    $$('[data-ip]').forEach(e => { const v = dict[e.dataset.ip]; if (v) e.placeholder = T(v); });
    $$('[data-il]').forEach(e => { const v = dict[e.dataset.il]; if (v) e.setAttribute('aria-label', T(v)); });
  }
  function setLang(l) {
    if (l !== 'en' && l !== 'ru') return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
    applyShell();
    subs.forEach(f => f(l));
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  async function copyText(text, okEl, fallbackEl, okMsg, failMsg) {
    try {
      await navigator.clipboard.writeText(text);
      if (okEl) { okEl.textContent = okMsg; setTimeout(() => { okEl.textContent = ''; }, 2500); }
      if (fallbackEl) fallbackEl.hidden = true;
    } catch (e) {
      if (okEl) okEl.textContent = failMsg;
      if (fallbackEl) { fallbackEl.hidden = false; fallbackEl.value = text; fallbackEl.focus(); fallbackEl.select(); }
    }
  }

  // Phone layout for stacked tables: copy each column head into its cells
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('table.stack td:not([data-label])')) {
      let i = 0, q = c;
      while ((q = q.previousElementSibling)) i += q.colSpan;
      c.dataset.label = c.closest('table').rows[0]?.cells[i]?.textContent || '';
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.RH = { get lang() { return lang; }, T, $, $$, esc, fmt, lookup, applyDict, setLang, copyText, onLang: f => subs.push(f) };
  applyShell();
})();
