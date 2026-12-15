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
      L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с кабелем U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку 8 мм.', 'Роз’єм SMA-female на панель із кабелем U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку 8 мм.'),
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
];
