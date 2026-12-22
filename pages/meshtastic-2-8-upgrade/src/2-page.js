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
