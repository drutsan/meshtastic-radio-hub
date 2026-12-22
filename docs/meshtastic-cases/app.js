"use strict";
{
// Printable cases: the catalog of other people's models, and the board sizes for the case generator.
const { T, $, $$, esc, fmt } = RH;
const L = (en, ru, uk) => ({ en, ru, uk });

// The day the catalog was read from Printables (licence, author, last update and the "makes" count:
// how many people posted a photo of their own print).
const CHECKED = '2026-12-14';

// Licences as Printables states them on each model, in plain words.
// sell: may you sell prints; remix: may you share a changed version; credit: must you name the author.
const LICENSES = {
  'CC0': { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', sell: true, remix: 'yes', credit: false },
  'CC-BY': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', sell: true, remix: 'yes', credit: true },
  'CC-BY-SA': { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/', sell: true, remix: 'same', credit: true },
  'CC-BY-NC': { name: 'CC BY-NC 4.0', url: 'https://creativecommons.org/licenses/by-nc/4.0/', sell: false, remix: 'yes', credit: true },
  'CC-BY-NC-SA': { name: 'CC BY-NC-SA 4.0', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', sell: false, remix: 'same', credit: true },
  'CC-BY-NC-ND': { name: 'CC BY-NC-ND 4.0', url: 'https://creativecommons.org/licenses/by-nc-nd/4.0/', sell: false, remix: 'no', credit: true },
  // Printables' own licence: printing for yourself only, no sharing the files, no selling prints.
  'SDFL': { name: 'Printables Standard Digital File License', url: null, sell: false, remix: 'no', credit: false },
};

// Boards from the node planner that need a case. gps: the board has GPS on it, so "room for a GPS module" does not apply.
const BOARDS = [
  { id: 'heltecv3', name: 'Heltec V3' },
  { id: 'heltecv4', name: 'Heltec V4' },
  { id: 'tracker', name: 'Heltec Wireless Tracker V1.1', gps: true },
  { id: 'trackerv2', name: 'Heltec Wireless Tracker V2', gps: true },
  { id: 't114', name: 'Heltec Mesh Node T114' },
  { id: 'tbeams', name: 'LILYGO T-Beam Supreme', gps: true },
  { id: 't3s3', name: 'LILYGO T3-S3' },
  { id: 'rak4631', name: 'RAK WisBlock RAK4631 + RAK19007' },
  { id: 'xiao', name: 'Seeed XIAO nRF52840 + Wio-SX1262 kit' },
  { id: 'wiol1', name: 'Seeed Wio Tracker L1', gps: true },
  { id: 'promicro', name: 'Pro Micro nRF52840 + Ebyte E22' },
  { id: 'ebytes3', name: 'ESP32-S3 DevKit + Ebyte E22' },
];
// Ready-made devices from the planner: they come in their own case.
const READY = {
  t1000e: 'Seeed SenseCAP T1000-E', techo: 'LILYGO T-Echo', pocketv3: 'RAK WisMesh Pocket V3', meshpocket: 'Heltec MeshPocket',
  tdeckplus: 'LILYGO T-Deck Plus', tpager: 'LILYGO T-LoRa Pager', rak2560: 'RAK WisMesh Repeater', solarnode: 'Seeed SenseCAP Solar Node',
  stationg2: 'Station G2', stationg3: 'Station G3',
};

// Notes shared by several models.
const N = {
  tonyg: L('The author\u2019s text says the models are for personal use only.', 'В тексте автора сказано: модели только для личного использования.', 'У тексті автора сказано: моделі лише для особистого використання.'),
  step: L('Files are STEP only: open them in PrusaSlicer or Bambu Studio, or export STL from a CAD program.', 'Файлы только в STEP: откройте их в PrusaSlicer или Bambu Studio либо выгрузите STL из CAD-программы.', 'Файли лише у STEP: відкрийте їх у PrusaSlicer чи Bambu Studio або вивантажте STL із CAD-програми.'),
  faketec: L('For the Faketec carrier board, which takes the small E22-xxxM22S module, not the 1 W E22-400M30S.', 'Для платы-носителя Faketec: она под маленький модуль E22-xxxM22S, а не под модуль на 1 Вт E22-400M30S.', 'Для плати-носія Faketec: вона під маленький модуль E22-xxxM22S, а не під модуль на 1 Вт E22-400M30S.'),
};

// The catalog. id: the Printables model number. fits: board ids. bat: batteries it has room for
// (lipo: a flat pouch cell; 18650, 2x18650, 21700); empty when the author does not say. gps: room for a
// GPS module. sma: an SMA antenna through the case. out: made for outdoors. hw: what else it needs.
// terms: the author adds conditions beyond the licence (personal: personal use only; ask: ask before selling).
const MODELS = [
  { id: '741974', name: 'H1 - Case for Heltec V3 running Meshtastic', by: 'muzi.works', lic: 'CC-BY-NC-SA', makes: 164, upd: '2024-12-10', fits: ['heltecv3'], bat: ['lipo'], sma: true,
    hw: L('one M3 screw into a tapped post', 'один винт M3 в нарезанную стойку', 'один гвинт M3 у нарізану стійку'), note: L('Battery up to 48 × 30 × 8 mm (extended back: 10 mm thick).', 'Аккумулятор до 48 × 30 × 8 мм (с удлинённой задней крышкой — до 10 мм толщиной).', 'Акумулятор до 48 × 30 × 8 мм (з подовженою задньою кришкою — до 10 мм завтовшки).') },
  { id: '561389', name: 'Heltec v3 case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 144, upd: '2024-04-29', fits: ['heltecv3'], bat: ['lipo', '18650'], sma: true, terms: 'personal',
    hw: L('four M3×20 screws and nuts', 'четыре винта M3×20 с гайками', 'чотири гвинти M3×20 з гайками'), note: L('Flat battery up to 70 × 28 × 16 mm, or an 18650 in the deeper back.', 'Плоский аккумулятор до 70 × 28 × 16 мм или 18650 в глубокой задней крышке.', 'Плаский акумулятор до 70 × 28 × 16 мм або 18650 у глибокій задній кришці.') },
  { id: '466818', name: 'Heltec v3-mini case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 69, upd: '2024-04-29', fits: ['heltecv3'], bat: ['lipo'], sma: true, terms: 'personal',
    hw: L('four M3×20 screws and nuts', 'четыре винта M3×20 с гайками', 'чотири гвинти M3×20 з гайками') },
  { id: '1326866', name: 'H1+ - Enhanced H1 Case for Heltec V3/Heltec V4', by: 'vascosim', lic: 'CC-BY-NC-SA', makes: 53, upd: '2025-12-03', fits: ['heltecv3', 'heltecv4'], bat: ['lipo'], gps: true, sma: true,
    hw: L('snaps together, one M3 screw', 'защёлкивается, один винт M3', 'защіпається, один гвинт M3'), note: L('Battery up to 65 × 35 × 10 mm (3000 mAh), room for a small GPS module.', 'Аккумулятор до 65 × 35 × 10 мм (3000 мА·ч), есть место под маленький GPS-модуль.', 'Акумулятор до 65 × 35 × 10 мм (3000 мА·год), є місце під маленький GPS-модуль.') },
  { id: '1452339', name: 'H1+ 18650 battery with Heltec v4 / v3 compatibility', by: 'Abstract445', lic: 'CC-BY-NC-SA', makes: 11, upd: '2026-10-11', fits: ['heltecv3', 'heltecv4'], bat: ['18650'],
    hw: L('heat-set inserts; battery contacts from an old holder or folded foil', 'вплавляемые вставки; контакты для аккумулятора из старого держателя или сложенной фольги', 'вплавні вставки; контакти для акумулятора зі старого тримача або складеної фольги') },
  { id: '797822', name: 'Bender Battery Case for the Heltec V3 & Heltec T114', by: 'zerofox3D', lic: 'SDFL', makes: 30, upd: '2025-12-09', fits: ['heltecv3', 't114'], bat: ['18650'], sma: true,
    hw: L('an 18650 holder, optional power switch', 'держатель 18650, по желанию выключатель', 'тримач 18650, за бажанням вимикач') },
  { id: '920722', name: 'Heltec LoRa 32 V3 HT Pocket Case', by: 'Alley Cat', lic: 'CC-BY', makes: 48, upd: '2026-08-29', fits: ['heltecv3'], bat: ['lipo'], sma: true, terms: 'ask',
    hw: L('M2 and M2.5 heat-set inserts', 'вплавляемые вставки M2 и M2,5', 'вплавні вставки M2 і M2,5'), note: L('Made for a 2000 mAh flat battery; a version with an SMA antenna.', 'Под плоский аккумулятор 2000 мА·ч; есть версия с антенной SMA.', 'Під плаский акумулятор 2000 мА·год; є версія з антеною SMA.') },
  { id: '1519914', name: 'Heltec LoRa 32 V4/V3 Pocket Pager Case', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 29, upd: '2026-08-29', fits: ['heltecv4', 'heltecv3'], bat: ['lipo'], gps: true, sma: true, terms: 'ask',
    hw: L('M2 and M2.5 heat-set inserts', 'вплавляемые вставки M2 и M2,5', 'вплавні вставки M2 і M2,5'), note: L('Made for a 2000 mAh flat battery; versions with and without GPS and SMA.', 'Под плоский аккумулятор 2000 мА·ч; есть версии с GPS и SMA и без них.', 'Під плаский акумулятор 2000 мА·год; є версії з GPS і SMA та без них.') },
  { id: '1475361', name: 'H1++ Case for Heltec v4 for 2 x 18650 battery', by: 'AWHunter', lic: 'CC-BY-NC-SA', makes: 12, upd: '2025-11-09', fits: ['heltecv4'], bat: ['2x18650'],
    hw: L('two M3×12 screws for the clamp', 'два винта M3×12 для хомута', 'два гвинти M3×12 для хомута') },
  { id: '1533100', name: 'Heltec V4 18650 compact case', by: 'nonsintetic', lic: 'CC-BY-SA', makes: 7, upd: '2026-07-18', fits: ['heltecv4'], bat: ['18650'], gps: true, sma: true,
    hw: L('magnets for the end cap', 'магниты для торцевой крышки', 'магніти для торцевої кришки') },
  { id: '1710494', name: 'Screwless heltec v4 case (soldered pin headers, optional GNSS)', by: 'forgemo', lic: 'CC-BY-NC-SA', makes: 2, upd: '2026-08-29', fits: ['heltecv4'], bat: ['lipo'], gps: true, sma: true,
    hw: L('no screws: the lid is a press fit', 'без винтов: крышка держится на трении', 'без гвинтів: кришка тримається на терті'), note: L('For a board with soldered pin headers; 2000 or 3000 mAh flat battery.', 'Для платы с впаянными штыревыми разъёмами; плоский аккумулятор на 2000 или 3000 мА·ч.', 'Для плати з упаяними штирьовими роз’ємами; плаский акумулятор на 2000 або 3000 мА·год.') },
  { id: '1876388', name: 'Heltec V4 MeshCore/Meshtastic Solar Tree Node', by: 'TapRackBang', lic: 'CC-BY-NC-SA', makes: 2, upd: '2026-10-15', fits: ['heltecv4'], bat: ['lipo'], sma: true, out: true,
    hw: L('M3 heat-set inserts, three small 6 V solar panels with diodes; print in ASA', 'вплавляемые вставки M3, три маленькие солнечные панели на 6 В с диодами; печатать из ASA', 'вплавні вставки M3, три маленькі сонячні панелі на 6 В з діодами; друкувати з ASA') },
  { id: '616628', name: 'Heltec Wireless Tracker case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 41, upd: '2024-08-23', fits: ['tracker'], bat: ['lipo', '18650'], sma: true, terms: 'personal',
    hw: L('four M3×20 screws and nuts', 'четыре винта M3×20 с гайками', 'чотири гвинти M3×20 з гайками'), note: L('Flat battery up to 70 × 28 × 16 mm, or an 18650.', 'Плоский аккумулятор до 70 × 28 × 16 мм или 18650.', 'Плаский акумулятор до 70 × 28 × 16 мм або 18650.') },
  { id: '968697', name: 'Heltec Wireless Tracker Case', by: 'mclark', lic: 'CC-BY-SA', makes: 3, upd: '2024-08-19', fits: ['tracker'], bat: ['lipo'],
    hw: L('loops for a wrist strap', 'петли для ремешка', 'петлі для ремінця') },
  { id: '1216996', name: 'Heltec Wireless Tracker Case', by: 'shaunhey', lic: 'CC-BY-SA', makes: 1, upd: '2025-03-05', fits: ['tracker'], bat: ['lipo'], sma: true,
    hw: L('M3 screws; print the screw holes with supports', 'винты M3; отверстия под винты печатать с поддержками', 'гвинти M3; отвори під гвинти друкувати з підтримками'), note: L('Made for a 1000 mAh MakerFocus battery.', 'Под аккумулятор MakerFocus на 1000 мА·ч.', 'Під акумулятор MakerFocus на 1000 мА·год.') },
  { id: '1936831', name: 'Heltec T096 or Wireless Tracker v2 Case', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 0, upd: '2026-12-01', fits: ['trackerv2'], bat: ['lipo'], sma: true, terms: 'ask',
    hw: L('M2 and M2.5 heat-set inserts', 'вплавляемые вставки M2 и M2,5', 'вплавні вставки M2 і M2,5') },
  { id: '1746080', name: 'Heltec Mesh Node T096 / Heltec Wireless Tracker V2 case for lipo battery', by: 'ChimeraX', lic: 'CC-BY-NC-SA', makes: 2, upd: '2026-06-06', fits: ['trackerv2'], bat: ['lipo'], sma: true, step: true,
    hw: L('M2.5 and M3 screws', 'винты M2,5 и M3', 'гвинти M2,5 і M3'), note: L('Battery bay for an LP103454 cell, or a bigger one of 57 × 37 × 11 mm.', 'Отсек под аккумулятор LP103454 или побольше, 57 × 37 × 11 мм.', 'Відсік під акумулятор LP103454 або більший, 57 × 37 × 11 мм.') },
  { id: '1767360', name: 'Heltec T096 / Wireless Tracker v2 21700 cell Mesh Node', by: 'Ty.P', lic: 'CC-BY-NC-SA', makes: 0, upd: '2026-06-28', fits: ['trackerv2'], bat: ['21700'], sma: true,
    hw: L('a 21700 holder', 'держатель 21700', 'тримач 21700') },
  { id: '982046', name: 'H2T - Case for Heltec T114 with GPS', by: 'muzi.works', lic: 'CC-BY-NC-SA', makes: 47, upd: '2024-08-22', fits: ['t114'], bat: ['lipo'], gps: true, sma: true,
    hw: L('snaps together, one M3 screw', 'защёлкивается, один винт M3', 'защіпається, один гвинт M3'), note: L('Battery up to 60 × 31 × 8 mm.', 'Аккумулятор до 60 × 31 × 8 мм.', 'Акумулятор до 60 × 31 × 8 мм.') },
  { id: '1237065', name: 'Heltec T114 Pocket GPS Case', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 17, upd: '2026-08-29', fits: ['t114'], bat: ['lipo'], gps: true, sma: true, terms: 'ask',
    hw: L('M2 and M2.5 heat-set inserts', 'вплавляемые вставки M2 и M2,5', 'вплавні вставки M2 і M2,5') },
  { id: '1315526', name: 'Heltec T114 Slim Pro GPS Case', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 12, upd: '2026-08-29', fits: ['t114'], bat: ['lipo'], gps: true, sma: true, terms: 'ask',
    hw: L('M2 and M2.5 heat-set inserts, optional power switch', 'вплавляемые вставки M2 и M2,5, по желанию выключатель', 'вплавні вставки M2 і M2,5, за бажанням вимикач'), note: L('For 3000 or 4000 mAh flat batteries.', 'Под плоские аккумуляторы на 3000 или 4000 мА·ч.', 'Під пласкі акумулятори на 3000 або 4000 мА·год.') },
  { id: '1253000', name: 'MeshNRW Heltec T114 Case - 3000mAh', by: 'MeshNRW', lic: 'CC-BY-NC', makes: 7, upd: '2025-04-03', fits: ['t114'], bat: ['lipo'], gps: true, sma: true,
    hw: L('tight tolerances: print it accurately', 'малые допуски: нужна точная печать', 'малі допуски: потрібен точний друк') },
  { id: '616635', name: 'T-Beam Supreme case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 24, upd: '2024-04-29', fits: ['tbeams'], bat: ['18650'], sma: true, terms: 'personal',
    hw: L('four M3×20 and two M2×12 screws with nuts', 'четыре винта M3×20 и два M2×12 с гайками', 'чотири гвинти M3×20 і два M2×12 з гайками') },
  { id: '959441', name: 'Lilygo T-Beam SUPREME TS2 Case by Alley Cat', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 20, upd: '2026-08-29', fits: ['tbeams'], bat: ['18650'], sma: true, terms: 'ask',
    hw: L('heat-set inserts', 'вплавляемые вставки', 'вплавні вставки') },
  { id: '705817', name: 'Lilygo T-Beam SUPREME TS1 Case by Alley Cat', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 18, upd: '2025-11-05', fits: ['tbeams'], bat: ['18650'], sma: true, terms: 'ask',
    hw: L('M3 screws', 'винты M3', 'гвинти M3') },
  { id: '131389', name: 'TTGO LoRa32 v2.1.1.6 and T3S3 cases for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 37, upd: '2024-04-29', fits: ['t3s3'], bat: ['lipo', '18650'], terms: 'personal',
    hw: L('four M3×18 and two M2 screws, M3 nuts', 'четыре винта M3×18 и два M2, гайки M3', 'чотири гвинти M3×18 і два M2, гайки M3') },
  { id: '1303593', name: 'LILYGO T3-S3 v1.2 Slimline Case with Button, Clip, and space for battery', by: 'Vladi', lic: 'CC-BY-NC-SA', makes: 2, upd: '2025-05-21', fits: ['t3s3'], bat: ['lipo'],
    hw: L('belt clip; a 102050 flat battery', 'клипса на ремень; плоский аккумулятор 102050', 'кліпса на пасок; плаский акумулятор 102050') },
  { id: '1363530', name: 'LilyGo T3 S3 Case', by: 'peteigel', lic: 'CC-BY-SA', makes: 1, upd: '2025-07-23', fits: ['t3s3'], bat: [],
    hw: L('M2 heat-set inserts; 3MF and FreeCAD source', 'вплавляемые вставки M2; файлы 3MF и исходник FreeCAD', 'вплавні вставки M2; файли 3MF і вихідний файл FreeCAD') },
  { id: '1746442', name: 'Enclosure for Lilygo T3S3-LR1121', by: 'yury.dz', lic: 'CC-BY', makes: 1, upd: '2026-07-27', fits: ['t3s3'], bat: ['lipo'],
    hw: L('a few M2 screws', 'несколько винтов M2', 'кілька гвинтів M2'), note: L('For the LR1121 version of the T3-S3 and a 603440 battery.', 'Для версии T3-S3 с LR1121 и аккумулятора 603440.', 'Для версії T3-S3 з LR1121 і акумулятора 603440.') },
  { id: '286657', name: 'RAK19007/RAK5005 case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 23, upd: '2024-04-29', fits: ['rak4631'], bat: ['lipo', '18650'], gps: true, terms: 'personal',
    hw: L('four M3×20 screws and nuts, four M2.5 screws for the board', 'четыре винта M3×20 с гайками, четыре M2,5 для платы', 'чотири гвинти M3×20 з гайками, чотири M2,5 для плати') },
  { id: '455777', name: 'RAK19007-mini/RAK5005-mini case for Meshtastic', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 17, upd: '2024-04-29', fits: ['rak4631'], bat: ['lipo'], gps: true, terms: 'personal',
    hw: L('four M3×20 screws and nuts, three M2.5 screws for the board', 'четыре винта M3×20 с гайками, три M2,5 для платы', 'чотири гвинти M3×20 з гайками, три M2,5 для плати') },
  { id: '712598', name: 'PocketMesh R2 case for Meshtastic (RAK19007)', by: 'TonyG', lic: 'CC-BY-NC-ND', makes: 7, upd: '2024-06-21', fits: ['rak4631'], bat: ['lipo'], gps: true, terms: 'personal',
    hw: L('a TPU gasket, M2 screws, magnets', 'уплотнитель из TPU, винты M2, магниты', 'ущільнювач із TPU, гвинти M2, магніти'), note: L('Water resistant, made for carrying.', 'Влагостойкий, для ношения с собой.', 'Вологостійкий, для носіння з собою.') },
  { id: '928913', name: 'Meshtastic RAK19007 WisBlock Case', by: 'stokey3D', lic: 'CC-BY', makes: 5, upd: '2024-07-11', fits: ['rak4631'], bat: ['lipo'],
    hw: L('M3 screws and an insert; print in ABS', 'винты M3 и вставка; печатать из ABS', 'гвинти M3 і вставка; друкувати з ABS'), note: L('Rugged, with room for a 10000 mAh battery.', 'Прочный, с местом под аккумулятор на 10000 мА·ч.', 'Міцний, з місцем під акумулятор на 10000 мА·год.') },
  { id: '1461941', name: 'RAKwireless Outdoor Enclosure for WisBlock', by: 'Bernd Giesecke', lic: 'CC-BY-NC-SA', makes: 1, upd: '2026-07-08', fits: ['rak4631'], bat: [], out: true,
    hw: L('three 2 mm self-tapping screws; print in ABS or ASA', 'три самореза 2 мм; печатать из ABS или ASA', 'три саморізи 2 мм; друкувати з ABS або ASA'), note: L('No gasket: it keeps rain out only when mounted the right way up. Optional solar panel carrier.', 'Без уплотнителя: от дождя защищает, только если повесить правильной стороной вверх. Есть крепление для солнечной панели.', 'Без ущільнювача: від дощу захищає, лише якщо повісити правильним боком догори. Є кріплення для сонячної панелі.') },
  { id: '1441975', name: 'Meshtastic Solar Node - RAK19007', by: 'neatstranger', lic: 'CC0', makes: 3, upd: '2025-10-11', fits: ['rak4631'], bat: ['18650'], out: true,
    hw: L('M2.5 heat-set inserts and screws, a 110 × 60 mm 5 V panel', 'вплавляемые вставки и винты M2,5, панель 110 × 60 мм на 5 В', 'вплавні вставки й гвинти M2,5, панель 110 × 60 мм на 5 В'), note: L('Panel and pole mounts; Fusion 360 and STEP source included.', 'Крепления к панели и к трубе; есть исходники Fusion 360 и STEP.', 'Кріплення до панелі й до труби; є вихідні файли Fusion 360 і STEP.') },
  { id: '1012624', name: 'W9ETC Meshtastic Solar Node', by: 'Yang', lic: 'CC-BY-NC', makes: 0, upd: '2025-12-13', fits: ['rak4631', 'heltecv3', 't114'], bat: [], sma: true, out: true,
    hw: L('print in PETG; N-type or SMA connectors, a waterproof USB-C pass-through', 'печатать из PETG; разъёмы N или SMA, герметичный проход USB-C', 'друкувати з PETG; роз’єми N або SMA, герметичний прохід USB-C'), note: L('A universal box for boards up to 60 × 35 mm, with pole mounts.', 'Универсальный корпус для плат до 60 × 35 мм, с креплением к трубе.', 'Універсальний корпус для плат до 60 × 35 мм, з кріпленням до труби.') },
  { id: '301926', name: '100mm Radome for Meshtastic/TBeam/RAK WisBlock with Painter’s Pole base', by: 'TechnoVardo', lic: 'CC-BY-NC-SA', makes: 3, upd: '2022-10-28', fits: ['rak4631'], bat: [], out: true,
    hw: L('a painter’s pole; print in PETG', 'малярная телескопическая штанга; печатать из PETG', 'малярна телескопічна штанга; друкувати з PETG'), note: L('A dome over the node and its antenna on top of a pole.', 'Колпак над узлом и антенной на верхушке штанги.', 'Ковпак над вузлом і антеною на верхівці штанги.') },
  { id: '1346041', name: 'Meshtastic Seeed Studio XIAO nRF52 / SX1262 Case', by: 'verdi', lic: 'CC-BY-NC-SA', makes: 5, upd: '2025-07-04', fits: ['xiao'], bat: [],
    hw: L('print in PETG with supports', 'печатать из PETG с поддержками', 'друкувати з PETG з підтримками'), note: L('A tube case for the kit.', 'Корпус-трубка для набора.', 'Корпус-трубка для набору.') },
  { id: '1368147', name: '$10 Micro Meshtastic Node (XIAO nRF52840)', by: 'astroboy', lic: 'CC-BY', makes: 4, upd: '2025-10-27', fits: ['xiao'], bat: [], sma: true,
    hw: L('one M3×20 screw, an 8 × 3 mm magnet', 'один винт M3×20, магнит 8 × 3 мм', 'один гвинт M3×20, магніт 8 × 3 мм'), note: L('No battery: powered from a phone or USB.', 'Без аккумулятора: питание от телефона или USB.', 'Без акумулятора: живлення від телефона або USB.') },
  { id: '1328727', name: 'Meshtastic Seeed XIAO nRF52840 & Wio-SX1262 Kit + 18650', by: 'LadPack91', lic: 'CC-BY', makes: 1, upd: '2025-06-16', fits: ['xiao'], bat: ['18650'], sma: true, step: true,
    hw: L('18650 spring terminals', 'пружинные контакты для 18650', 'пружинні контакти для 18650') },
  { id: '1351183', name: 'Slim XIAO nRF52840 & Wio-SX1262 Kit Case', by: 'write-only', lic: 'CC-BY-NC-SA', makes: 3, upd: '2025-07-10', fits: ['xiao'], bat: ['lipo'], sma: true,
    hw: L('a 60 × 50 × 7 mm flat battery', 'плоский аккумулятор 60 × 50 × 7 мм', 'плаский акумулятор 60 × 50 × 7 мм'), note: L('The Wio board’s socket headers come off and it is soldered straight to the XIAO.', 'С платы Wio снимают разъёмы-гнёзда и паяют её прямо к XIAO.', 'З плати Wio знімають роз’єми-гнізда і паяють її просто до XIAO.') },
  { id: '1420534', name: 'Seeed Wio Tracker L1 E-ink Enclosure', by: 'zeropt', lic: 'CC-BY', makes: 18, upd: '2025-10-11', fits: ['wiol1'], bat: ['lipo'], sma: true,
    hw: L('M2 and M3 screws, a power switch', 'винты M2 и M3, выключатель', 'гвинти M2 і M3, вимикач'), note: L('For the E-ink kit, with a 103450 battery (2000 mAh).', 'Для набора с E-ink и аккумулятора 103450 (2000 мА·ч).', 'Для набору з E-ink і акумулятора 103450 (2000 мА·год).') },
  { id: '1512081', name: 'Case for Wio Tracker L1 + Meshnology 3000mah battery', by: 'jq910', lic: 'CC-BY-SA', makes: 17, upd: '2026-06-12', fits: ['wiol1'], bat: ['lipo'], sma: true,
    hw: L('M2 and M3 screws, or heat-set inserts', 'винты M2 и M3 или вплавляемые вставки', 'гвинти M2 і M3 або вплавні вставки'), note: L('For the OLED version; battery up to 69 × 52 × 10 mm in the extended version.', 'Для версии с OLED; в удлинённой версии аккумулятор до 69 × 52 × 10 мм.', 'Для версії з OLED; у подовженій версії акумулятор до 69 × 52 × 10 мм.') },
  { id: '1398351', name: 'Wio Tracker L1 Pro PLUS case', by: 'austin g', lic: 'CC-BY-SA', makes: 6, upd: '2026-02-05', fits: ['wiol1'], bat: ['lipo'],
    hw: L('2 mm and 2.5 mm heat-set inserts', 'вплавляемые вставки 2 и 2,5 мм', 'вплавні вставки 2 і 2,5 мм'), note: L('Like the stock case, longer, with room for 3000 mAh; prints without supports.', 'Как штатный корпус, только длиннее, с местом под 3000 мА·ч; печатается без поддержек.', 'Як штатний корпус, тільки довший, з місцем під 3000 мА·год; друкується без підтримок.') },
  { id: '1439970', name: 'MeshPack Pro Wio Tracker L1', by: 'Alley Cat', lic: 'CC-BY-SA', makes: 6, upd: '2025-11-05', fits: ['wiol1'], bat: ['lipo'], terms: 'ask',
    hw: L('M2 screws', 'винты M2', 'гвинти M2'), note: L('Rugged, OLED and E-ink versions, battery up to 4000 mAh.', 'Прочный, версии для OLED и E-ink, аккумулятор до 4000 мА·ч.', 'Міцний, версії для OLED і E-ink, акумулятор до 4000 мА·год.') },
  { id: '1411955', name: 'Faketec V4 Case', by: 'al31c0', lic: 'CC-BY-NC', makes: 6, upd: '2025-09-15', fits: ['promicro'], bat: ['18650'], gps: true, sma: true, 
    hw: L('snaps together', 'защёлкивается', 'защіпається'), note: L('Room for an ATGM336H GPS module.', 'Есть место под GPS-модуль ATGM336H.', 'Є місце під GPS-модуль ATGM336H.') },
  { id: '1442889', name: 'Faketec V4 case Meshtastic MeshPhone with GPS and Oled', by: 'PunsiPuny', lic: 'CC-BY', makes: 4, upd: '2026-02-10', fits: ['promicro'], bat: ['lipo', '18650'], gps: true, 
    hw: L('M2 or M3 screws, a 0.96-inch OLED', 'винты M2 или M3, экран OLED 0,96 дюйма', 'гвинти M2 або M3, екран OLED 0,96 дюйма') },
  { id: '1615506', name: 'fakeTec Case', by: 'walldodge', lic: 'CC-BY', makes: 3, upd: '2026-08-15', fits: ['promicro'], bat: ['lipo'], sma: true, 
    hw: L('snap-in back, two 1.7×6 self-tapping screws, an IPEX to SMA pigtail', 'задняя крышка на защёлках, два самореза 1,7×6, пигтейл IPEX–SMA', 'задня кришка на защіпках, два саморізи 1,7×6, пігтейл IPEX–SMA'), note: L('For a 103450 battery.', 'Под аккумулятор 103450.', 'Під акумулятор 103450.') },
  { id: '1493862', name: 'Meshtastic FakeTec OLED case', by: 'unhild', lic: 'CC-BY-SA', makes: 2, upd: '2026-06-24', fits: ['promicro'], bat: ['lipo'], 
    hw: L('M2 inserts, an OLED, a buzzer and a vibration motor', 'вставки M2, экран OLED, пищалка и вибромотор', 'вставки M2, екран OLED, пищалка і вібромотор'), note: L('Made for the Faketec V5 board and a 103450 battery.', 'Сделан под плату Faketec V5 и аккумулятор 103450.', 'Зроблений під плату Faketec V5 і акумулятор 103450.') },
];

// Board sizes for the case generator: the bounding box with everything on it, in mm, and where the figure comes from.
// Only figures a maker or a shop states; the height of the RAK board with its core is not stated, so it is a guess to measure.
const PRESETS = {
  heltecv3: { name: 'Heltec V3', l: 50.2, w: 25.5, h: 10.2, src: 'wiki.heltec.org', url: 'https://wiki.heltec.org/docs/devices/open-source-hardware/esp32-series/lora-32/wifi-lora-32-v3/' },
  heltecv4: { name: 'Heltec V4', l: 51.7, w: 25.4, h: 10.7, src: L('Heltec, via CNX Software', 'Heltec, по данным CNX Software', 'Heltec, за даними CNX Software'), url: 'https://www.cnx-software.com/2025/11/27/heltec-wifi-lora-32-v4-an-esp32-s3-off-grid-lora-meshtastic-communicator-with-solar-input-gnss-and-28dbm-tx-power/' },
  t114: { name: 'Heltec Mesh Node T114', l: 50.8, w: 22.9, h: 9.7, src: L('Heltec datasheet; the height from a shop listing', 'даташит Heltec, высота — из карточки магазина', 'даташит Heltec, висота — з картки крамниці'), url: 'https://resource.heltec.cn/download/Mesh_Node_T114/Datasheet.pdf' },
  tracker: { name: 'Heltec Wireless Tracker V1.1', l: 65.5, w: 28.1, h: 13.5, src: L('a shop listing on hackster.io', 'карточка магазина на hackster.io', 'картка крамниці на hackster.io'), url: 'https://hackster.io/products/buy/116357' },
  t3s3: { name: 'LILYGO T3-S3', l: 66, w: 36, h: 14, src: 'wiki.lilygo.cc', url: 'https://wiki.lilygo.cc/products/t3-series/t3-s3/' },
  tbeams: { name: 'LILYGO T-Beam Supreme', l: 114, w: 33, h: 28, src: 'wiki.lilygo.cc', url: 'https://wiki.lilygo.cc/products/t-beam-series/t-beam-supreme/', batInside: true },
  rak4631: { name: 'RAK19007 + RAK4631', l: 60, w: 30, h: 12, src: L('RAK datasheet for 60 × 30 mm; the height is a guess', 'даташит RAK для 60 × 30 мм, высота примерная', 'даташит RAK для 60 × 30 мм, висота приблизна'), url: 'https://docs.rakwireless.com/product-categories/wisblock/rak19007/datasheet/', guess: true },
  xiao: { name: 'XIAO nRF52840 + Wio-SX1262 kit', l: 21, w: 17.8, h: 22, src: L('Seeed wiki, the kit put together', 'вики Seeed, набор в сборе', 'вікі Seeed, набір у зборі'), url: 'https://wiki.seeedstudio.com/xiao_nrf52840&_wio_SX1262_kit_for_meshtastic/', warn: L('Seeed’s datasheet gives other sizes for the same kit: measure yours.', 'В даташите Seeed для того же набора другие размеры: измерьте свой.', 'У даташиті Seeed для того самого набору інші розміри: виміряйте свій.') },
  perf: { name: L('Perfboard 70 × 50 mm (DIY builds)', 'Макетная плата 70 × 50 мм (самоделки)', 'Макетна плата 70 × 50 мм (саморобки)'), l: 70, w: 50, h: 15, guess: true },
  own: { name: L('My own sizes', 'Свои размеры', 'Власні розміри'), l: 50, w: 30, h: 12, guess: true },
};
// Common batteries, in mm: L × W × H. Holders for 18650 cells differ by a few mm: measure yours.
const BATTERIES = {
  none: { name: L('No battery', 'Без аккумулятора', 'Без акумулятора') },
  b103450: { name: L('Flat 103450 (2000 mAh)', 'Плоский 103450 (2000 мА·ч)', 'Плаский 103450 (2000 мА·год)'), l: 50, w: 34, h: 10 },
  b103665: { name: L('Flat 103665 (3000 mAh)', 'Плоский 103665 (3000 мА·ч)', 'Плаский 103665 (3000 мА·год)'), l: 65, w: 36, h: 10 },
  h18650: { name: L('One 18650 in a holder', 'Один 18650 в держателе', 'Один 18650 у тримачі'), l: 78, w: 21, h: 20 },
  h2x18650: { name: L('Two 18650 in a holder', 'Два 18650 в держателе', 'Два 18650 у тримачі'), l: 78, w: 41, h: 20 },
  own: { name: L('My own sizes', 'Свои размеры', 'Власні розміри'), l: 50, w: 30, h: 8 },
};
// Our own cases (Perunlight), served from models/ beside the page (pages/meshtastic-cases/static/models/), each
// exported from its CAD script. slug: the file names' prefix; the pictures are <slug>-closed, -open, -exploded and
// -print .png, 1200 × 800. bytes: the file's size, checked against the file by scripts/test_build.py.
// board: the catalog board it fits, if the catalog has it. size: length × width × height with the lid on, in mm.
// grams: PETG for the base and the lid, from the slicer (0.2 mm layers, 3 walls, 15 % infill).
const OWN_PARTS = {
  base: L('Base', 'Основание', 'Основа'),
  lid: L('Lid', 'Крышка', 'Кришка'),
  usb: L('Test piece: the USB window', 'Проба: окно USB', 'Проба: вікно USB'),
  sma: L('Test piece: the SMA hole', 'Проба: отверстие SMA', 'Проба: отвір SMA'),
  board: L('Test piece: the board seat', 'Проба: посадка платы', 'Проба: посадка плати'),
  sd: L('Test piece: the microSD slot', 'Проба: щель microSD', 'Проба: щілина microSD'),
  buttons: L('Test piece: the lid over the buttons', 'Проба: крышка над кнопками', 'Проба: кришка над кнопками'),
};
const OWN = [
  {
    id: 's3e22', slug: 's3-e22-flat', board: 'ebytes3', size: [75, 78, 15.5], grams: 33,
    name: L('ESP32-S3 + E22', 'ESP32-S3 + E22', 'ESP32-S3 + E22'),
    fits: L('Our own flat case below fits this build with the YD-ESP32-S3 board and the E22-400M30S module. Other ESP32-S3 boards have other sizes.', 'Наш плоский корпус ниже подходит для этой сборки на плате YD-ESP32-S3 с модулем E22-400M30S. У других плат ESP32-S3 другие размеры.', 'Наш плаский корпус нижче пасує для цієї збірки на платі YD-ESP32-S3 з модулем E22-400M30S. Інші плати ESP32-S3 мають інші розміри.'),
    title: L('A flat case for an ESP32-S3 node with an E22 module', 'Плоский корпус для узла на ESP32-S3 с модулем E22', 'Плаский корпус для вузла на ESP32-S3 з модулем E22'),
    lede: L('We designed it for a YD-ESP32-S3 N16R8 board (VCC-GND, 27.94 × 57.15 mm, two USB-C ports) and an EBYTE E22-400M30S module on 433 MHz. Two parts that print without supports, an SMA jack in the back wall, and a lid held by four M3 screws. STL and 3MF go straight into a slicer; STEP is for changing the case in CAD.',
      'Мы сделали его под плату YD-ESP32-S3 N16R8 (VCC-GND, 27,94 × 57,15 мм, два порта USB-C) и модуль EBYTE E22-400M30S на 433 МГц. Две детали печатаются без поддержек, разъём SMA стоит в задней стенке, крышка держится на четырёх винтах M3. STL и 3MF открываются в слайсере, STEP — чтобы менять корпус в CAD.',
      'Ми зробили його під плату YD-ESP32-S3 N16R8 (VCC-GND, 27,94 × 57,15 мм, два порти USB-C) і модуль EBYTE E22-400M30S на 433 МГц. Дві деталі друкуються без підтримок, роз’єм SMA стоїть у задній стінці, кришка тримається на чотирьох гвинтах M3. STL і 3MF відкриваються в слайсері, STEP — щоб змінювати корпус у CAD.'),
    alts: [
      L('The closed case in off-white plastic, seen from the front: the wide USB window, the teardrop hole for a 5 V cable, slots in the lid and a screw lug at each corner.', 'Закрытый корпус из светлого пластика, вид спереди: широкое окно USB, каплевидное отверстие для кабеля 5 В, прорези в крышке и ушко под винт в каждом углу.', 'Закритий корпус зі світлого пластику, вигляд спереду: широке вікно USB, краплеподібний отвір для кабелю 5 В, прорізи в кришці й вушко під гвинт у кожному куті.'),
      L('The case with the lid off: the green ESP32-S3 board on its rails, the E22 module beside it, the SMA jack behind the module, and a 5 V cable coming in next to the USB window.', 'Корпус без крышки: зелёная плата ESP32-S3 на направляющих, рядом модуль E22, за модулем разъём SMA, а рядом с окном USB входит кабель 5 В.', 'Корпус без кришки: зелена плата ESP32-S3 на напрямних, поруч модуль E22, за модулем роз’єм SMA, а поруч із вікном USB заходить кабель 5 В.'),
      L('The lid lifted above the base, showing the board and the module inside and the teardrop cable hole in the front wall.', 'Крышка поднята над основанием: внутри видны плата и модуль, в передней стенке — каплевидное отверстие для кабеля.', 'Кришку піднято над основою: усередині видно плату й модуль, у передній стінці — краплеподібний отвір для кабелю.'),
      L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці.'),
    ],
    caps: [
      L('Inside: the E22 module sits 4.5 mm above the floor, so the wires pass under it.', 'Внутри: модуль E22 стоит на 4,5 мм над дном, и провода проходят под ним.', 'Усередині: модуль E22 стоїть на 4,5 мм над дном, і дроти проходять під ним.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    files: [
      { part: 'base', kind: 'STL', file: 's3-e22-flat-base.stl', bytes: 456684 },
      { part: 'base', kind: '3MF', file: 's3-e22-flat-base.3mf', bytes: 116037 },
      { part: 'base', kind: 'STEP', file: 's3-e22-flat-base.step', bytes: 339291 },
      { part: 'lid', kind: 'STL', file: 's3-e22-flat-lid.stl', bytes: 564484 },
      { part: 'lid', kind: '3MF', file: 's3-e22-flat-lid.3mf', bytes: 142734 },
      { part: 'lid', kind: 'STEP', file: 's3-e22-flat-lid.step', bytes: 247866 },
      { part: 'usb', kind: 'STL', file: 's3-e22-flat-test-usb.stl', bytes: 29484 },
      { part: 'sma', kind: 'STL', file: 's3-e22-flat-test-sma.stl', bytes: 20684 },
      { part: 'board', kind: 'STL', file: 's3-e22-flat-test-board.stl', bytes: 1290684 },
    ],
    needs: [
      L('The board without pin headers: the wires are soldered straight into its holes, which keeps the case flat.', 'Плата без штыревых разъёмов: провода припаиваются прямо в её отверстия, поэтому корпус плоский.', 'Плата без штирових роз’ємів: дроти припаюються просто в її отвори, тому корпус плаский.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку на 8 мм.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку на 8 мм.'),
      L('Four M3 × 10 screws for the lid. They cut their own thread in the 2.5 mm holes.', 'Четыре винта M3 × 10 для крышки. Резьбу в отверстиях 2,5 мм они нарезают сами.', 'Чотири гвинти M3 × 10 для кришки. Різьбу в отворах 2,5 мм вони нарізають самі.'),
      L('If you like: double-sided foam tape under the board, and two countersunk screws of 3–3.5 mm to hang the case on a wall.', 'По желанию: двусторонний вспененный скотч под плату и два шурупа с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену.', 'За бажанням: двобічний спінений скотч під плату і два шурупи з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну.'),
      L('For power without USB: a 5 V supply of 1 A or more on a cable up to 5.5 mm thick, to the board’s 5Vin and GND pins, and a 2.5 mm cable tie that holds the cable at the bar behind its hole.', 'Для питания без USB: блок 5 В на 1 А или больше с кабелем толщиной до 5,5 мм — на контакты 5Vin и GND платы, и стяжка 2,5 мм, которая держит кабель за перемычку позади отверстия.', 'Для живлення без USB: блок 5 В на 1 А або більше з кабелем завтовшки до 5,5 мм — на контакти 5Vin і GND плати, і стяжка 2,5 мм, яка тримає кабель за перемичку позаду отвору.'),
    ],
    steps: [
      L('Fit the SMA jack in the back wall and tighten its nut from inside before the board goes in.', 'Поставьте разъём SMA в заднюю стенку и затяните гайку изнутри, пока платы ещё нет внутри.', 'Поставте роз’єм SMA в задню стінку й затягніть гайку зсередини, поки плати ще немає всередині.'),
      L('Lay the wires to the E22 first, then the module over them, then the board on its rails.', 'Сначала уложите провода к E22, поверх них модуль, затем плату на направляющие.', 'Спершу покладіть дроти до E22, поверх них модуль, потім плату на напрямні.'),
      L('Click the pigtail’s U.FL plug onto the module last. Pins under the lid press the board and the module down; the module’s two are at its front end, clear of the plug and its cable.', 'Штекер U.FL кабеля защёлкните на модуле последним. Штырьки под крышкой прижимают плату и модуль; два штырька модуля стоят у его переднего торца, вдали от штекера и кабеля.', 'Штекер U.FL кабелю защелкніть на модулі останнім. Штирки під кришкою притискають плату й модуль; два штирки модуля стоять біля його переднього торця, далеко від штекера й кабелю.'),
      L('Close the lid with the four screws and stop when they are snug: threads in plastic strip.', 'Закройте крышку четырьмя винтами и не перетягивайте: резьба в пластике срывается.', 'Закрийте кришку чотирма гвинтами й не перетягуйте: різьба в пластику зривається.'),
    ],
    warn: L('<b class="lead">Never connect the 5 V supply and a computer at the same time.</b> With the IN-OUT jumper closed on the YD board, its 5Vin pin is joined to the USB power line, and the two supplies would feed each other.', '<b class="lead">Никогда не подключайте блок 5 В и компьютер одновременно.</b> Когда перемычка IN-OUT на плате YD замкнута, её контакт 5Vin соединён с линией питания USB, и два источника начнут питать друг друга.', '<b class="lead">Ніколи не під’єднуйте блок 5 В і комп’ютер одночасно.</b> Коли перемичку IN-OUT на платі YD замкнено, її контакт 5Vin з’єднано з лінією живлення USB, і два джерела почнуть живити одне одного.'),
    state: L('Version 2 of 14 December 2026. Two nodes were built in version 1; version 2 raises the E22 module 3 mm for the wires under it, moves the lid’s pins on the module away from the antenna plug, and adds the hole for a 5 V cable. Version 2 itself has not been printed yet, so print the test pieces before the whole case.', 'Версия 2 от 14 декабря 2026 года. В версии 1 собраны два узла; версия 2 поднимает модуль E22 на 3 мм ради проводов под ним, уносит штырьки крышки на модуле от антенного штекера и добавляет отверстие для кабеля 5 В. Саму версию 2 ещё не печатали, поэтому перед целым корпусом напечатайте пробы.', 'Версія 2 від 14 грудня 2026 року. У версії 1 зібрано два вузли; версія 2 піднімає модуль E22 на 3 мм заради дротів під ним, відсуває штирки кришки на модулі від антенного штекера й додає отвір для кабелю 5 В. Саму версію 2 ще не друкували, тож перед цілим корпусом надрукуйте проби.'),
  },
  {
    id: 'pizero2', slug: 'pizero2-e22', board: null, size: [78, 77, 15], grams: 32,
    name: L('Pi Zero 2 W + E22', 'Pi Zero 2 W + E22', 'Pi Zero 2 W + E22'),
    title: L('A flat case for a Raspberry Pi Zero 2 W with an E22 module', 'Плоский корпус для Raspberry Pi Zero 2 W с модулем E22', 'Плаский корпус для Raspberry Pi Zero 2 W з модулем E22'),
    lede: L('For a meshtasticd node: a Raspberry Pi Zero 2 W and an EBYTE E22-400M30S module wired like the MeshAdv Pi Hat, as on our wiring page. The Pi sits on four screws with the module behind it. Both micro-USB ports and the microSD card stay reachable with the lid on, and the SMA jack is in the back wall.',
      'Для узла на meshtasticd: Raspberry Pi Zero 2 W и модуль EBYTE E22-400M30S, соединённые как в MeshAdv Pi Hat, по нашей странице распайки. Pi стоит на четырёх винтах, модуль — за ней. Оба порта micro-USB и карта microSD доступны при закрытой крышке, разъём SMA стоит в задней стенке.',
      'Для вузла на meshtasticd: Raspberry Pi Zero 2 W і модуль EBYTE E22-400M30S, з’єднані як у MeshAdv Pi Hat, за нашою сторінкою розпаювання. Pi стоїть на чотирьох гвинтах, модуль — за нею. Обидва порти micro-USB і картка microSD доступні із закритою кришкою, роз’єм SMA стоїть у задній стінці.'),
    alts: [
      L('The closed case in off-white plastic, seen from the front left: one window for both micro-USB plugs in the front wall, the microSD slot in the left wall, and vent slots and a small LED hole in the lid.', 'Закрытый корпус из светлого пластика, вид спереди слева: одно окно для обоих штекеров micro-USB в передней стенке, щель для microSD в левой стенке, прорези и маленькое отверстие для светодиода в крышке.', 'Закритий корпус зі світлого пластику, вигляд спереду зліва: одне вікно для обох штекерів micro-USB у передній стінці, щілина для microSD у лівій стінці, прорізи й маленький отвір для світлодіода в кришці.'),
      L('The case with the lid off: the green Pi Zero 2 W on four posts at the front, the E22 module in its cradle behind it, a capacitor beside the module and the SMA jack in the back wall.', 'Корпус без крышки: зелёная Pi Zero 2 W на четырёх стойках спереди, за ней модуль E22 в своём гнезде, рядом с модулем конденсатор, в задней стенке разъём SMA.', 'Корпус без кришки: зелена Pi Zero 2 W на чотирьох стійках спереду, за нею модуль E22 у своєму гнізді, поруч із модулем конденсатор, у задній стінці роз’єм SMA.'),
      L('The lid lifted above the base, with the Pi and the module inside and the microSD card in its slot.', 'Крышка поднята над основанием: внутри видны Pi и модуль, карта microSD стоит в своей щели.', 'Кришку піднято над основою: усередині видно Pi і модуль, картка microSD стоїть у своїй щілині.'),
      L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці.'),
    ],
    caps: [
      L('Inside: the wires run in a 6 mm channel between the Pi’s header holes and the module’s pads.', 'Внутри: провода идут в канале шириной 6 мм между отверстиями разъёма Pi и площадками модуля.', 'Усередині: дроти йдуть у каналі завширшки 6 мм між отворами роз’єму Pi і площадками модуля.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    parts: {
      'base-wh': L('Base, tall version for a Zero 2 WH', 'Основание, высокая версия для Zero 2 WH', 'Основа, висока версія для Zero 2 WH'),
      'lid-wh': L('Lid, tall version', 'Крышка, высокая версия', 'Кришка, висока версія'),
    },
    files: [
      { part: 'base', kind: 'STL', file: 'pizero2-e22-base.stl', bytes: 633484 },
      { part: 'base', kind: '3MF', file: 'pizero2-e22-base.3mf', bytes: 161786 },
      { part: 'base', kind: 'STEP', file: 'pizero2-e22-base.step', bytes: 301514 },
      { part: 'lid', kind: 'STL', file: 'pizero2-e22-lid.stl', bytes: 490284 },
      { part: 'lid', kind: '3MF', file: 'pizero2-e22-lid.3mf', bytes: 122184 },
      { part: 'lid', kind: 'STEP', file: 'pizero2-e22-lid.step', bytes: 277900 },
      { part: 'base-wh', kind: 'STL', file: 'pizero2-e22-wh-base.stl', bytes: 633484 },
      { part: 'base-wh', kind: '3MF', file: 'pizero2-e22-wh-base.3mf', bytes: 161800 },
      { part: 'base-wh', kind: 'STEP', file: 'pizero2-e22-wh-base.step', bytes: 301470 },
      { part: 'lid-wh', kind: 'STL', file: 'pizero2-e22-wh-lid.stl', bytes: 491084 },
      { part: 'lid-wh', kind: '3MF', file: 'pizero2-e22-wh-lid.3mf', bytes: 122389 },
      { part: 'lid-wh', kind: 'STEP', file: 'pizero2-e22-wh-lid.step', bytes: 292012 },
      { part: 'usb', kind: 'STL', file: 'pizero2-e22-test-usb.stl', bytes: 23684 },
      { part: 'sma', kind: 'STL', file: 'pizero2-e22-test-sma.stl', bytes: 24084 },
      { part: 'sd', kind: 'STL', file: 'pizero2-e22-test-sd.stl', bytes: 3484 },
      { part: 'board', kind: 'STL', file: 'pizero2-e22-test-board.stl', bytes: 1498284 },
    ],
    needs: [
      L('A Pi Zero 2 W without a header: the 11 wires are soldered straight into its holes, which keeps the case flat. For a Zero 2 WH with Dupont jumpers on its pins, print the tall version, 29 mm high.', 'Pi Zero 2 W без разъёма: 11 проводов впаиваются прямо в его отверстия, поэтому корпус плоский. Для Zero 2 WH с перемычками Dupont на штырях печатайте высокую версию, 29 мм.', 'Pi Zero 2 W без роз’єму: 11 дротів упаюються просто в його отвори, тому корпус плаский. Для Zero 2 WH з перемичками Dupont на штирях друкуйте високу версію, 29 мм.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку на 8 мм.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку на 8 мм.'),
      L('Four M3 × 10 screws for the lid, and four M2.5 × 5 self-tapping screws for the Pi.', 'Четыре винта M3 × 10 для крышки и четыре самореза M2,5 × 5 для Pi.', 'Чотири гвинти M3 × 10 для кришки й чотири саморізи M2,5 × 5 для Pi.'),
      L('A 100 µF capacitor of 10 V or more across the module’s VCC and GND, and a 5 V, 2.5 A micro-USB supply whose plug is no more than 11 mm wide.', 'Конденсатор 100 мкФ на 10 В или больше между VCC и GND модуля и блок питания 5 В, 2,5 А с micro-USB, у которого штекер не шире 11 мм.', 'Конденсатор 100 мкФ на 10 В або більше між VCC і GND модуля та блок живлення 5 В, 2,5 А з micro-USB, у якого штекер не ширший за 11 мм.'),
      L('If you like: two countersunk screws of 3–3.5 mm to hang the case on a wall. Screw the empty base on first.', 'По желанию: два винта с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену. Сначала прикрутите пустое основание.', 'За бажанням: два гвинти з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну. Спершу прикрутіть порожню основу.'),
    ],
    steps: [
      L('Solder the wires and the capacitor to the E22, click the pigtail onto its IPEX, and fit the SMA jack in the back wall.', 'Припаяйте к E22 провода и конденсатор, защёлкните пигтейл на его IPEX и поставьте разъём SMA в заднюю стенку.', 'Припаяйте до E22 дроти й конденсатор, заклацніть пігтейл на його IPEX і поставте роз’єм SMA в задню стінку.'),
      L('Solder the other ends into the Pi’s header holes 2, 6, 12, 19, 21, 23, 32, 33, 36, 38 and 40, and trim them: 4 mm of room is left under the board.', 'Другие концы впаяйте в отверстия разъёма Pi 2, 6, 12, 19, 21, 23, 32, 33, 36, 38 и 40 и обрежьте: под платой остаётся 4 мм.', 'Інші кінці впаяйте в отвори роз’єму Pi 2, 6, 12, 19, 21, 23, 32, 33, 36, 38 і 40 та обріжте: під платою лишається 4 мм.'),
      L('Lay the module in its cradle, screw the Pi onto its posts, and push the microSD card in through the slot in the left wall.', 'Уложите модуль в гнездо, прикрутите Pi к стойкам и вставьте карту microSD через щель в левой стенке.', 'Покладіть модуль у гніздо, прикрутіть Pi до стійок і вставте картку microSD крізь щілину в лівій стінці.'),
      L('Coil the pigtail in the back right corner and close the lid with the four screws. In meshtasticd, take the lora-MeshAdv-900M30S.yaml config and set Module: sx1268, the chip of the 400 MHz module.', 'Сверните пигтейл в заднем правом углу и закройте крышку четырьмя винтами. В meshtasticd возьмите конфиг lora-MeshAdv-900M30S.yaml и поставьте Module: sx1268 — это чип модуля на 400 МГц.', 'Згорніть пігтейл у задньому правому куті й закрийте кришку чотирма гвинтами. У meshtasticd візьміть конфіг lora-MeshAdv-900M30S.yaml і поставте Module: sx1268 — це чип модуля на 400 МГц.'),
    ],
    warn: L('<b class="lead">Screw the antenna on before the first power-up.</b> The E22-400M30S sends up to 1 W, and sending without an antenna can damage it.', '<b class="lead">Прикрутите антенну до первого включения.</b> E22-400M30S передаёт до 1 Вт, а передача без антенны может его повредить.', '<b class="lead">Прикрутіть антену до першого ввімкнення.</b> E22-400M30S передає до 1 Вт, а передавання без антени може його пошкодити.'),
    state: L('Version 1 of 15 December 2026, not printed yet. The Pi’s outline, holes and ports come from a redraw of its mechanical drawing, checked against Raspberry Pi’s pad diagram; the board’s thickness, the connector heights and the microSD position are estimates from photos. Print the four test pieces first.', 'Версия 1 от 15 декабря 2026 года, ещё не печаталась. Контур Pi, отверстия и порты взяты с перерисовки её механического чертежа и сверены со схемой площадок Raspberry Pi; толщина платы, высота разъёмов и место microSD оценены по фотографиям. Сначала напечатайте четыре пробы.', 'Версія 1 від 15 грудня 2026 року, ще не друкувалася. Контур Pi, отвори й порти взято з перемальовування її механічного креслення та звірено зі схемою площадок Raspberry Pi; товщину плати, висоту роз’ємів і місце microSD оцінено за фотографіями. Спершу надрукуйте чотири проби.'),
  },
  {
    id: 't114', slug: 't114', board: 't114', size: [35.5, 78.5, 15.5], grams: 17,
    name: L('Heltec T114', 'Heltec T114', 'Heltec T114'),
    fits: L('Our own flat case below fits this board in revision 2. It is not checked against revision 1, whose antenna parts sit elsewhere.', 'Наш плоский корпус ниже подходит для этой платы ревизии 2. С ревизией 1, где антенные детали стоят иначе, он не сверен.', 'Наш плаский корпус нижче пасує для цієї плати ревізії 2. З ревізією 1, де антенні деталі стоять інакше, його не звірено.'),
    title: L('A flat case for the Heltec Mesh Node T114', 'Плоский корпус для Heltec Mesh Node T114', 'Плаский корпус для Heltec Mesh Node T114'),
    lede: L('For a low-power node on Heltec’s nRF52840 board, revision 2. The board lies on rails with its USB-C in the front wall and the SMA jack in the back. Three versions: a plain one for USB power; one 72.5 mm wide with a bay for a flat 603450 LiPo and a hole for a solar cable; and one with a window for Heltec’s 1.14″ display.',
      'Для экономичного узла на плате Heltec с nRF52840, ревизия 2. Плата лежит на направляющих, её USB-C выходит в переднюю стенку, разъём SMA стоит в задней. Три версии: простая для питания от USB; шириной 72,5 мм с отсеком для плоского LiPo 603450 и отверстием для кабеля солнечной панели; с окном для дисплея Heltec 1,14″.',
      'Для ощадливого вузла на платі Heltec з nRF52840, ревізія 2. Плата лежить на напрямних, її USB-C виходить у передню стінку, роз’єм SMA стоїть у задній. Три версії: проста для живлення від USB; завширшки 72,5 мм з відсіком для плаского LiPo 603450 і отвором для кабелю сонячної панелі; з вікном для дисплея Heltec 1,14″.'),
    alts: [
      L('The closed narrow case in off-white plastic, seen from the front: the USB-C window, holes in the lid for a paper clip to the buttons and for the LEDs, and vent slots at the back.', 'Закрытый узкий корпус из светлого пластика, вид спереди: окно USB-C, отверстия в крышке для скрепки к кнопкам и для светодиодов, прорези сзади.', 'Закритий вузький корпус зі світлого пластику, вигляд спереду: вікно USB-C, отвори в кришці для скріпки до кнопок і для світлодіодів, прорізи ззаду.'),
      L('The case with the lid off: the dark T114 board on its rails, its USB-C at the front, and the SMA jack in the back wall above the antenna plug.', 'Корпус без крышки: тёмная плата T114 на направляющих, её USB-C спереди, в задней стенке разъём SMA над антенным штекером.', 'Корпус без кришки: темна плата T114 на напрямних, її USB-C спереду, у задній стінці роз’єм SMA над антенним штекером.'),
      L('The lid lifted above the base, with the board inside.', 'Крышка поднята над основанием, внутри плата.', 'Кришку піднято над основою, усередині плата.'),
      L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці.'),
    ],
    caps: [
      L('Inside: the board rests on rails between two stops; pins under the lid hold it down.', 'Внутри: плата лежит на направляющих между двумя упорами, штырьки под крышкой прижимают её.', 'Усередині: плата лежить на напрямних між двома упорами, штирки під кришкою притискають її.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    parts: {
      'base-lipo': L('Base with a LiPo bay', 'Основание с отсеком LiPo', 'Основа з відсіком LiPo'),
      'lid-lipo': L('Lid for the LiPo version', 'Крышка для версии с LiPo', 'Кришка для версії з LiPo'),
      'lid-tft': L('Lid with a display window (plain base)', 'Крышка с окном для дисплея (простое основание)', 'Кришка з вікном для дисплея (проста основа)'),
    },
    files: [
      { part: 'base', kind: 'STL', file: 't114-base.stl', bytes: 466884 },
      { part: 'base', kind: '3MF', file: 't114-base.3mf', bytes: 115732 },
      { part: 'base', kind: 'STEP', file: 't114-base.step', bytes: 227127 },
      { part: 'lid', kind: 'STL', file: 't114-lid.stl', bytes: 600084 },
      { part: 'lid', kind: '3MF', file: 't114-lid.3mf', bytes: 153208 },
      { part: 'lid', kind: 'STEP', file: 't114-lid.step', bytes: 283206 },
      { part: 'base-lipo', kind: 'STL', file: 't114-lipo-base.stl', bytes: 491684 },
      { part: 'base-lipo', kind: '3MF', file: 't114-lipo-base.3mf', bytes: 125450 },
      { part: 'base-lipo', kind: 'STEP', file: 't114-lipo-base.step', bytes: 332195 },
      { part: 'lid-lipo', kind: 'STL', file: 't114-lipo-lid.stl', bytes: 651284 },
      { part: 'lid-lipo', kind: '3MF', file: 't114-lipo-lid.3mf', bytes: 167090 },
      { part: 'lid-lipo', kind: 'STEP', file: 't114-lipo-lid.step', bytes: 287443 },
      { part: 'lid-tft', kind: 'STL', file: 't114-tft-lid.stl', bytes: 476284 },
      { part: 'lid-tft', kind: '3MF', file: 't114-tft-lid.3mf', bytes: 119113 },
      { part: 'lid-tft', kind: 'STEP', file: 't114-tft-lid.step', bytes: 270197 },
      { part: 'usb', kind: 'STL', file: 't114-test-usb.stl', bytes: 14684 },
      { part: 'sma', kind: 'STL', file: 't114-test-sma.stl', bytes: 28284 },
      { part: 'board', kind: 'STL', file: 't114-test-board.stl', bytes: 1320284 },
    ],
    needs: [
      L('A T114 of revision 2 without pin headers: the rails and the lid leave no room for them.', 'T114 ревизии 2 без штыревых разъёмов: направляющие и крышка не оставляют для них места.', 'T114 ревізії 2 без штирових роз’ємів: напрямні й кришка не лишають для них місця.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку на 8 мм.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку на 8 мм.'),
      L('Four M3 × 10 screws for the lid. They cut their own thread in the 2.5 mm holes.', 'Четыре винта M3 × 10 для крышки. Резьбу в отверстиях 2,5 мм они нарезают сами.', 'Чотири гвинти M3 × 10 для кришки. Різьбу в отворах 2,5 мм вони нарізають самі.'),
      L('For the LiPo version: a 603450 cell with a protection board, the two SH1.25 leads that come with the board, foam tape about 1 mm thick, a solar panel of about 5 V on a cable up to 5.5 mm thick, and a 2.5 mm cable tie.', 'Для версии с LiPo: аккумулятор 603450 с платой защиты, два провода SH1.25 из комплекта платы, вспененный скотч толщиной около 1 мм, солнечная панель около 5 В на кабеле толщиной до 5,5 мм и стяжка шириной 2,5 мм.', 'Для версії з LiPo: акумулятор 603450 із платою захисту, два дроти SH1.25 з комплекту плати, спінений скотч завтовшки близько 1 мм, сонячна панель близько 5 В на кабелі завтовшки до 5,5 мм і стяжка завширшки 2,5 мм.'),
      L('For the display version: Heltec’s 1.14″ display on its bracket.', 'Для версии с дисплеем: дисплей Heltec 1,14″ на его кронштейне.', 'Для версії з дисплеєм: дисплей Heltec 1,14″ на його кронштейні.'),
      L('If you like: two countersunk screws of 3–3.5 mm to hang the case on a wall. Screw the empty base on first.', 'По желанию: два винта с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену. Сначала прикрутите пустое основание.', 'За бажанням: два гвинти з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну. Спершу прикрутіть порожню основу.'),
    ],
    steps: [
      L('Fit the SMA jack in the back wall: flange inside, nut outside.', 'Поставьте разъём SMA в заднюю стенку: фланец внутри, гайка снаружи.', 'Поставте роз’єм SMA в задню стінку: фланець усередині, гайка зовні.'),
      L('For the LiPo version: tape the cell into its bay with its leads to the front, tie the solar cable to the bar behind its hole, solder both to the SH1.25 leads, and plug these into Vbat and Vsolar under the board.', 'Для версии с LiPo: приклейте аккумулятор в отсек выводами вперёд, привяжите кабель панели к планке за его отверстием, спаяйте оба с проводами SH1.25 и вставьте их в Vbat и Vsolar снизу платы.', 'Для версії з LiPo: приклейте акумулятор у відсік виводами вперед, прив’яжіть кабель панелі до планки за його отвором, спаяйте обидва з дротами SH1.25 і вставте їх у Vbat і Vsolar знизу плати.'),
      L('Put the board in with its USB-C in the window, lower it onto the rails in front of the two stops, and click the pigtail onto its IPEX.', 'Поставьте плату так, чтобы USB-C вошёл в окно, опустите её на направляющие перед двумя упорами и защёлкните пигтейл на IPEX.', 'Поставте плату так, щоб USB-C увійшов у вікно, опустіть її на напрямні перед двома упорами й заклацніть пігтейл на IPEX.'),
      L('Coil the pigtail in the back bay and close the lid with the four screws. The holes over RST and USER take a paper clip.', 'Сверните пигтейл в заднем отсеке и закройте крышку четырьмя винтами. В отверстия над RST и USER проходит скрепка.', 'Згорніть пігтейл у задньому відсіку й закрийте кришку чотирма гвинтами. В отвори над RST і USER проходить скріпка.'),
    ],
    warn: null,
    state: L('Version 1 of 15 December 2026, not printed yet. The board’s outline and its USB-C and IPEX positions come from Heltec’s dimension drawing; the USB-C height, the shield height and some parts under the board are estimates. Print the three test pieces first.', 'Версия 1 от 15 декабря 2026 года, ещё не печаталась. Контур платы и места USB-C и IPEX взяты с чертежа Heltec; высота USB-C, высота экрана модуля и часть деталей снизу платы оценены. Сначала напечатайте три пробы.', 'Версія 1 від 15 грудня 2026 року, ще не друкувалася. Контур плати й місця USB-C та IPEX взято з креслення Heltec; висоту USB-C, висоту екрана модуля й частину деталей знизу плати оцінено. Спершу надрукуйте три проби.'),
  },
  {
    id: 'heltecv3', slug: 'heltec-v3', board: 'heltecv3', size: [38, 78, 16], grams: 18,
    name: L('Heltec V3', 'Heltec V3', 'Heltec V3'),
    fits: L('Our own flat case below fits this board in version 3, drawn from photos of the V3.2. It does not fit the V4, whose connectors and display bracket differ.', 'Наш плоский корпус ниже подходит для этой платы версии 3, нарисован по фотографиям V3.2. Для V4, у которой другие разъёмы и крепление дисплея, он не подходит.', 'Наш плаский корпус нижче пасує для цієї плати версії 3, намальований за фотографіями V3.2. Для V4, у якої інші роз’єми й кріплення дисплея, він не пасує.'),
    title: L('A flat case for the Heltec WiFi LoRa 32 V3', 'Плоский корпус для Heltec WiFi LoRa 32 V3', 'Плаский корпус для Heltec WiFi LoRa 32 V3'),
    lede: L('For a node on the most common Meshtastic board. The board lies on rails with its USB-C in the front wall and the SMA jack in the back. The display shows through a window in the lid, and a springy tongue in the lid presses the PRG button, which Meshtastic uses to page through its screens. Two versions: a plain one for USB power, and one 76.7 mm wide with a bay for a 103450 LiPo.',
      'Для узла на самой распространённой плате Meshtastic. Плата лежит на направляющих, её USB-C выходит в переднюю стенку, разъём SMA стоит в задней. Дисплей виден в окне крышки, а пружинящий язычок в крышке нажимает кнопку PRG, которой Meshtastic листает экраны. Две версии: простая для питания от USB и шириной 76,7 мм с отсеком для LiPo 103450.',
      'Для вузла на найпоширенішій платі Meshtastic. Плата лежить на напрямних, її USB-C виходить у передню стінку, роз’єм SMA стоїть у задній. Дисплей видно у вікні кришки, а пружний язичок у кришці натискає кнопку PRG, якою Meshtastic гортає екрани. Дві версії: проста для живлення від USB і завширшки 76,7 мм з відсіком для LiPo 103450.'),
    alts: [
      L('The closed narrow case in off-white plastic, seen from the front: the display in its window in the lid, the U-shaped cut of the button tongue, a small hole over the LED, and the USB-C window in the front wall.', 'Закрытый узкий корпус из светлого пластика, вид спереди: дисплей в окне крышки, П-образный вырез язычка кнопки, маленькое отверстие над светодиодом и окно USB-C в передней стенке.', 'Закритий вузький корпус зі світлого пластику, вигляд спереду: дисплей у вікні кришки, П-подібний виріз язичка кнопки, маленький отвір над світлодіодом і вікно USB-C у передній стінці.'),
      L('The case with the lid off: the green Heltec board on its rails, the display on top of it, its USB-C at the front and the SMA jack in the back wall.', 'Корпус без крышки: зелёная плата Heltec на направляющих, на ней дисплей, её USB-C спереди, в задней стенке разъём SMA.', 'Корпус без кришки: зелена плата Heltec на напрямних, на ній дисплей, її USB-C спереду, у задній стінці роз’єм SMA.'),
      L('The lid lifted above the base, with the board and its display inside.', 'Крышка поднята над основанием, внутри плата с дисплеем.', 'Кришку піднято над основою, усередині плата з дисплеєм.'),
      L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці.'),
    ],
    caps: [
      L('Inside: the board rests on rails and against two stops at the back.', 'Внутри: плата лежит на направляющих и упирается в два упора сзади.', 'Усередині: плата лежить на напрямних і впирається у два упори ззаду.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    parts: {
      'base-lipo': L('Base with a LiPo bay', 'Основание с отсеком LiPo', 'Основа з відсіком LiPo'),
      'lid-lipo': L('Lid for the LiPo version', 'Крышка для версии с LiPo', 'Кришка для версії з LiPo'),
    },
    files: [
      { part: 'base', kind: 'STL', file: 'heltec-v3-base.stl', bytes: 429284 },
      { part: 'base', kind: '3MF', file: 'heltec-v3-base.3mf', bytes: 106241 },
      { part: 'base', kind: 'STEP', file: 'heltec-v3-base.step', bytes: 185983 },
      { part: 'lid', kind: 'STL', file: 'heltec-v3-lid.stl', bytes: 604084 },
      { part: 'lid', kind: '3MF', file: 'heltec-v3-lid.3mf', bytes: 151459 },
      { part: 'lid', kind: 'STEP', file: 'heltec-v3-lid.step', bytes: 360587 },
      { part: 'base-lipo', kind: 'STL', file: 'heltec-v3-lipo-base.stl', bytes: 434284 },
      { part: 'base-lipo', kind: '3MF', file: 'heltec-v3-lipo-base.3mf', bytes: 110850 },
      { part: 'base-lipo', kind: 'STEP', file: 'heltec-v3-lipo-base.step', bytes: 280429 },
      { part: 'lid-lipo', kind: 'STL', file: 'heltec-v3-lipo-lid.stl', bytes: 519284 },
      { part: 'lid-lipo', kind: '3MF', file: 'heltec-v3-lipo-lid.3mf', bytes: 129602 },
      { part: 'lid-lipo', kind: 'STEP', file: 'heltec-v3-lipo-lid.step', bytes: 349053 },
      { part: 'usb', kind: 'STL', file: 'heltec-v3-test-usb.stl', bytes: 15884 },
      { part: 'sma', kind: 'STL', file: 'heltec-v3-test-sma.stl', bytes: 25884 },
      { part: 'board', kind: 'STL', file: 'heltec-v3-test-board.stl', bytes: 1282284 },
      { part: 'buttons', kind: 'STL', file: 'heltec-v3-test-buttons.stl', bytes: 106084 },
    ],
    needs: [
      L('A Heltec WiFi LoRa 32 V3 without pin headers: the rails and the lid leave no room for them.', 'Heltec WiFi LoRa 32 V3 без штыревых разъёмов: направляющие и крышка не оставляют для них места.', 'Heltec WiFi LoRa 32 V3 без штирових роз’ємів: напрямні й кришка не лишають для них місця.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку на 8 мм.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку на 8 мм.'),
      L('Four M3 × 10 screws for the lid. They cut their own thread in the 2.5 mm holes.', 'Четыре винта M3 × 10 для крышки. Резьбу в отверстиях 2,5 мм они нарезают сами.', 'Чотири гвинти M3 × 10 для кришки. Різьбу в отворах 2,5 мм вони нарізають самі.'),
      L('A USB-C cable whose plug is no more than 12.5 mm wide, and a 5 V, 1 A supply.', 'Кабель USB-C, у которого штекер не шире 12,5 мм, и блок питания 5 В, 1 А.', 'Кабель USB-C, у якого штекер не ширший за 12,5 мм, і блок живлення 5 В, 1 А.'),
      L('For the LiPo version: a 103450 cell with a protection board (an 803450 or 603450 fits too), the SH1.25 lead that comes with the board, and foam tape.', 'Для версии с LiPo: аккумулятор 103450 с платой защиты (803450 или 603450 тоже входят), провод SH1.25 из комплекта платы и вспененный скотч.', 'Для версії з LiPo: акумулятор 103450 із платою захисту (803450 або 603450 теж входять), дріт SH1.25 з комплекту плати й спінений скотч.'),
      L('If you like: two countersunk screws of 3–3.5 mm to hang the case on a wall. Screw the empty base on first.', 'По желанию: два винта с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену. Сначала прикрутите пустое основание.', 'За бажанням: два гвинти з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну. Спершу прикрутіть порожню основу.'),
    ],
    steps: [
      L('Fit the SMA jack in the back wall, nut outside, and click the pigtail onto the board’s IPEX.', 'Поставьте разъём SMA в заднюю стенку гайкой наружу и защёлкните пигтейл на IPEX платы.', 'Поставте роз’єм SMA в задню стінку гайкою назовні й заклацніть пігтейл на IPEX плати.'),
      L('For the LiPo version: plug the SH1.25 lead into the socket under the board first (check the polarity against the board’s marking), tape the cell into its bay, and run the leads under the board.', 'Для версии с LiPo: сначала вставьте провод SH1.25 в разъём снизу платы (сверьте полярность с маркировкой на плате), приклейте аккумулятор в отсек и проведите провода под платой.', 'Для версії з LiPo: спершу вставте дріт SH1.25 у роз’єм знизу плати (звірте полярність із маркуванням на платі), приклейте акумулятор у відсік і проведіть дроти під платою.'),
      L('Lay the board in display up with its USB-C in the front notch, push it back against the stops, and coil the pigtail in the back bay.', 'Уложите плату дисплеем вверх так, чтобы USB-C вошёл в передний вырез, сдвиньте её назад до упоров и сверните пигтейл в заднем отсеке.', 'Покладіть плату дисплеєм догори так, щоб USB-C увійшов у передній виріз, посуньте її назад до упорів і згорніть пігтейл у задньому відсіку.'),
      L('Close the lid with the four screws. If the node stays dark with the lid on, the tongue holds PRG down, and the board starts in its flashing mode: file the tongue’s peg a little shorter. RST takes a paper clip.', 'Закройте крышку четырьмя винтами. Если с крышкой узел не включается, язычок держит PRG нажатой и плата стартует в режиме прошивки: подпилите штырёк язычка чуть короче. До RST достаёт скрепка.', 'Закрийте кришку чотирма гвинтами. Якщо з кришкою вузол не вмикається, язичок тримає PRG натиснутою і плата стартує в режимі прошивки: підпиляйте штирок язичка трохи коротше. До RST дістає скріпка.'),
    ],
    warn: L('<b class="lead">Screw the antenna on before you plug the board in.</b> Sending without an antenna can damage the radio chip.', '<b class="lead">Прикрутите антенну до того, как подключите плату.</b> Передача без антенны может повредить радиочип.', '<b class="lead">Прикрутіть антену до того, як під’єднаєте плату.</b> Передавання без антени може пошкодити радіочип.'),
    state: L('Version 1 of 15 December 2026, not printed yet. The board’s outline, ports and buttons are measured from Heltec’s pictures; the heights of the display, the buttons and the parts under the board are estimates. Heltec gives the board as 50.2 mm long, but its pictures measure 51.5 mm, which the case uses: the board-seat test piece shows which is right. Print the four test pieces first.', 'Версия 1 от 15 декабря 2026 года, ещё не печаталась. Контур платы, разъёмы и кнопки измерены по изображениям Heltec; высота дисплея, кнопок и деталей снизу платы оценена. Heltec указывает длину платы 50,2 мм, но по её изображениям выходит 51,5 мм, и корпус рассчитан на это: проба посадки платы покажет, что верно. Сначала напечатайте четыре пробы.', 'Версія 1 від 15 грудня 2026 року, ще не друкувалася. Контур плати, роз’єми й кнопки виміряно за зображеннями Heltec; висоту дисплея, кнопок і деталей знизу плати оцінено. Heltec вказує довжину плати 50,2 мм, але за її зображеннями виходить 51,5 мм, і корпус розраховано на це: проба посадки плати покаже, що правильно. Спершу надрукуйте чотири проби.'),
  },
  {
    id: 'rak19007', slug: 'rak19007', board: 'rak4631', size: [50.5, 78, 14.5], grams: 21,
    name: L('RAK19007 + RAK4631', 'RAK19007 + RAK4631', 'RAK19007 + RAK4631'),
    fits: L('Our own flat case below fits the RAK19007 base board with a RAK4631 core. It has no room for sensor modules.', 'Наш плоский корпус ниже подходит для базовой платы RAK19007 с ядром RAK4631. Места для модулей датчиков в нём нет.', 'Наш плаский корпус нижче пасує для базової плати RAK19007 з ядром RAK4631. Місця для модулів датчиків у ньому немає.'),
    title: L('A flat case for a RAK19007 with a RAK4631', 'Плоский корпус для RAK19007 с RAK4631', 'Плаский корпус для RAK19007 з RAK4631'),
    lede: L('For a low-power WisBlock node. The base board sits on four printed posts with its USB-C in the front wall, and the SMA jack fits low in the back wall, in the board’s own notch. The Bluetooth antenna is taped under the lid, away from the LoRa cable. Two versions: a plain one for USB power, and one 87.6 mm wide with a bay for a 103450 LiPo and a hole for a solar cable.',
      'Для экономичного узла WisBlock. Базовая плата стоит на четырёх печатных стойках, её USB-C выходит в переднюю стенку, а разъём SMA стоит низко в задней стенке, в собственном вырезе платы. Антенна Bluetooth приклеена под крышкой, подальше от кабеля LoRa. Две версии: простая для питания от USB и шириной 87,6 мм с отсеком для LiPo 103450 и отверстием для кабеля солнечной панели.',
      'Для ощадливого вузла WisBlock. Базова плата стоїть на чотирьох друкованих стійках, її USB-C виходить у передню стінку, а роз’єм SMA стоїть низько в задній стінці, у власному вирізі плати. Антену Bluetooth приклеєно під кришкою, подалі від кабелю LoRa. Дві версії: проста для живлення від USB і завширшки 87,6 мм з відсіком для LiPo 103450 та отвором для кабелю сонячної панелі.'),
    alts: [
      L('The closed case in off-white plastic, seen from the front: the USB-C window in the front wall, three small LED holes and vent slots in the lid.', 'Закрытый корпус из светлого пластика, вид спереди: окно USB-C в передней стенке, три маленьких отверстия для светодиодов и прорези в крышке.', 'Закритий корпус зі світлого пластику, вигляд спереду: вікно USB-C у передній стінці, три маленькі отвори для світлодіодів і прорізи в кришці.'),
      L('The case with the lid off: the dark RAK19007 board on its posts, the RAK4631 core with its metal shield on top, the USB-C at the front and the SMA jack in the notch of the board at the back.', 'Корпус без крышки: тёмная плата RAK19007 на стойках, сверху ядро RAK4631 с металлическим экраном, USB-C спереди и разъём SMA в вырезе платы сзади.', 'Корпус без кришки: темна плата RAK19007 на стійках, зверху ядро RAK4631 з металевим екраном, USB-C спереду і роз’єм SMA у вирізі плати ззаду.'),
      L('The lid lifted above the base, with the board and its core inside.', 'Крышка поднята над основанием, внутри плата с ядром.', 'Кришку піднято над основою, усередині плата з ядром.'),
      L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face, with the stops for the Bluetooth antenna.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне, с упорами для антенны Bluetooth.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці, з упорами для антени Bluetooth.'),
    ],
    caps: [
      L('Inside: the board is screwed to four posts; pins under the lid rest on the core’s shield.', 'Внутри: плата прикручена к четырём стойкам, штырьки под крышкой упираются в экран ядра.', 'Усередині: плату прикручено до чотирьох стійок, штирки під кришкою впираються в екран ядра.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    parts: {
      'base-lipo': L('Base with a LiPo bay', 'Основание с отсеком LiPo', 'Основа з відсіком LiPo'),
      'lid-lipo': L('Lid for the LiPo version', 'Крышка для версии с LiPo', 'Кришка для версії з LiPo'),
    },
    files: [
      { part: 'base', kind: 'STL', file: 'rak19007-base.stl', bytes: 627884 },
      { part: 'base', kind: '3MF', file: 'rak19007-base.3mf', bytes: 158671 },
      { part: 'base', kind: 'STEP', file: 'rak19007-base.step', bytes: 164117 },
      { part: 'lid', kind: 'STL', file: 'rak19007-lid.stl', bytes: 466284 },
      { part: 'lid', kind: '3MF', file: 'rak19007-lid.3mf', bytes: 116812 },
      { part: 'lid', kind: 'STEP', file: 'rak19007-lid.step', bytes: 302306 },
      { part: 'base-lipo', kind: 'STL', file: 'rak19007-lipo-base.stl', bytes: 653084 },
      { part: 'base-lipo', kind: '3MF', file: 'rak19007-lipo-base.3mf', bytes: 166402 },
      { part: 'base-lipo', kind: 'STEP', file: 'rak19007-lipo-base.step', bytes: 276422 },
      { part: 'lid-lipo', kind: 'STL', file: 'rak19007-lipo-lid.stl', bytes: 516684 },
      { part: 'lid-lipo', kind: '3MF', file: 'rak19007-lipo-lid.3mf', bytes: 129594 },
      { part: 'lid-lipo', kind: 'STEP', file: 'rak19007-lipo-lid.step', bytes: 310100 },
      { part: 'usb', kind: 'STL', file: 'rak19007-test-usb.stl', bytes: 51084 },
      { part: 'sma', kind: 'STL', file: 'rak19007-test-sma.stl', bytes: 20884 },
      { part: 'board', kind: 'STL', file: 'rak19007-test-board.stl', bytes: 1850984 },
    ],
    needs: [
      L('A RAK19007 base board with a RAK4631 core, without sensor modules.', 'Базовая плата RAK19007 с ядром RAK4631, без модулей датчиков.', 'Базова плата RAK19007 з ядром RAK4631, без модулів датчиків.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10 cm long, for a 6.8 mm hole and an 8 mm nut, and a 2.4 GHz PCB antenna of 40 × 7 mm with a U.FL plug for Bluetooth.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10 см, под отверстие 6,8 мм и гайку на 8 мм, и печатная антенна 2,4 ГГц 40 × 7 мм со штекером U.FL для Bluetooth.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10 см, під отвір 6,8 мм і гайку на 8 мм, та друкована антена 2,4 ГГц 40 × 7 мм зі штекером U.FL для Bluetooth.'),
      L('Four M3 × 10 screws for the lid, and four M2.5 × 4 self-tapping screws for the board.', 'Четыре винта M3 × 10 для крышки и четыре самореза M2,5 × 4 для платы.', 'Чотири гвинти M3 × 10 для кришки й чотири саморізи M2,5 × 4 для плати.'),
      L('A USB-C cable whose plug is no more than 12.5 mm wide.', 'Кабель USB-C, у которого штекер не шире 12,5 мм.', 'Кабель USB-C, у якого штекер не ширший за 12,5 мм.'),
      L('For the LiPo version: a 103450 cell with a protection board and a JST PH plug, a solar panel of about 5 V with a JST ZH plug, and a 2.5 mm cable tie.', 'Для версии с LiPo: аккумулятор 103450 с платой защиты и штекером JST PH, солнечная панель около 5 В со штекером JST ZH и стяжка шириной 2,5 мм.', 'Для версії з LiPo: акумулятор 103450 із платою захисту й штекером JST PH, сонячна панель близько 5 В зі штекером JST ZH і стяжка завширшки 2,5 мм.'),
      L('If you like: two countersunk screws of 3–3.5 mm to hang the case on a wall. Screw the empty base on first.', 'По желанию: два винта с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену. Сначала прикрутите пустое основание.', 'За бажанням: два гвинти з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну. Спершу прикрутіть порожню основу.'),
    ],
    steps: [
      L('Fit the SMA jack in the back wall: flange inside, nut outside. Screw the RAK4631 onto the base board, click the pigtail onto its LoRa IPEX and the Bluetooth antenna onto the other one.', 'Поставьте разъём SMA в заднюю стенку: фланец внутри, гайка снаружи. Прикрутите RAK4631 к базовой плате, защёлкните пигтейл на её IPEX для LoRa, а антенну Bluetooth — на второй.', 'Поставте роз’єм SMA в задню стінку: фланець усередині, гайка зовні. Прикрутіть RAK4631 до базової плати, заклацніть пігтейл на її IPEX для LoRa, а антену Bluetooth — на другий.'),
      L('Set the board on the posts with its USB-C in the window, screw it down, and lay the pigtail as a loop over the empty sensor slots.', 'Поставьте плату на стойки так, чтобы USB-C вошёл в окно, прикрутите её и уложите пигтейл петлёй над пустыми гнёздами датчиков.', 'Поставте плату на стійки так, щоб USB-C увійшов у вікно, прикрутіть її й покладіть пігтейл петлею над порожніми гніздами датчиків.'),
      L('For the LiPo version: check the plug’s polarity, lay the cell in its bay and plug it into P1; pass the solar cable through the front hole, tie it to the bar, and plug it into P2.', 'Для версии с LiPo: проверьте полярность штекера, уложите аккумулятор в отсек и вставьте в P1; проведите кабель панели через переднее отверстие, привяжите к планке и вставьте в P2.', 'Для версії з LiPo: перевірте полярність штекера, покладіть акумулятор у відсік і вставте в P1; проведіть кабель панелі крізь передній отвір, прив’яжіть до планки й вставте в P2.'),
      L('Stick the Bluetooth antenna between the stops under the lid and close the lid with the four screws. A paper clip pushed straight into the USB window presses RESET.', 'Приклейте антенну Bluetooth между упорами под крышкой и закройте крышку четырьмя винтами. Скрепка, вставленная прямо в окно USB, нажимает RESET.', 'Приклейте антену Bluetooth між упорами під кришкою й закрийте кришку чотирма гвинтами. Скріпка, вставлена просто у вікно USB, натискає RESET.'),
    ],
    warn: L('<b class="lead">Screw the antenna on before you plug the board in.</b> Sending without an antenna can damage the radio chip.', '<b class="lead">Прикрутите антенну до того, как подключите плату.</b> Передача без антенны может повредить радиочип.', '<b class="lead">Прикрутіть антену до того, як під’єднаєте плату.</b> Передавання без антени може пошкодити радіочип.'),
    state: L('Version 1 of 15 December 2026, not printed yet. The board’s outline, holes and ports come from RAKwireless’s drawings; how high the core stands on its connector, where its two IPEX sockets sit and the parts under the board are estimates. Print the three test pieces first.', 'Версия 1 от 15 декабря 2026 года, ещё не печаталась. Контур платы, отверстия и порты взяты с чертежей RAKwireless; высота ядра на разъёме, места двух его гнёзд IPEX и детали снизу платы оценены. Сначала напечатайте три пробы.', 'Версія 1 від 15 грудня 2026 року, ще не друкувалася. Контур плати, отвори й порти взято з креслень RAKwireless; висоту ядра на роз’ємі, місця двох його гнізд IPEX і деталі знизу плати оцінено. Спершу надрукуйте три проби.'),
  },
  {
    id: 'rp2040zero', slug: 'rp2040-zero-lr30', board: null, size: [54, 49, 15], grams: 16,
    name: L('RP2040-Zero + DX-LR30', 'RP2040-Zero + DX-LR30', 'RP2040-Zero + DX-LR30'),
    title: L('A small case for an RP2040-Zero with a DX-LR30 module', 'Маленький корпус для RP2040-Zero с модулем DX-LR30', 'Маленький корпус для RP2040-Zero з модулем DX-LR30'),
    lede: L('For the cheapest 433 MHz node on our wiring page: a Waveshare RP2040-Zero and a DX-LR30 module, powered over USB-C. The same two parts take an ESP32-C3 Super Mini instead. The board rests on its edges only, because the processor sits underneath; three slots in the lid lie over RESET, the LED and BOOT of the RP2040-Zero.', 'Для самого дешёвого узла на 433 МГц с нашей страницы распайки: Waveshare RP2040-Zero и модуль DX-LR30, питание по USB-C. В те же две детали встаёт и ESP32-C3 Super Mini. Плата опирается только на края, потому что процессор у неё снизу. Три прорези в крышке приходятся на RESET, светодиод и BOOT платы RP2040-Zero.', 'Для найдешевшого вузла на 433 МГц з нашої сторінки розпаювання: Waveshare RP2040-Zero і модуль DX-LR30, живлення через USB-C. У ті самі дві деталі стає й ESP32-C3 Super Mini. Плата спирається лише на краї, бо процесор у неї знизу. Три прорізи в кришці припадають на RESET, світлодіод і BOOT плати RP2040-Zero.'),
    alts: [
      L('The closed case in off-white plastic, seen from the front: the USB-C window on the left of the front wall, three slots in the lid above the board and a screw at each corner.', 'Закрытый корпус из светлого пластика, вид спереди: окно USB-C слева в передней стенке, три прорези в крышке над платой и по винту на каждом углу.', 'Закритий корпус зі світлого пластику, вигляд спереду: вікно USB-C ліворуч у передній стінці, три прорізи в кришці над платою і по гвинту на кожному куті.'),
      L('The case with the lid off: the blue RP2040-Zero on the left with its USB-C at the front, the red bundle of wires in the channel, the green DX-LR30 module on the right with the antenna cable coiled on it, and the SMA jack in the back wall.', 'Корпус без крышки: слева синяя RP2040-Zero разъёмом USB-C вперёд, в канале красный пучок проводов, справа зелёный модуль DX-LR30 с кольцом антенного кабеля на нём, в задней стенке разъём SMA.', 'Корпус без кришки: ліворуч синя RP2040-Zero роз’ємом USB-C уперед, у каналі червоний пучок дротів, праворуч зелений модуль DX-LR30 з кільцем антенного кабелю на ньому, у задній стінці роз’єм SMA.'),
      L('The lid lifted above the base, with the board, the module and the SMA jack inside.', 'Крышка поднята над основанием, внутри плата, модуль и разъём SMA.', 'Кришку піднято над основою, усередині плата, модуль і роз’єм SMA.'),
      L('Both parts as they lie on the print bed: the base on its floor with the supports for the board and the module, and the lid on its outer face with four short posts.', 'Обе детали так, как они лежат на столе принтера: основание на дне, с опорами для платы и модуля, крышка на внешней стороне, с четырьмя короткими стойками.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, з опорами для плати й модуля, кришка на зовнішньому боці, з чотирма короткими стійками.'),
    ],
    caps: [
      L('Inside: the wires run in the channel between the board and the module and under the module.', 'Внутри: провода идут в канале между платой и модулем и под модулем.', 'Усередині: дроти йдуть у каналі між платою й модулем і під модулем.'),
      L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
      L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
    ],
    files: [
      { part: 'base', kind: 'STL', file: 'rp2040-zero-lr30-base.stl', bytes: 437484 },
      { part: 'base', kind: '3MF', file: 'rp2040-zero-lr30-base.3mf', bytes: 110656 },
      { part: 'base', kind: 'STEP', file: 'rp2040-zero-lr30-base.step', bytes: 341042 },
      { part: 'lid', kind: 'STL', file: 'rp2040-zero-lr30-lid.stl', bytes: 363284 },
      { part: 'lid', kind: '3MF', file: 'rp2040-zero-lr30-lid.3mf', bytes: 91936 },
      { part: 'lid', kind: 'STEP', file: 'rp2040-zero-lr30-lid.step', bytes: 204651 },
      { part: 'usb', kind: 'STL', file: 'rp2040-zero-lr30-test-usb.stl', bytes: 24884 },
      { part: 'sma', kind: 'STL', file: 'rp2040-zero-lr30-test-sma.stl', bytes: 20684 },
      { part: 'board', kind: 'STL', file: 'rp2040-zero-lr30-test-board.stl', bytes: 1288284 },
    ],
    needs: [
      L('A Waveshare RP2040-Zero or an ESP32-C3 Super Mini, without pin headers.', 'Waveshare RP2040-Zero или ESP32-C3 Super Mini, без штырьков.', 'Waveshare RP2040-Zero або ESP32-C3 Super Mini, без штирків.'),
      L('A DX-SMART DX-LR30 module and about ten thin silicone wires, 28–30 AWG, 4–6 cm long.', 'Модуль DX-SMART DX-LR30 и около десяти тонких силиконовых проводов 28–30 AWG длиной 4–6 см.', 'Модуль DX-SMART DX-LR30 і близько десяти тонких силіконових дротів 28–30 AWG завдовжки 4–6 см.'),
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с пигтейлом U.FL (IPEX) длиной 10 см, под отверстие 6,8 мм и гайку на 8 мм.', 'Роз’єм SMA-female на панель із пігтейлом U.FL (IPEX) завдовжки 10 см, під отвір 6,8 мм і гайку на 8 мм.'),
      L('Four M3 × 10 screws for the lid.', 'Четыре винта M3 × 10 для крышки.', 'Чотири гвинти M3 × 10 для кришки.'),
      L('A USB-C cable whose plug is no more than 12.5 mm wide.', 'Кабель USB-C, у которого штекер не шире 12,5 мм.', 'Кабель USB-C, у якого штекер не ширший за 12,5 мм.'),
      L('If you like: two countersunk screws of 3–3.5 mm to hang the case on a wall. Screw the empty base on first.', 'По желанию: два винта с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену. Сначала прикрутите пустое основание.', 'За бажанням: два гвинти з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну. Спершу прикрутіть порожню основу.'),
    ],
    steps: [
      L('Solder the wires between the board and the module as on the wiring page, bring them out from under the board, and keep the solder underneath low: there are 2 mm of room. Flash the firmware now, while BOOT is easy to reach.', 'Припаяйте провода между платой и модулем по странице распайки. Выводите их снизу платы и не делайте капли припоя высокими: места там 2 мм. Прошейте плату сейчас, пока до BOOT легко достать.', 'Припаяйте дроти між платою й модулем за сторінкою розпаювання. Виводьте їх знизу плати й не робіть краплі припою високими: місця там 2 мм. Прошийте плату зараз, поки до BOOT легко дістати.'),
      L('Lay the board on the left with its USB-C in the window. It must lie flat on its supports. Lay the module on the right with the antenna socket at the front wall, and tuck the wires into the channel and under the module.', 'Уложите плату слева, разъёмом USB-C в окно. Она должна лечь на опоры ровно. Модуль положите справа, антенным гнездом к передней стенке, а провода уберите в канал и под модуль.', 'Покладіть плату ліворуч, роз’ємом USB-C у вікно. Вона має лягти на опори рівно. Модуль покладіть праворуч, антенним гніздом до передньої стінки, а дроти заховайте в канал і під модуль.'),
      L('Fit the SMA jack in the back wall: flange inside, nut outside. Click the pigtail onto the module and coil the slack in two turns on top of it.', 'Поставьте разъём SMA в заднюю стенку: фланец внутри, гайка снаружи. Защёлкните пигтейл на модуле и уложите запас кабеля на него двумя витками.', 'Поставте роз’єм SMA в задню стінку: фланець усередині, гайка зовні. Заклацніть пігтейл на модулі й покладіть запас кабелю на нього двома витками.'),
      L('Lower the lid so that its round post goes through the coil, and drive in the four screws. A straightened paper clip through a slot presses BOOT or RESET.', 'Опустите крышку так, чтобы её круглая стойка прошла сквозь кольцо кабеля, и закрутите четыре винта. Выпрямленная скрепка через прорезь нажимает BOOT или RESET.', 'Опустіть кришку так, щоб її кругла стійка пройшла крізь кільце кабелю, і закрутіть чотири гвинти. Випрямлена скріпка крізь проріз натискає BOOT або RESET.'),
    ],
    warn: L('<b class="lead">Screw the antenna on before you plug the board in.</b> Sending without an antenna can damage the radio chip.', '<b class="lead">Прикрутите антенну до того, как подключите плату.</b> Передача без антенны может повредить радиочип.', '<b class="lead">Прикрутіть антену до того, як під’єднаєте плату.</b> Передавання без антени може пошкодити радіочип.'),
    state: L('Version 1 of 22 December 2026, not printed yet. The outlines of the RP2040-Zero and the module come from their makers’ drawings. The parts under the board were measured on a photo; the board’s thickness, the SMA jack and where the parts sit on the module are estimates. Print the three test pieces first.', 'Версия 1 от 22 декабря 2026 года, ещё не печаталась. Контуры RP2040-Zero и модуля взяты с чертежей производителей. Детали снизу платы измерены по фотографии; толщина платы, разъём SMA и места деталей на модуле оценены. Сначала напечатайте три пробы.', 'Версія 1 від 22 грудня 2026 року, ще не друкувалася. Контури RP2040-Zero і модуля взято з креслень виробників. Деталі знизу плати виміряно за фотографією; товщину плати, роз’єм SMA й місця деталей на модулі оцінено. Спершу надрукуйте три проби.'),
  },
];

// Closed triangle meshes for the case generator, and the binary STL file a slicer reads.
// A part is a list of shells; a shell is a list of triangles [a, b, c], points [x, y, z] in mm,
// wound counter-clockwise seen from outside, every edge shared with exactly one other triangle.

const EPS = 1e-9;
const same = (p, q) => Math.abs(p[0] - q[0]) < EPS && Math.abs(p[1] - q[1]) < EPS;
const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

// A hole through a panel: a convex outline symmetric about both axes through its centre, listed
// counter-clockwise from its rightmost point, with the points straight right, up, left and down of the
// centre in it (axis[0..3]). It owns a cell: its bounding box plus a margin, which must lie inside the
// panel and clear of other holes' cells.
function makeHole(cx, cy, hw, hh, quarter, margin) {
  const pts = [], axis = [];
  const sx = [1, -1, -1, 1], sy = [1, 1, -1, -1];
  for (let q = 0; q < 4; q++) {
    // Quadrant q runs from the axis point at angle 90°·q towards the next one.
    const start = q % 2 === 0 ? [cx + sx[q] * hw, cy] : [cx, cy + sy[q] * hh];
    const end = q % 2 === 0 ? [cx, cy + sy[q] * hh] : [cx + sx[q] * hw, cy];
    axis.push(pts.length);
    pts.push(start);
    for (const p of quarter(q, sx[q], sy[q])) if (!same(p, start) && !same(p, end) && !same(p, pts[pts.length - 1])) pts.push(p);
  }
  return { cx, cy, pts, axis, cell: [cx - hw - margin, cy - hh - margin, cx + hw + margin, cy + hh + margin] };
}
// A round hole of radius r, as a polygon of 4·k sides about 0.8 mm long.
function holeCircle(cx, cy, r, margin) {
  const k = Math.max(4, Math.ceil(2 * Math.PI * r / 0.8 / 4)), n = 4 * k;
  return makeHole(cx, cy, r, r, q => {
    const out = [];
    for (let i = 1; i < k; i++) { const a = 2 * Math.PI * (q * k + i) / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }, margin);
}
// A rectangle of half-sizes hw × hh with corners rounded to radius r (0 for square corners).
function holeRound(cx, cy, hw, hh, r, margin) {
  r = Math.max(0, Math.min(r, hw, hh));
  const k = r > 0 ? Math.max(2, Math.ceil(Math.PI * r / 2 / 0.8)) : 0;
  return makeHole(cx, cy, hw, hh, (q, sx, sy) => {
    const ox = cx + sx * (hw - r), oy = cy + sy * (hh - r), a0 = q * Math.PI / 2;
    if (!k) return [[cx + sx * hw, cy + sy * hh]];
    const out = [];
    for (let i = 0; i <= k; i++) { const a = a0 + (Math.PI / 2) * i / k; out.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]); }
    return out;
  }, margin);
}

// The flat face of a panel lx × ly with holes, as 2D triangles counter-clockwise, plus its outline.
// Grid lines run through the panel's edges and every hole cell's edges. Cells of the grid outside the
// holes are two triangles each. A hole's cell is filled by fans: each corner of the cell to the outline
// points in its quarter, each axis point to the grid points along its side of the cell.
function face(lx, ly, holes) {
  const uniq = a => [...new Set(a.map(v => +v.toFixed(9)))].sort((p, q) => p - q);
  const xs = uniq([0, lx, ...holes.flatMap(h => [h.cell[0], h.cell[2]])]);
  const ys = uniq([0, ly, ...holes.flatMap(h => [h.cell[1], h.cell[3]])]);
  for (const h of holes) h.cell = h.cell.map((v, i) => (i % 2 ? ys : xs).find(g => Math.abs(g - v) < 1e-6));
  const tris = [];
  const add = (a, b, c) => { const s = cross2(a, b, c); if (Math.abs(s) < 1e-12) return; tris.push(s > 0 ? [a, b, c] : [a, c, b]); };
  const owner = (x, y) => holes.find(h => x > h.cell[0] && x < h.cell[2] && y > h.cell[1] && y < h.cell[3]);
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
    if (owner((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) continue;
    const a = [xs[i], ys[j]], b = [xs[i + 1], ys[j]], c = [xs[i + 1], ys[j + 1]], d = [xs[i], ys[j + 1]];
    add(a, b, c); add(a, c, d);
  }
  for (const h of holes) {
    const [x0, y0, x1, y1] = h.cell, P = h.pts, n = P.length;
    const corners = [[x1, y1], [x0, y1], [x0, y0], [x1, y0]];
    for (let q = 0; q < 4; q++) {
      const from = h.axis[q], to = q < 3 ? h.axis[q + 1] : n;
      for (let i = from; i < to; i++) add(corners[q], P[i], P[(i + 1) % n]);
    }
    // Side fans: right side from the right axis point, top from the top one, and so on.
    const side = (pt, fixed, along, lo, hi, vertical) => {
      const g = (vertical ? ys : xs).filter(v => v >= lo - 1e-9 && v <= hi + 1e-9);
      for (let i = 0; i + 1 < g.length; i++) add(pt, vertical ? [fixed, g[i]] : [g[i], fixed], vertical ? [fixed, g[i + 1]] : [g[i + 1], fixed]);
    };
    side(P[h.axis[0]], x1, 'y', y0, y1, true);
    side(P[h.axis[1]], y1, 'x', x0, x1, false);
    side(P[h.axis[2]], x0, 'y', y0, y1, true);
    side(P[h.axis[3]], y0, 'x', x0, x1, false);
  }
  // The outline, counter-clockwise, through every grid point on the panel's edge.
  const outline = [...xs.map(x => [x, 0]), ...ys.slice(1).map(y => [lx, y]), ...xs.slice(0, -1).reverse().map(x => [x, ly]), ...ys.slice(1, -1).reverse().map(y => [0, y])];
  return { tris, outline };
}

// A solid panel lx × ly × t with holes through it, lying on z = 0. map(u, v, w) places it.
function slab(lx, ly, t, holes, map = (u, v, w) => [u, v, w]) {
  for (const h of holes) {
    const [x0, y0, x1, y1] = h.cell;
    if (x0 < -1e-9 || y0 < -1e-9 || x1 > lx + 1e-9 || y1 > ly + 1e-9) throw new Error('hole outside the panel');
    for (const g of holes) if (g !== h && x0 < g.cell[2] - 1e-9 && g.cell[0] < x1 - 1e-9 && y0 < g.cell[3] - 1e-9 && g.cell[1] < y1 - 1e-9) throw new Error('holes too close');
  }
  const { tris, outline } = face(lx, ly, holes);
  const out = [];
  const P = (p, w) => map(p[0], p[1], w);
  for (const [a, b, c] of tris) { out.push([P(a, t), P(b, t), P(c, t)]); out.push([P(a, 0), P(c, 0), P(b, 0)]); }
  const wall = (loop, inward) => {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      const [a, b] = inward ? [q, p] : [p, q];
      out.push([P(a, 0), P(b, 0), P(b, t)]); out.push([P(a, 0), P(b, t), P(a, t)]);
    }
  };
  wall(outline, false);
  for (const h of holes) wall(h.pts, true);
  return orient(out);
}
const box = (x0, y0, z0, x1, y1, z1) => slab(x1 - x0, y1 - y0, z1 - z0, [], (u, v, w) => [x0 + u, y0 + v, z0 + w]);
// A mapping may mirror the panel; turn the shell outward again if it did.
function orient(tris) {
  if (volume(tris) < 0) for (const tr of tris) [tr[1], tr[2]] = [tr[2], tr[1]];
  return tris;
}
const volume = tris => tris.reduce((s, [a, b, c]) => s + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0);

// Binary STL: an 80-byte header, the triangle count, then per triangle its normal, three corners and two spare bytes.
function stl(shells) {
  const tris = shells.flat(), buf = new ArrayBuffer(84 + 50 * tris.length), dv = new DataView(buf), b = new Uint8Array(buf);
  const head = 'radio hub case generator; units mm';
  for (let i = 0; i < head.length; i++) b[i] = head.charCodeAt(i);
  dv.setUint32(80, tris.length, true);
  let o = 84;
  for (const [a, p, c] of tris) {
    const u = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...n) || 1;
    for (const x of [n[0] / len, n[1] / len, n[2] / len, ...a, ...p, ...c]) { dv.setFloat32(o, x, true); o += 4; }
    o += 2;
  }
  return b;
}

// The generated case: an open box printed floor down, and a lid printed plate down whose lip pushes
// into the box. x runs along the board from the USB end, y across it, z up; all in mm.
const SLOT = { hw: 6.5, hh: 3.5 };     // USB-C slot 13 × 7 mm: room for the moulding of a cable's plug
const SMA = { r: 3.25, z: 6.5, room: 12, nut: 8 / Math.sqrt(3) }; // Ø6.5 mm for an SMA jack; its 8 mm nut, corner to centre
const DIV = 1.6;                       // the wall between board and battery
const LIP = { t: 1.6, h: 3 };          // the lid's lip: wall thickness and height

// p: l, w, h (board), bat (null or l, w, h), cl (play around parts), wall, floor, tape (foam tape under the
// parts), top (room above parts),
// usb { on, off (across, from the board's middle), z (centre above the floor) }, sma, win (null or x, y, w, h
// from the board's USB end and lower edge), fit (play per side between lip and walls).
function caseModel(p) {
  const errors = [];
  const bat = p.bat, F = p.floor, W = p.wall;
  const boardW = p.w + 2 * p.cl;
  const inner = {
    l: Math.max(p.l, bat ? bat.l : 0) + 2 * p.cl + (p.sma ? SMA.room : 0),
    w: boardW + (bat ? DIV + bat.w + 2 * p.cl : 0),
    h: (p.tape || 0) + Math.max(p.h, bat ? bat.h : 0) + p.top,
  };
  // An SMA jack's nut sits against the far wall, under the lip: grow a low box until it fits.
  if (p.sma) inner.h = Math.max(inner.h, Math.ceil((SMA.z + SMA.nut + 0.5) * 10) / 10);
  const H = F + inner.h + LIP.h;
  const outer = { l: inner.l + 2 * W, w: inner.w + 2 * W, h: H };
  const mid = W + p.cl + p.w / 2;
  const at = { lip: { l: inner.l - 2 * p.fit, w: inner.w - 2 * p.fit, z0: F + inner.h } };

  // Holes in an end wall: the panel runs across the box (u = y − W) and up from the floor (v = z − F).
  const wallHole = (name, hole, u, v, hw, hh) => {
    const m = 0.5;
    if (v - hh - m < 0) errors.push(L(`The ${name.en} runs into the floor: raise it.`, `${name.ru} упирается в дно: сместите выше.`, `${name.uk} впирається в дно: підніміть його.`));
    else if (v + hh + m > inner.h) errors.push(L(`The ${name.en} runs up into the lid’s lip (${fmt(inner.h, 1)} mm above the floor): lower it or add room above the board.`, `${name.ru} заходит под ободок крышки (${fmt(inner.h, 1)} мм над дном): сместите ниже или добавьте место над платой.`, `${name.uk} заходить під обідок кришки (${fmt(inner.h, 1)} мм над дном): опустіть його або додайте місце над платою.`));
    else if (u - hw - m < 0 || u + hw + m > inner.w) errors.push(L(`The ${name.en} runs into a side wall: move it across.`, `${name.ru} упирается в боковую стенку: сместите поперёк.`, `${name.uk} впирається в бічну стінку: зсуньте його впоперек.`));
    else return [hole(u, v, m)];
    return [];
  };
  const usbName = L('USB slot', 'Прорезь под USB', 'Проріз під USB'), smaName = L('SMA hole', 'Отверстие под SMA', 'Отвір під SMA');
  let usbHoles = [], smaHoles = [];
  if (p.usb && p.usb.on) {
    at.usb = { y: mid + p.usb.off, z: F + p.usb.z };
    usbHoles = wallHole(usbName, (u, v, m) => holeRound(u, v, SLOT.hw, SLOT.hh, SLOT.hh, m), at.usb.y - W, p.usb.z, SLOT.hw, SLOT.hh);
  }
  if (p.sma) {
    at.sma = { y: mid, z: F + SMA.z };
    smaHoles = wallHole(smaName, (u, v, m) => holeCircle(u, v, SMA.r, m), mid - W, SMA.z, SMA.r, SMA.r);
  }
  // The screen window, in the lid as printed: upside down, so across is mirrored.
  let winHoles = [];
  if (p.win) {
    const x = W + p.cl + p.win.x + p.win.w / 2, y = W + p.cl + p.win.y + p.win.h / 2;
    at.win = { x, y: outer.w - y };
    const lo = W + p.fit + LIP.t, m = 0.5;
    if (p.win.x + p.win.w > p.l || p.win.y + p.win.h > p.w) errors.push(L('The window reaches past the board: check its position and size.', 'Окно выходит за плату: проверьте его положение и размер.', 'Вікно виходить за плату: перевірте його положення й розмір.'));
    else if (x - p.win.w / 2 - m < lo || x + p.win.w / 2 + m > outer.l - lo || at.win.y - p.win.h / 2 - m < lo || at.win.y + p.win.h / 2 + m > outer.w - lo)
      errors.push(L(`The window reaches under the lid’s lip, which runs ${fmt(lo, 1)} mm in from the edge: make it smaller.`, `Окно заходит под ободок крышки, а он идёт в ${fmt(lo, 1)} мм от края: уменьшите окно.`, `Вікно заходить під обідок кришки, а він іде за ${fmt(lo, 1)} мм від краю: зменшіть вікно.`));
    else winHoles = [holeRound(x, at.win.y, p.win.w / 2, p.win.h / 2, 1, m)];
  }
  const divH = Math.min(6, inner.h - 2);
  if (bat && divH < 1) errors.push(L('There is too little room inside for the divider between the board and the battery: add room above the parts.', 'Внутри слишком мало места для перегородки между платой и аккумулятором: добавьте место над деталями.', 'Усередині замало місця для перегородки між платою й акумулятором: додайте місце над деталями.'));
  if (errors.length) return { errors, inner, outer, at, base: [], lid: [] };

  const base = [
    box(0, 0, 0, outer.l, outer.w, F),
    box(0, 0, F, outer.l, W, H),
    box(0, outer.w - W, F, outer.l, outer.w, H),
    slab(inner.w, H - F, W, usbHoles, (u, v, w) => [w, W + u, F + v]),
    slab(inner.w, H - F, W, smaHoles, (u, v, w) => [outer.l - W + w, W + u, F + v]),
  ];
  if (bat) {
    const y0 = W + boardW;
    at.divider = { y0, y1: y0 + DIV, h: divH };
    base.push(box(W, y0, F, outer.l - W, y0 + DIV, F + divH));
  }
  const lip = at.lip, ring = [lip.l / 2, lip.w / 2];
  const lid = [
    slab(outer.l, outer.w, F, winHoles),
    slab(lip.l, lip.w, LIP.h, [holeRound(ring[0], ring[1], ring[0] - LIP.t, ring[1] - LIP.t, 0, LIP.t)], (u, v, w) => [W + p.fit + u, W + p.fit + v, F + w]),
  ];
  return { errors, inner, outer, at, base, lid, lidH: F + LIP.h };
}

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

// A pointer to our own case for this board, if we made one.
function oursFor(id) {
  const m = OWN.find(x => x.board === id);
  return m ? `<p class="callout ok">${esc(T(m.fits))} <a href="#own" data-go="own" data-own="${m.id}">${esc(T(L('See the case.', 'Смотреть корпус.', 'Дивитися корпус.')))}</a></p>` : '';
}

function renderList() {
  const id = S.b, board = BOARDS.find(x => x.id === id);
  if (READY[id]) {
    $('#list').innerHTML = `<p class="callout ok">${esc(T(L(`The ${READY[id]} comes in its own case. Search Printables for its name for mounts, belt clips and covers made for it.`, `${READY[id]} продаётся в своём корпусе. Крепления, клипсы и накладки для него ищите на Printables по названию.`, `${READY[id]} продається у власному корпусі. Кріплення, кліпси й накладки для нього шукайте на Printables за назвою.`)))}</p>`;
    return;
  }
  const all = MODELS.filter(m => m.fits.includes(id));
  if (!all.length) {
    const ours = oursFor(id);
    $('#list').innerHTML = ours + `<p class="callout warn">${esc(T(L('The catalog has no cases for this build: its parts sit on a board of your own, so no two are the same.', 'Для этой сборки в каталоге корпусов нет: её детали стоят на вашей собственной плате, и двух одинаковых не бывает.', 'Для цієї збірки в каталозі корпусів немає: її деталі стоять на вашій власній платі, і двох однакових не буває.')))} <a href="#gen" data-go="gen">${esc(T(L('Make a box to its sizes below.', 'Сделайте коробку под её размеры ниже.', 'Зробіть коробку під її розміри нижче.')))}</a></p>`;
    return;
  }
  const f = { b: id, bat: S.bat, sell: S.sell, out: S.out, gps: S.gps && !board.gps, sma: S.sma };
  const r = pick(f);
  let h = oursFor(id) + (board.id === 'promicro' ? `<p class="callout warn">${esc(T(N.faketec))}</p>` : '');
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

// The page: state in the link, the catalog's form, the generator's form, drawing and downloads.
const D = {
  setH: L('Your node', 'Ваш узел', 'Ваш вузол'),
  boardL: L('Board', 'Плата', 'Плата'),
  useL: L('Where it will live', 'Где будет стоять', 'Де стоятиме'),
  batL: L('Battery', 'Аккумулятор', 'Акумулятор'),
  gpsL: L('Room for a GPS module', 'Место под GPS-модуль', 'Місце під GPS-модуль'),
  smaL: L('SMA antenna through the case', 'Антенна SMA через корпус', 'Антена SMA крізь корпус'),
  sellL: L('Only models whose prints I may sell', 'Только модели, отпечатки которых можно продавать', 'Лише моделі, надруковані копії яких можна продавати'),
  resH: L('Cases to print', 'Корпуса для печати', 'Корпуси для друку'),
  genH: L('Make a simple case to your own sizes', 'Простой корпус под свои размеры', 'Простий корпус під власні розміри'),
  genHint: L('A plain box with a push-on lid, built here in your browser as two STL files for a slicer. Nothing is sent anywhere. Measure your board with calipers: the sizes in the list are the maker’s and are only a start.', 'Простая коробка с крышкой на трении. Страница строит её прямо в браузере, двумя STL-файлами для слайсера, и никуда их не отправляет. Измерьте плату штангенциркулем: размеры из списка взяты у производителя и годятся только для начала.', 'Проста коробка з кришкою на терті. Сторінка будує її просто в браузері, двома STL-файлами для слайсера, і нікуди їх не надсилає. Виміряйте плату штангенциркулем: розміри зі списку взято у виробника, і вони годяться лише для початку.'),
  gpL: L('Sizes of', 'Размеры', 'Розміри'),
  glL: L('Board length, mm', 'Длина платы, мм', 'Довжина плати, мм'),
  gwL: L('Width, mm', 'Ширина, мм', 'Ширина, мм'),
  ghL: L('Height with parts, mm', 'Высота с деталями, мм', 'Висота з деталями, мм'),
  gbL: L('Battery beside the board', 'Аккумулятор рядом с платой', 'Акумулятор поруч із платою'),
  gblL: L('Battery length, mm', 'Длина аккумулятора, мм', 'Довжина акумулятора, мм'),
  gbwL: L('Width, mm', 'Ширина, мм', 'Ширина, мм'),
  gbhL: L('Height, mm', 'Высота, мм', 'Висота, мм'),
  guL: L('USB-C slot in the end wall', 'Прорезь USB-C в торцевой стенке', 'Проріз USB-C у торцевій стінці'),
  guzL: L('Slot centre above the floor, mm', 'Центр прорези над дном, мм', 'Центр прорізу над дном, мм'),
  guzHint: L('With the board on its foam tape: measure to the middle of the USB socket.', 'Плата лежит на вспененном скотче: меряйте до середины гнезда USB.', 'Плата лежить на спіненому скотчі: міряйте до середини гнізда USB.'),
  guxL: L('Off the board’s middle, mm', 'Смещение от середины платы, мм', 'Зсув від середини плати, мм'),
  guxHint: L('Up in the drawing is plus.', 'Вверх на рисунке — плюс.', 'Догори на рисунку — плюс.'),
  gsL: L('SMA antenna hole in the far wall (adds 12 mm inside for the jack)', 'Отверстие под антенну SMA в дальней стенке (внутри +12 мм под разъём)', 'Отвір під антену SMA в дальній стінці (усередині +12 мм під роз’єм)'),
  gwnL: L('Window in the lid for the screen', 'Окно в крышке для экрана', 'Вікно в кришці для екрана'),
  gwxL: L('From the USB end, mm', 'От торца с USB, мм', 'Від торця з USB, мм'),
  gwyL: L('From the lower edge, mm', 'От нижнего края, мм', 'Від нижнього краю, мм'),
  gwwL: L('Window length, mm', 'Длина окна, мм', 'Довжина вікна, мм'),
  gwhL: L('Window width, mm', 'Ширина окна, мм', 'Ширина вікна, мм'),
  gmore: L('Walls and play', 'Стенки и зазоры', 'Стінки й зазори'),
  gwallL: L('Wall, mm', 'Стенка, мм', 'Стінка, мм'),
  gflL: L('Floor and lid, mm', 'Дно и крышка, мм', 'Дно й кришка, мм'),
  gclL: L('Play around parts, mm', 'Зазор вокруг деталей, мм', 'Зазор навколо деталей, мм'),
  gtapeL: L('Foam tape under the parts, mm', 'Вспененный скотч под деталями, мм', 'Спінений скотч під деталями, мм'),
  gtopL: L('Room above the parts, mm', 'Место над деталями, мм', 'Місце над деталями, мм'),
  gfitL: L('Lid play per side, mm', 'Зазор крышки на сторону, мм', 'Зазор кришки на бік, мм'),
  dlBase: L('Download the box (STL)', 'Скачать коробку (STL)', 'Завантажити коробку (STL)'),
  dlLid: L('Download the lid (STL)', 'Скачать крышку (STL)', 'Завантажити кришку (STL)'),
  greset: L('Back to the board’s sizes', 'Вернуть размеры платы', 'Повернути розміри плати'),
  outH: L('Outdoors: a printed case is not waterproof', 'На улице: печатный корпус не защищён от воды', 'Надворі: друкований корпус не захищений від води'),
  out1: L('Print outdoor parts in PETG or ASA. PLA softens in summer sun and turns brittle.', 'Детали для улицы печатайте из PETG или ASA. PLA размягчается на летнем солнце и становится хрупким.', 'Деталі для вулиці друкуйте з PETG або ASA. PLA розм’якшується на літньому сонці й стає крихким.'),
  out2: L('Layer lines and joints let water in. Without a rubber gasket and sealed cable glands no printed case is IP65, whatever its page says.', 'Вода проходит по слоям печати и стыкам. Без резинового уплотнителя и герметичных кабельных вводов печатный корпус не будет IP65, что бы ни было написано на его странице.', 'Вода проходить шарами друку та стиками. Без гумового ущільнювача й герметичних кабельних вводів друкований корпус не буде IP65, що б не було написано на його сторінці.'),
  out3: L('For a node on a mast, a bought IP65 or IP67 junction box with a cable gland is cheaper than a failed print. Print only the insert that holds the board and battery inside it.', 'Для узла на мачте купленная распределительная коробка IP65 или IP67 с кабельным вводом обойдётся дешевле испорченной печати. Напечатайте только вкладыш, который держит в ней плату и аккумулятор.', 'Для вузла на щоглі куплена розподільна коробка IP65 або IP67 з кабельним вводом коштуватиме менше, ніж зіпсований друк. Надрукуйте лише вкладиш, що тримає в ній плату й акумулятор.'),
  out4: L('Mount the box with its openings facing down, and drill a 2 mm hole at the lowest point so condensation can drain.', 'Ставьте коробку отверстиями вниз и просверлите в самой нижней точке отверстие 2 мм, чтобы стекал конденсат.', 'Ставте коробку отворами донизу й просвердліть у найнижчій точці отвір 2 мм, щоб стікав конденсат.'),
  out5: L('A lithium cell in a closed box in the sun gets far hotter than the air. Shade it, and check the charging temperature limits of the cell and the charger.', 'Литиевый элемент в закрытой коробке на солнце нагревается намного сильнее воздуха. Притените его и проверьте, при какой температуре элемент и зарядное устройство разрешают зарядку.', 'Літієвий елемент у закритій коробці на сонці нагрівається значно сильніше за повітря. Затініть його й перевірте, за якої температури елемент і зарядний пристрій дозволяють заряджання.'),
  ownE: L('Our own models', 'Наши модели', 'Наші моделі'),
  ownPickL: L('Choose a case', 'Выберите корпус', 'Оберіть корпус'),
  ownS1: L('Size with the lid on', 'Размер с крышкой', 'Розмір із кришкою'),
  ownS2: L('Plastic for both parts', 'Пластик на обе детали', 'Пластик на обидві деталі'),
  ownS3: L('Print settings', 'Настройки печати', 'Налаштування друку'),
  ownS3v: L('0.2 mm layers, 3 walls, 15 % infill', 'слой 0,2 мм, 3 стенки, заполнение 15 %', 'шар 0,2 мм, 3 стінки, заповнення 15 %'),
  ownS4: L('Supports', 'Поддержки', 'Підтримки'),
  ownS4v: L('none: base floor down, lid face down', 'не нужны: основание дном вниз, крышка лицом вниз', 'не потрібні: основа дном донизу, кришка лицем донизу'),
  ownFH: L('Files', 'Файлы', 'Файли'),
  ownFHint: L('New printer or new plastic? Print the three small test pieces first: they check the USB window, the SMA hole and how the board sits, in minutes and a few grams.', 'Новый принтер или новый пластик? Сначала напечатайте три маленькие пробы: они проверяют окно USB, отверстие SMA и посадку платы за минуты и несколько граммов.', 'Новий принтер чи новий пластик? Спершу надрукуйте три маленькі проби: вони перевіряють вікно USB, отвір SMA і посадку плати за хвилини й кілька грамів.'),
  ownNeedH: L('What else you need', 'Что ещё понадобится', 'Що ще знадобиться'),
  ownAsmH: L('Putting it together', 'Сборка', 'Складання'),
  ownSize: L('75 × 78 × 15.5 mm', '75 × 78 × 15,5 мм', '75 × 78 × 15,5 мм'),
  ownGrams: L('about 33 g of PETG', 'около 33 г PETG', 'близько 33 г PETG'), // the first case; renderOwn() writes the chosen one's
  ownLic: L(`Licence: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. For every case here: you may print it for yourself, share it and change it if you name Perunlight; you may not sell prints or the files. The same terms are in <a href="${RH.asset('models/license.txt')}">the licence file</a>.`, `Лицензия: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. Для каждого корпуса здесь: печатать для себя, делиться и изменять можно, если указать Perunlight; продавать отпечатки или файлы нельзя. Те же условия — в <a href="${RH.asset('models/license.txt')}">файле лицензии</a> (на английском).`, `Ліцензія: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. Для кожного корпусу тут: друкувати для себе, ділитися й змінювати можна, якщо зазначити Perunlight; продавати надруковані копії чи файли не можна. Ті самі умови — у <a href="${RH.asset('models/license.txt')}">файлі ліцензії</a> (англійською).`),
  ab1h: L('Where the models come from', 'Откуда модели', 'Звідки моделі'),
  ab1: L(`The list holds models from Printables made for the boards in the node planner, as they stood on ${CHECKED}. Each one links to its page, where the files, print settings and the author’s notes are. “Posted prints” counts people who uploaded a photo of their own print: a rough sign that a model works. Nothing here is a copy of anyone’s files.`, `В списке модели с Printables для плат из конструктора узла, данные на ${CHECKED}. Каждая ссылка ведёт на страницу модели: там файлы, настройки печати и заметки автора. «Выложенных отпечатков» — сколько людей загрузили фото своего отпечатка: грубый признак того, что модель удачная. Чужих файлов здесь нет, только ссылки.`, `У списку моделі з Printables для плат із конструктора вузла, дані станом на ${CHECKED}. Кожне посилання веде на сторінку моделі: там файли, налаштування друку й нотатки автора. «Фото надрукованих копій» — скільки людей завантажили фото своєї надрукованої копії: груба ознака того, що модель вдала. Чужих файлів тут немає, лише посилання.`),
  ab2h: L('Licences in plain words', 'Лицензии простыми словами', 'Ліцензії простими словами'),
  ab2: L('Every model can be printed for yourself. Creative Commons licences with NC forbid selling prints, ND forbids sharing changed versions, SA asks that changed versions keep the same licence, and BY asks you to name the author. The Printables Standard Digital File License allows personal use only. Some authors add their own terms in the description, and the list flags those. The model’s own page decides: read it before you sell anything.', 'Любую модель можно напечатать для себя. Лицензии Creative Commons с NC запрещают продавать отпечатки, ND запрещает выкладывать изменённые версии, SA требует выкладывать их под той же лицензией, BY требует указывать автора. Стандартная лицензия Printables (Standard Digital File License) разрешает только личное использование. Некоторые авторы добавляют в описание свои условия, список их отмечает. Решает страница самой модели: прочтите её, прежде чем что-то продавать.', 'Будь-яку модель можна надрукувати для себе. Ліцензії Creative Commons з NC забороняють продавати надруковані копії, ND забороняє викладати змінені версії, SA вимагає викладати їх під тією самою ліцензією, BY вимагає вказувати автора. Стандартна ліцензія Printables (Standard Digital File License) дозволяє лише особисте використання. Деякі автори додають в опис власні умови, список їх позначає. Вирішує сторінка самої моделі: прочитайте її, перш ніж щось продавати.'),
  ab3h: L('How the generated case is built', 'Как устроен корпус из генератора', 'Як влаштовано корпус із генератора'),
  ab3: L('The box is a floor, four walls and, with a battery, a low divider between the battery and the board, so wires can pass over it. Inside it is the board plus the play on each side; the lid’s lip goes in above the parts. The USB-C slot is 13 × 7 mm, for the moulding of a cable’s plug, and the SMA hole is 6.5 mm across, for a jack with an 8 mm nut. Each STL file holds a few closed solids that touch; slicers join them.', 'Коробка — это дно, четыре стенки и, если есть аккумулятор, низкая перегородка между ним и платой: провода проходят над ней. Внутри — плата плюс зазор с каждой стороны; ободок крышки входит выше деталей. Прорезь USB-C 13 × 7 мм — под пластиковый корпус штекера кабеля, отверстие SMA 6,5 мм — под разъём с гайкой 8 мм. Каждый STL-файл — несколько замкнутых тел, которые касаются друг друга; слайсер их объединяет.', 'Коробка — це дно, чотири стінки й, якщо є акумулятор, низька перегородка між ним і платою: дроти проходять над нею. Усередині — плата плюс зазор з кожного боку; обідок кришки заходить вище за деталі. Проріз USB-C 13 × 7 мм — під пластиковий корпус штекера кабелю, отвір SMA 6,5 мм — під роз’єм із гайкою 8 мм. Кожен STL-файл — кілька замкнених тіл, що торкаються одне одного; слайсер їх об’єднує.'),
  ab4h: L('Before you print', 'Перед печатью', 'Перед друком'),
  ab4: L('Nobody has printed this exact case yet: it is untested until you print it. Print the box first and check the board, the battery and the USB plug before you print the lid. Printers differ, so if the lid is loose or tight, change its play and print the lid again. Hold the board and battery with double-sided foam tape, and never let a lithium cell rest against hot parts or sharp pins.', 'Именно этот корпус ещё никто не печатал: он не проверен, пока вы его не напечатаете. Сначала напечатайте коробку и примерьте плату, аккумулятор и штекер USB, потом печатайте крышку. Принтеры разные: если крышка болтается или туго входит, поменяйте зазор и перепечатайте крышку. Плату и аккумулятор держите на двустороннем вспененном скотче и не давайте литиевому элементу лежать на горячих деталях или острых выводах.', 'Саме цей корпус ще ніхто не друкував: він не перевірений, доки ви його не надрукуєте. Спершу надрукуйте коробку й приміряйте плату, акумулятор і штекер USB, потім друкуйте кришку. Принтери різні: якщо кришка теліпається або туго заходить, змініть зазор і передрукуйте кришку. Плату й акумулятор тримайте на двобічному спіненому скотчі й не давайте літієвому елементу лежати на гарячих деталях або гострих виводах.'),
};

// Generator fields: allowed range of each number, and the yes/no ones.
const GNUM = { gl: [10, 200], gw: [10, 200], gh: [2, 60], gbl: [10, 200], gbw: [5, 200], gbh: [2, 60], guz: [0, 60], gux: [-50, 50], gwx: [0, 200], gwy: [0, 200], gww: [5, 200], gwh: [5, 200], gwall: [1.2, 5], gfl: [1.2, 5], gcl: [0, 3], gtape: [0, 5], gtop: [0, 20], gfit: [0, 1] };
const GBOOL = ['gu', 'gs', 'gwn'];
const GNAME = {
  gl: L('Board length', 'Длина платы', 'Довжина плати'), gw: L('Board width', 'Ширина платы', 'Ширина плати'), gh: L('Board height', 'Высота платы', 'Висота плати'),
  gbl: L('Battery length', 'Длина аккумулятора', 'Довжина акумулятора'), gbw: L('Battery width', 'Ширина аккумулятора', 'Ширина акумулятора'), gbh: L('Battery height', 'Высота аккумулятора', 'Висота акумулятора'),
  guz: L('USB slot height', 'Высота прорези USB', 'Висота прорізу USB'), gux: L('USB slot offset', 'Смещение прорези USB', 'Зсув прорізу USB'),
  gwx: L('Window position along', 'Положение окна вдоль', 'Положення вікна вздовж'), gwy: L('Window position across', 'Положение окна поперёк', 'Положення вікна впоперек'),
  gww: L('Window length', 'Длина окна', 'Довжина вікна'), gwh: L('Window width', 'Ширина окна', 'Ширина вікна'),
  gwall: L('Wall', 'Стенка', 'Стінка'), gfl: L('Floor and lid', 'Дно и крышка', 'Дно й кришка'), gcl: L('Play around parts', 'Зазор вокруг деталей', 'Зазор навколо деталей'), gtape: L('Foam tape under the parts', 'Вспененный скотч под деталями', 'Спінений скотч під деталями'),
  gtop: L('Room above the parts', 'Место над деталями', 'Місце над деталями'), gfit: L('Lid play', 'Зазор крышки', 'Зазор кришки'),
};
const DIMS = ['gp', 'gl', 'gw', 'gh', 'guz', 'gux', 'gwx', 'gwy', 'gww', 'gwh'];
const GKEYS = ['gp', 'gb', ...Object.keys(GNUM), ...GBOOL];

const S = { b: 'heltecv3', out: false, bat: '', gps: false, sma: false, sell: false, own: '', g: {} };
const own = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k);
const presetFor = b => (own(PRESETS, b) ? b : b === 'promicro' || b === 'ebytes3' ? 'perf' : 'own');
const r2 = n => Math.round(n * 100) / 100;

function readHash() {
  const q = new URLSearchParams(location.hash.slice(1)), b = q.get('b');
  S.b = BOARDS.some(x => x.id === b) || own(READY, b) ? b : 'heltecv3';
  S.out = q.get('use') === 'out';
  S.bat = own(BAT_FILTER, q.get('bat')) ? q.get('bat') : '';
  for (const k of ['gps', 'sma', 'sell']) S[k] = q.get(k) === '1';
  S.own = OWN.some(m => m.id === q.get('own')) ? q.get('own') : '';
  S.g = {};
  for (const k of GKEYS) if (q.has(k)) S.g[k] = q.get(k);
}
function save() {
  const q = new URLSearchParams();
  q.set('b', S.b);
  if (S.out) q.set('use', 'out');
  if (S.bat) q.set('bat', S.bat);
  for (const k of ['gps', 'sma', 'sell']) if (S[k]) q.set(k, '1');
  if (S.own) q.set('own', S.own);
  for (const k of GKEYS) if (S.g[k] != null) q.set(k, S.g[k]);
  history.replaceState(null, '', '#' + q);
}

// The generator's values: what the link sets, else the board's sizes and plain defaults.
function genVals() {
  const g = S.g, gp = own(PRESETS, g.gp) ? g.gp : presetFor(S.b), pr = PRESETS[gp];
  const gb = own(BATTERIES, g.gb) ? g.gb : pr.batInside ? 'none' : ({ lipo: 'b103450', 18650: 'h18650', '2x18650': 'h2x18650' }[S.bat] || 'none');
  const bt = BATTERIES[gb], v = { gp, gb, bad: [] };
  const num = (k, def) => {
    const raw = g[k];
    if (raw == null || String(raw).trim() === '') return (v[k] = def);
    const n = parseFloat(raw), [lo, hi] = GNUM[k];
    if (!(isFinite(n) && n >= lo && n <= hi)) v.bad.push(k);
    return (v[k] = isFinite(n) ? n : def);
  };
  num('gl', pr.l); num('gw', pr.w); num('gh', pr.h);
  num('gbl', bt.l || 50); num('gbw', bt.w || 34); num('gbh', bt.h || 10);
  num('gtape', 1);
  num('guz', r2(v.gtape + v.gh / 2)); num('gux', 0);
  num('gww', r2(Math.max(5, Math.min(26, v.gl - 4)))); num('gwh', r2(Math.max(5, Math.min(14, v.gw - 4))));
  num('gwx', r2(Math.max(0, (v.gl - v.gww) / 2))); num('gwy', r2(Math.max(0, (v.gw - v.gwh) / 2)));
  num('gwall', 2); num('gfl', 2); num('gcl', 0.5); num('gtop', 1); num('gfit', 0.2);
  const dflt = { gu: true, gs: S.sma, gwn: false };
  for (const k of GBOOL) v[k] = own(g, k) ? g[k] === '1' : dflt[k];
  return v;
}
const params = v => ({
  l: v.gl, w: v.gw, h: v.gh, bat: v.gb === 'none' ? null : { l: v.gbl, w: v.gbw, h: v.gbh }, cl: v.gcl, wall: v.gwall, floor: v.gfl, tape: v.gtape, top: v.gtop,
  usb: { on: v.gu, off: v.gux, z: v.guz }, sma: v.gs, win: v.gwn ? { x: v.gwx, y: v.gwy, w: v.gww, h: v.gwh } : null, fit: v.gfit,
});

function buildForm() {
  const opt = (id, name) => `<option value="${id}"${id === S.b ? ' selected' : ''}>${esc(T(name))}</option>`;
  $('#b').innerHTML = `<optgroup label="${esc(T(L('Boards that need a case', 'Платы, которым нужен корпус', 'Плати, яким потрібен корпус')))}">${BOARDS.map(b => opt(b.id, b.name)).join('')}</optgroup><optgroup label="${esc(T(L('Ready-made devices', 'Готовые устройства', 'Готові пристрої')))}">${Object.entries(READY).map(([id, n]) => opt(id, n)).join('')}</optgroup>`;
  $('#b').value = S.b;
  $('#use').innerHTML = Object.entries(USES).map(([k, u]) => `<button type="button" class="opt" role="radio" data-u="${k}" aria-checked="${(k === 'out') === S.out}" tabindex="${(k === 'out') === S.out ? 0 : -1}"><b>${esc(T(u.name))}</b><small>${esc(T(u.note))}</small></button>`).join('');
  $('#bat').innerHTML = BAT_ORDER.map(k => `<option value="${k}">${esc(T(BAT_FILTER[k]))}</option>`).join('');
  $('#bat').value = S.bat;
  for (const k of ['gps', 'sma', 'sell']) $('#' + k).checked = S[k];
  const board = BOARDS.find(x => x.id === S.b);
  $('#gpsBox').hidden = !board || !!board.gps;
  $('#gp').innerHTML = Object.entries(PRESETS).map(([k, p]) => `<option value="${k}">${esc(T(p.name))}</option>`).join('');
  $('#gb').innerHTML = Object.entries(BATTERIES).map(([k, b]) => `<option value="${k}">${esc(T(b.name))}</option>`).join('');
  fillGen();
}
// Put the generator's values in its fields; a field being typed in is left alone by the input handler.
// Fields still at their defaults follow the values they come from (the slot height follows the board's).
function followGen(typing) {
  const v = genVals();
  for (const k of Object.keys(GNUM)) if (k !== typing && S.g[k] == null) $('#' + k).value = String(v[k]);
}
function fillGen() {
  const v = genVals();
  $('#gp').value = v.gp; $('#gb').value = v.gb;
  for (const k of Object.keys(GNUM)) $('#' + k).value = S.g[k] != null ? S.g[k] : String(v[k]);
  for (const k of GBOOL) $('#' + k).checked = v[k];
}

function render() { renderList(); renderGen(); renderOwn(); }

// Our own cases: the one picked (by its button or a link), else the one for the catalog's board, else the first.
const ownModel = () => OWN.find(m => m.id === S.own) || OWN.find(m => m.board === S.b) || OWN[0];
const KB = L('KB', 'КБ', 'КБ'), MB = L('MB', 'МБ', 'МБ');
// A no-break space keeps the number with its unit when a narrow table wraps the link.
const sizeText = b => (b < 1000 * 1024 ? `${fmt(b / 1024)} ${T(KB)}` : `${fmt(b / 1048576, 1)} ${T(MB)}`);
const mm = n => fmt(n, Number.isInteger(n) ? 0 : 1);
const sizeOf = m => `${m.size.map(mm).join(' × ')} ${T(L('mm', 'мм', 'мм'))}`;
function renderOwn() {
  const m = ownModel(), kinds = ['STL', '3MF', 'STEP'];
  const pick = $('#ownPick');
  pick.hidden = OWN.length < 2;
  pick.innerHTML = OWN.map(x => `<button type="button" class="opt" role="radio" data-own="${x.id}" aria-checked="${x === m}" tabindex="${x === m ? 0 : -1}"><b>${esc(T(x.name))}</b><small>${esc(sizeOf(x))}</small></button>`).join('');
  ['closed', 'open', 'exploded', 'print'].forEach((v, i) => {
    const img = $('#oi' + (i + 1));
    img.src = RH.asset(`models/${m.slug}-${v}.png`);
    img.alt = T(m.alts[i]);
  });
  m.caps.forEach((c, i) => { $('#oc' + (i + 2)).textContent = T(c); });
  $('#ownH').textContent = T(m.title);
  $('#ownLede').textContent = T(m.lede);
  $('#ownSize').textContent = sizeOf(m);
  $('#ownGrams').textContent = T(L(`about ${m.grams} g of PETG`, `около ${m.grams} г PETG`, `близько ${m.grams} г PETG`));
  const parts = [...new Set(m.files.map(f => f.part))];
  const cell = (part, kind) => {
    const f = m.files.find(x => x.part === part && x.kind === kind);
    return f ? `<td><a href="${RH.asset('models/' + f.file)}" download="${f.file}">${kind}, ${esc(sizeText(f.bytes))}</a></td>` : '<td>—</td>';
  };
  const label = k => T((m.parts && m.parts[k]) || OWN_PARTS[k]);
  $('#ownFiles').innerHTML = `<thead><tr><th scope="col">${esc(T(L('Part', 'Деталь', 'Деталь')))}</th>${kinds.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead>`
    + `<tbody>${parts.map(k => `<tr><th scope="row">${esc(label(k))}</th>${kinds.map(kind => cell(k, kind)).join('')}</tr>`).join('')}</tbody>`;
  $('#ownNeeds').innerHTML = m.needs.map(x => `<li>${esc(T(x))}</li>`).join('');
  $('#ownSteps').innerHTML = m.steps.map(x => `<li>${esc(T(x))}</li>`).join('');
  const w = $('#ownWarn');
  w.hidden = !m.warn;
  w.innerHTML = m.warn ? T(m.warn) : '';
  $('#ownState').textContent = T(m.state);
}

function renderGen() {
  const v = genVals(), pr = PRESETS[v.gp];
  $('#gpSrc').innerHTML = pr.batInside ? `${esc(T(L('Sizes from ', 'Размеры: ', 'Розміри: ')))}<a href="${pr.url}" rel="noopener" target="_blank">${esc(T(pr.src))}</a>. ${esc(T(L('They include its 18650 holder, so no battery goes beside it.', 'В них входит держатель 18650, поэтому аккумулятор рядом не нужен.', 'У них входить тримач 18650, тому акумулятор поруч не потрібен.')))}`
    : pr.src ? `${esc(T(L('Sizes from ', 'Размеры: ', 'Розміри: ')))}${pr.url ? `<a href="${pr.url}" rel="noopener" target="_blank">${esc(T(pr.src))}</a>` : esc(T(pr.src))}.${pr.guess ? ' ' + esc(T(L('Measure the height yourself.', 'Высоту измерьте сами.', 'Висоту виміряйте самі.'))) : ''}${pr.warn ? ' ' + esc(T(pr.warn)) : ''}`
    : esc(T(L('Type your board’s sizes, measured with calipers.', 'Впишите размеры своей платы, измеренные штангенциркулем.', 'Впишіть розміри своєї плати, виміряні штангенциркулем.')));
  $('#gbDims').hidden = v.gb === 'none';
  $('#guDims').hidden = !v.gu;
  $('#gwDims').hidden = !v.gwn;
  for (const k of Object.keys(GNUM)) {
    const e = $('#' + k);
    if (v.bad.includes(k)) { e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', 'genErr'); }
    else { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); }
  }
  const n = x => fmt(x, Number.isInteger(x) ? 0 : 1).replace(/^-/, '\u2212'), range = k => `${n(GNUM[k][0])}\u2013${n(GNUM[k][1])}`;
  let errs = v.bad.map(k => L(`${GNAME[k].en}: ${range(k)} mm.`, `${GNAME[k].ru}: ${range(k)} мм.`, `${GNAME[k].uk}: ${range(k)} мм.`));
  const m = errs.length ? null : caseModel(params(v));
  if (m) errs = m.errors;
  const err = $('#genErr');
  err.innerHTML = errs.map(e => esc(T(e))).join('<br>');
  err.hidden = !errs.length;
  $('#dlBase').disabled = $('#dlLid').disabled = !!errs.length;
  if (errs.length) { $('#genFig').innerHTML = ''; $('#genOut').innerHTML = ''; $('#genNotes').innerHTML = ''; return; }
  const o = m.outer, i = m.inner, mm = T(L('mm', 'мм', 'мм'));
  const grams = (volume(m.base.flat()) + volume(m.lid.flat())) / 1000 * 1.27;
  const st = [
    [L('Box, outside', 'Коробка снаружи', 'Коробка ззовні'), `${fmt(o.l, 1)} × ${fmt(o.w, 1)} × ${fmt(o.h, 1)} ${mm}`],
    [L('Height with the lid on', 'Высота с крышкой', 'Висота з кришкою'), `${fmt(o.h + v.gfl, 1)} ${mm}`],
    [L('Room inside', 'Место внутри', 'Місце всередині'), `${fmt(i.l, 1)} × ${fmt(i.w, 1)} × ${fmt(i.h, 1)} ${mm}`],
    [L('Plastic, printed solid', 'Расход пластика при сплошной печати', 'Витрата пластику за суцільного друку'), `${T(L('about', 'около', 'близько'))} ${fmt(grams, 0)} ${T(L('g of PETG', 'г PETG', 'г PETG'))}`],
  ];
  $('#genOut').innerHTML = st.map(([k, x]) => `<div><dt>${esc(T(k))}</dt><dd>${esc(x)}</dd></div>`).join('');
  const notes = [];
  if (o.l > 200 || o.w > 200) notes.push(L('It is more than 200 mm long or wide: check that it fits your printer’s bed.', 'Длина или ширина больше 200 мм: проверьте, поместится ли на стол принтера.', 'Довжина чи ширина понад 200 мм: перевірте, чи поміститься на стіл принтера.'));
  notes.push(L('Untested until you print it: print the box first and try the board, the battery and the USB plug in it before you print the lid.', 'Не проверено, пока не напечатаете: сначала напечатайте коробку и примерьте в ней плату, аккумулятор и штекер USB, потом печатайте крышку.', 'Не перевірено, доки не надрукуєте: спершу надрукуйте коробку й приміряйте в ній плату, акумулятор і штекер USB, потім друкуйте кришку.'));
  notes.push(L('Print the box floor down and the lid plate down. Neither needs supports.', 'Коробку печатайте дном вниз, крышку — плоской стороной вниз. Поддержки не нужны.', 'Коробку друкуйте дном донизу, кришку — пласким боком донизу. Підтримки не потрібні.'));
  notes.push(L('Hold the board and the battery with double-sided foam tape. The lid holds by friction: if it is loose, print it again with less play; if tight, with more.', 'Плату и аккумулятор держите на двустороннем вспененном скотче. Крышка держится на трении: если болтается, перепечатайте её с меньшим зазором, если туго — с большим.', 'Плату й акумулятор тримайте на двобічному спіненому скотчі. Кришка тримається на терті: якщо теліпається, передрукуйте її з меншим зазором, якщо туго — з більшим.'));
  if (v.gb !== 'none') notes.push(L('Use a cell with a protection circuit, and lead its wires over the divider, clear of the lid’s lip, so closing the lid cannot pinch them.', 'Берите элемент со схемой защиты, а провода ведите над перегородкой, в стороне от ободка крышки, чтобы крышка их не пережала.', 'Беріть елемент зі схемою захисту, а дроти ведіть над перегородкою, осторонь обідка кришки, щоб кришка їх не перетиснула.'));
  if (v.gs) notes.push(L('The SMA jack’s nut tightens from inside: fit the jack before the board goes in.', 'Гайка разъёма SMA затягивается изнутри: поставьте разъём до того, как положите плату.', 'Гайка роз’єму SMA затягується зсередини: поставте роз’єм до того, як покладете плату.'));
  $('#genNotes').innerHTML = notes.map(n => `<li>${esc(T(n))}</li>`).join('');
  $('#genFig').innerHTML = drawCase(m, v);
}

// Top view with the lid off, and the USB end seen from outside.
function drawCase(m, v) {
  const o = m.outer, W = v.gwall, k = Math.min(540 / o.l, 240 / o.w), px = 44, py = 34;
  const X = x => px + x * k, Y = y => py + (o.w - y) * k;
  const rect = (x0, y0, x1, y1, c) => `<rect class="${c}" x="${X(x0).toFixed(1)}" y="${Y(y1).toFixed(1)}" width="${((x1 - x0) * k).toFixed(1)}" height="${((y1 - y0) * k).toFixed(1)}"/>`;
  const text = (x, y, s, c = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}"${c ? ` class="${c}"` : ''}>${esc(s)}</text>`;
  const boardY0 = W + v.gcl, g = [];
  g.push(text(px, py - 14, T(L('Top view, lid off', 'Вид сверху без крышки', 'Вигляд згори без кришки')), 'cap'));
  g.push(rect(0, 0, o.l, o.w, 'wall'), rect(W, W, o.l - W, o.w - W, 'in'));
  g.push(rect(W + v.gcl, boardY0, W + v.gcl + v.gl, boardY0 + v.gw, 'board'));
  g.push(text(X(W + v.gcl + v.gl / 2), Y(boardY0 + v.gw / 2) + 5, T(L('board', 'плата', 'плата')), 'mid'));
  if (m.at.divider) {
    const d = m.at.divider;
    g.push(rect(W, d.y0, o.l - W, d.y1, 'wall'));
    g.push(rect(W + v.gcl, d.y1 + v.gcl, W + v.gcl + v.gbl, d.y1 + v.gcl + v.gbw, 'bat'));
    g.push(text(X(W + v.gcl + v.gbl / 2), Y(d.y1 + v.gcl + v.gbw / 2) + 5, T(L('battery', 'аккумулятор', 'акумулятор')), 'mid'));
  }
  if (v.gwn) g.push(rect(W + v.gcl + v.gwx, boardY0 + v.gwy, W + v.gcl + v.gwx + v.gww, boardY0 + v.gwy + v.gwh, 'win'));
  if (m.at.usb) { g.push(rect(-0.6, m.at.usb.y - SLOT.hw, W + 0.6, m.at.usb.y + SLOT.hw, 'port')); g.push(text(px - 6, Y(m.at.usb.y) + 5, 'USB', 'end')); }
  if (m.at.sma) { g.push(rect(o.l - W - 0.6, m.at.sma.y - SMA.r, o.l + 0.6, m.at.sma.y + SMA.r, 'port')); g.push(text(X(o.l) + 6, Y(m.at.sma.y) + 5, 'SMA')); }
  // The USB end from outside: the viewer's right is the box's lower edge.
  const top = py + o.w * k + 58, lid = v.gfl, H = o.h + lid, ke = Math.min(k, 240 / H, 540 / o.w);
  const EX = y => px + (o.w - y) * ke, EZ = z => top + (H - z) * ke;
  const erect = (y0, z0, y1, z1, c) => `<rect class="${c}" x="${EX(y1).toFixed(1)}" y="${EZ(z1).toFixed(1)}" width="${((y1 - y0) * ke).toFixed(1)}" height="${((z1 - z0) * ke).toFixed(1)}"/>`;
  g.push(text(px, top - 14, T(L('USB end, seen from outside, lid on', 'Торец с USB снаружи, крышка надета', 'Торець з USB ззовні, кришку надіто')), 'cap'));
  g.push(erect(0, 0, o.w, o.h, 'wall'), erect(0, o.h, o.w, H, 'lid'));
  g.push(`<line class="lip" x1="${EX(o.w - W).toFixed(1)}" x2="${EX(W).toFixed(1)}" y1="${EZ(m.at.lip.z0).toFixed(1)}" y2="${EZ(m.at.lip.z0).toFixed(1)}"/>`);
  if (m.at.usb) {
    const u = m.at.usb;
    g.push(`<rect class="hole" x="${EX(u.y + SLOT.hw).toFixed(1)}" y="${EZ(u.z + SLOT.hh).toFixed(1)}" width="${(2 * SLOT.hw * ke).toFixed(1)}" height="${(2 * SLOT.hh * ke).toFixed(1)}" rx="${(SLOT.hh * ke).toFixed(1)}"/>`);
  }
  const hgt = top + H * ke + 16;
  const label = T(L(`Case drawing: ${fmt(o.l, 1)} by ${fmt(o.w, 1)} mm, ${fmt(H, 1)} mm tall with the lid`, `Чертёж корпуса: ${fmt(o.l, 1)} на ${fmt(o.w, 1)} мм, высота с крышкой ${fmt(H, 1)} мм`, `Креслення корпусу: ${fmt(o.l, 1)} на ${fmt(o.w, 1)} мм, висота з кришкою ${fmt(H, 1)} мм`));
  const vw = (px * 2 + Math.max(o.l * k, o.w * ke, 300)).toFixed(0), vh = hgt.toFixed(0);
  return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" role="img" aria-label="${esc(label)}">${g.join('')}</svg>`;
}

function download(which) {
  const v = genVals();
  if (v.bad.length) return;
  const m = caseModel(params(v));
  if (m.errors.length) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([stl(which === 'base' ? m.base : m.lid)], { type: 'model/stl' }));
  a.download = `case-${v.gp}-${which}.stl`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const onForm = e => {
  const t = e.target;
  if (t.id === 'b' && t.value !== S.b) { S.b = t.value; for (const k of DIMS) delete S.g[k]; buildForm(); }
  else if (t.id === 'bat') S.bat = t.value;
  else if (['gps', 'sma', 'sell'].includes(t.id)) S[t.id] = t.checked;
  else return;
  fillGen(); save(); render();
};
$('#form').addEventListener('input', onForm);
$('#form').addEventListener('change', onForm);
$('#use').addEventListener('click', e => {
  const b = e.target.closest('[data-u]');
  if (!b) return;
  S.out = b.dataset.u === 'out';
  $$('#use .opt').forEach(o => { o.setAttribute('aria-checked', String(o === b)); o.tabIndex = o === b ? 0 : -1; });
  save(); renderList();
});
$('#use').addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
  const opts = $$('#use .opt'), i = opts.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const n = opts[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length];
  n.focus(); n.click();
});
const onGen = e => {
  const t = e.target, id = t.id;
  if (id === 'gp') { if (t.value === S.g.gp) return; for (const k of DIMS) delete S.g[k]; S.g.gp = t.value; fillGen(); }
  else if (id === 'gb') { if (t.value === S.g.gb) return; for (const k of ['gbl', 'gbw', 'gbh']) delete S.g[k]; S.g.gb = t.value; fillGen(); }
  else if (GBOOL.includes(id)) S.g[id] = t.checked ? '1' : '0';
  else if (own(GNUM, id)) { S.g[id] = t.value; followGen(id); }
  else return;
  save(); renderGen();
};
$('#genForm').addEventListener('input', onGen);
$('#genForm').addEventListener('change', onGen);
$('#dlBase').addEventListener('click', () => download('base'));
$('#dlLid').addEventListener('click', () => download('lid'));
$('#greset').addEventListener('click', () => { for (const k of DIMS) delete S.g[k]; fillGen(); save(); renderGen(); });
$('#list').addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.own) { S.own = a.dataset.own; save(); renderOwn(); }
  const t = $('#' + a.dataset.go);
  t.scrollIntoView({ block: 'start' });
  t.focus({ preventScroll: true });
});
$('#ownPick').addEventListener('click', e => {
  const b = e.target.closest('[data-own]');
  if (!b) return;
  S.own = b.dataset.own;
  save(); renderOwn();
  $(`#ownPick [data-own="${S.own}"]`).focus();
});
$('#ownPick').addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
  const opts = $$('#ownPick .opt'), i = opts.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  opts[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].click();
});
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

readHash();
RH.applyDict(D);
buildForm();
render();

}
