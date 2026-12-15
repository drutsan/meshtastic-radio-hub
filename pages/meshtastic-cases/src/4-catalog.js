// The catalog: which models fit the chosen board and kit, and what their licences let you do.
const USES = {
  home: { name: L('Pocket or desk', 'В кармане или на столе', 'У кишені або на столі'), note: L('Carried or kept indoors', 'С собой или в помещении', 'З собою або в приміщенні') },
  out: { name: L('Outdoors', 'На улице', 'Надворі'), note: L('Mast, roof, tree, solar', 'Мачта, крыша, дерево, солнце', 'Щогла, дах, дерево, сонце') },
};
const BAT_FILTER = {
  '': L('Any, or none', 'Любой или без него', 'Будь-який або без нього'),
  lipo: L('Flat LiPo pouch', 'Плоский LiPo', 'Плаский LiPo'),
  18650: L('One 18650 cell', 'Один элемент 18650', 'Один елемент 18650'),
  '2x18650': L('Two 18650 cells', 'Два элемента 18650', 'Два елементи 18650'),
  21700: L('One 21700 cell', 'Один элемент 21700', 'Один елемент 21700'),
};
// Integer-like keys come first in a JS object, so the menu takes its order from here.
const BAT_ORDER = ['', 'lipo', '18650', '2x18650', '21700'];
const BAT_BADGE = { lipo: L('flat LiPo', 'плоский LiPo', 'плаский LiPo'), 18650: '18650', '2x18650': L('two 18650', 'два 18650', 'два 18650'), 21700: '21700' };

function pick(f) {
  return MODELS.filter(m => m.fits.includes(f.b)
    && (!f.bat || m.bat.includes(f.bat))
    && (!f.sell || (LICENSES[m.lic].sell && !m.terms))
    && !!f.out === !!m.out
    && (!f.gps || m.gps)
    && (!f.sma || m.sma))
    .sort((a, b) => b.makes - a.makes || a.name.localeCompare(b.name));
}

// The licence in plain words, one short sentence for each thing a person may want to do.
function licWords(m) {
  const l = LICENSES[m.lic], out = [L('You may print it for yourself.', 'Печатать для себя можно.', 'Друкувати для себе можна.')];
  if (m.terms === 'ask' && l.sell) out.push(L('You may sell prints only after you contact the author: the author’s text asks for it.', 'Продавать отпечатки можно, только сначала связавшись с автором: так сказано в тексте автора.', 'Продавати надруковані копії можна, лише спершу зв’язавшись з автором: так сказано в тексті автора.'));
  else if (l.sell) out.push(L('You may sell prints.', 'Продавать отпечатки можно.', 'Продавати надруковані копії можна.'));
  else out.push(L('You may not sell prints.', 'Продавать отпечатки нельзя.', 'Продавати надруковані копії не можна.'));
  if (m.lic === 'SDFL') out.push(L('You may not pass the files on.', 'Передавать файлы другим нельзя.', 'Передавати файли іншим не можна.'));
  out.push({
    yes: L('You may share a changed version.', 'Изменённую версию можно выкладывать.', 'Змінену версію можна викладати.'),
    same: L('You may share a changed version under the same licence.', 'Изменённую версию можно выкладывать под той же лицензией.', 'Змінену версію можна викладати під тією самою ліцензією.'),
    no: L('You may not share a changed version.', 'Изменённую версию выкладывать нельзя.', 'Змінену версію викладати не можна.'),
  }[l.remix]);
  if (l.credit) out.push(L('Name the author.', 'Указывайте автора.', 'Вказуйте автора.'));
  return out.map(x => T(x)).join(' ');
}

function modelCard(m, board) {
  const l = LICENSES[m.lic];
  const tags = [];
  for (const b of m.bat) tags.push(['', BAT_BADGE[b]]);
  if (m.gps && !board.gps) tags.push(['', L('room for GPS', 'место под GPS', 'місце під GPS')]);
  if (m.sma) tags.push(['', L('SMA antenna', 'антенна SMA', 'антена SMA')]);
  if (m.out) tags.push(['', L('outdoor', 'для улицы', 'для вулиці')]);
  if (LICENSES[m.lic].sell && !m.terms) tags.push(['ok', L('prints may be sold', 'отпечатки можно продавать', 'надруковані копії можна продавати')]);
  const others = m.fits.filter(b => b !== board.id).map(b => BOARDS.find(x => x.id === b).name);
  const licName = l.url ? `<a href="${l.url}" rel="license noopener" target="_blank">${esc(l.name)}</a>` : esc(l.name);
  return `<article class="link-card">
<h3><a href="https://www.printables.com/model/${m.id}" rel="noopener" target="_blank">${esc(m.name)}</a></h3>
<p class="fine">${esc(T(L(`by ${m.by}`, `автор: ${m.by}`, `автор: ${m.by}`)))} · ${esc(T(L(`Posted prints: ${m.makes}`, `Выложенных отпечатков: ${m.makes}`, `Фото надрукованих копій: ${m.makes}`)))} · ${esc(T(L(`updated ${m.upd}`, `обновлено ${m.upd}`, `оновлено ${m.upd}`)))}</p>
${tags.length ? `<p>${tags.map(([c, t]) => `<span class="badge${c ? ' ' + c : ''}">${esc(T(t))}</span>`).join(' ')}</p>` : ''}
${others.length ? `<p class="fine">${esc(T(L('Also fits: ', 'Подходит и для: ', 'Пасує й для: ')))}${esc(others.join(', '))}</p>` : ''}
<p>${esc(T(L('Notes: ', 'Особенности: ', 'Особливості: ')))}${esc(T(m.hw))}.${m.note ? ' ' + esc(T(m.note)) : ''}${m.step ? ' ' + esc(T(N.step)) : ''}</p>
<p class="fine">${licName}: ${esc(licWords(m))}</p>
${m.terms === 'personal' ? `<p class="callout warn">${esc(T(N.tonyg))}</p>` : ''}
</article>`;
}

function renderList() {
  const id = S.b, board = BOARDS.find(x => x.id === id);
  if (READY[id]) {
    $('#list').innerHTML = `<p class="callout ok">${esc(T(L(`The ${READY[id]} comes in its own case. Search Printables for its name for mounts, belt clips and covers made for it.`, `${READY[id]} продаётся в своём корпусе. Крепления, клипсы и накладки для него ищите на Printables по названию.`, `${READY[id]} продається у власному корпусі. Кріплення, кліпси й накладки для нього шукайте на Printables за назвою.`)))}</p>`;
    return;
  }
  const all = MODELS.filter(m => m.fits.includes(id));
  if (!all.length) {
    const ours = id === 'ebytes3' ? `<p class="callout ok">${esc(T(L('Our own flat case below fits this build with the YD-ESP32-S3 board and the E22-400M30S module. Other ESP32-S3 boards have other sizes.', 'Наш плоский корпус ниже подходит для этой сборки на плате YD-ESP32-S3 с модулем E22-400M30S. У других плат ESP32-S3 другие размеры.', 'Наш плаский корпус нижче пасує для цієї збірки на платі YD-ESP32-S3 з модулем E22-400M30S. Інші плати ESP32-S3 мають інші розміри.')))} <a href="#own" data-go="own">${esc(T(L('See the case.', 'Смотреть корпус.', 'Дивитися корпус.')))}</a></p>` : '';
    $('#list').innerHTML = ours + `<p class="callout warn">${esc(T(L('The catalog has no cases for this build: its parts sit on a board of your own, so no two are the same.', 'Для этой сборки в каталоге корпусов нет: её детали стоят на вашей собственной плате, и двух одинаковых не бывает.', 'Для цієї збірки в каталозі корпусів немає: її деталі стоять на вашій власній платі, і двох однакових не буває.')))} <a href="#gen" data-go="gen">${esc(T(L('Make a box to its sizes below.', 'Сделайте коробку под её размеры ниже.', 'Зробіть коробку під її розміри нижче.')))}</a></p>`;
    return;
  }
  const f = { b: id, bat: S.bat, sell: S.sell, out: S.out, gps: S.gps && !board.gps, sma: S.sma };
  const r = pick(f);
  let h = board.id === 'promicro' ? `<p class="callout warn">${esc(T(N.faketec))}</p>` : '';
  if (!r.length) {
    const drop = [];
    if (S.bat && pick({ ...f, bat: '' }).length) drop.push(L('the battery type', 'тип аккумулятора', 'тип акумулятора'));
    if (f.gps && pick({ ...f, gps: false }).length) drop.push(L('room for GPS', 'место под GPS', 'місце під GPS'));
    if (S.sma && pick({ ...f, sma: false }).length) drop.push(L('the SMA antenna', 'антенна SMA', 'антена SMA'));
    if (S.sell && pick({ ...f, sell: false }).length) drop.push(L('selling prints', 'продажа отпечатков', 'продаж надрукованих копій'));
    if (pick({ ...f, out: !f.out }).length) drop.push(L('where it will live', 'где будет стоять', 'де стоятиме'));
    const dl = drop.map(x => T(x)).join(', ');
    h += `<p class="callout warn">${esc(T(dl
      ? L(`No model in the catalog has all of this. Drop one of: ${dl}.`, `Ни одна модель каталога не подходит под всё сразу. Уберите одно из условий: ${dl}.`, `Жодна модель каталогу не підходить під усе одразу. Приберіть одну з умов: ${dl}.`)
      : L('No model in the catalog has all of this. Drop some of the conditions.', 'Ни одна модель каталога не подходит под всё сразу. Уберите часть условий.', 'Жодна модель каталогу не підходить під усе одразу. Приберіть частину умов.')))} <a href="#gen" data-go="gen">${esc(T(L('Or make a box to your sizes below.', 'Или сделайте коробку под свои размеры ниже.', 'Або зробіть коробку під свої розміри нижче.')))}</a></p>`;
  } else {
    h += `<p class="hint">${esc(T(L(`${r.length} of ${all.length} for this board, the most printed first. Read on Printables on ${CHECKED}.`, `${r.length} из ${all.length} для этой платы, сначала самые печатаемые. Данные Printables на ${CHECKED}.`, `${r.length} з ${all.length} для цієї плати, спершу ті, що друкують найчастіше. Дані Printables на ${CHECKED}.`)))}</p>`;
    h += r.map(m => modelCard(m, board)).join('');
  }
  $('#list').innerHTML = h;
}
