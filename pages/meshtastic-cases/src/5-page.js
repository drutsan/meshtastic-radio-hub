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
  ownE: L('Our own model', 'Наша модель', 'Наша модель'),
  ownH: L('A flat case for an ESP32-S3 node with an E22 module', 'Плоский корпус для узла на ESP32-S3 с модулем E22', 'Плаский корпус для вузла на ESP32-S3 з модулем E22'),
  ownLede: L('We designed it for a YD-ESP32-S3 N16R8 board (VCC-GND, 27.94 × 57.15 mm, two USB-C ports) and an EBYTE E22-400M30S module on 433 MHz. Two parts that print without supports, an SMA jack in the back wall, and a lid held by four M3 screws. STL and 3MF go straight into a slicer; STEP is for changing the case in CAD.',
    'Мы сделали его под плату YD-ESP32-S3 N16R8 (VCC-GND, 27,94 × 57,15 мм, два порта USB-C) и модуль EBYTE E22-400M30S на 433 МГц. Две детали печатаются без поддержек, разъём SMA стоит в задней стенке, крышка держится на четырёх винтах M3. STL и 3MF открываются в слайсере, STEP — чтобы менять корпус в CAD.',
    'Ми зробили його під плату YD-ESP32-S3 N16R8 (VCC-GND, 27,94 × 57,15 мм, два порти USB-C) і модуль EBYTE E22-400M30S на 433 МГц. Дві деталі друкуються без підтримок, роз’єм SMA стоїть у задній стінці, кришка тримається на чотирьох гвинтах M3. STL і 3MF відкриваються в слайсері, STEP — щоб змінювати корпус у CAD.'),
  ownAlt1: L('The closed case in off-white plastic, seen from the front: the wide USB window, the teardrop hole for a 5 V cable, slots in the lid and a screw lug at each corner.', 'Закрытый корпус из светлого пластика, вид спереди: широкое окно USB, каплевидное отверстие для кабеля 5 В, прорези в крышке и ушко под винт в каждом углу.', 'Закритий корпус зі світлого пластику, вигляд спереду: широке вікно USB, краплеподібний отвір для кабелю 5 В, прорізи в кришці й вушко під гвинт у кожному куті.'),
  ownAlt2: L('The case with the lid off: the green ESP32-S3 board on its rails, the E22 module beside it, the SMA jack behind the module, and a 5 V cable coming in next to the USB window.', 'Корпус без крышки: зелёная плата ESP32-S3 на направляющих, рядом модуль E22, за модулем разъём SMA, а рядом с окном USB входит кабель 5 В.', 'Корпус без кришки: зелена плата ESP32-S3 на напрямних, поруч модуль E22, за модулем роз’єм SMA, а поруч із вікном USB заходить кабель 5 В.'),
  ownAlt3: L('The lid lifted above the base, showing the board and the module inside and the teardrop cable hole in the front wall.', 'Крышка поднята над основанием: внутри видны плата и модуль, в передней стенке — каплевидное отверстие для кабеля.', 'Кришку піднято над основою: усередині видно плату й модуль, у передній стінці — краплеподібний отвір для кабелю.'),
  ownAlt4: L('Both parts as they lie on the print bed: the base on its floor and the lid on its outer face.', 'Обе детали так, как они лежат на столе принтера: основание на дне, крышка на внешней стороне.', 'Обидві деталі так, як вони лежать на столі принтера: основа на дні, кришка на зовнішньому боці.'),
  ownC2: L('Inside: the E22 module sits 4.5 mm above the floor, so the wires pass under it.', 'Внутри: модуль E22 стоит на 4,5 мм над дном, и провода проходят под ним.', 'Усередині: модуль E22 стоїть на 4,5 мм над дном, і дроти проходять під ним.'),
  ownC3: L('How it goes together.', 'Как он собирается.', 'Як він складається.'),
  ownC4: L('On the print bed: no supports.', 'На столе принтера: без поддержек.', 'На столі принтера: без підтримок.'),
  ownS1: L('Size with the lid on', 'Размер с крышкой', 'Розмір із кришкою'),
  ownS2: L('Plastic for both parts', 'Пластик на обе детали', 'Пластик на обидві деталі'),
  ownS2v: L('about 33 g of PETG', 'около 33 г PETG', 'близько 33 г PETG'),
  ownS3: L('Print settings', 'Настройки печати', 'Налаштування друку'),
  ownS3v: L('0.2 mm layers, 3 walls, 15 % infill', 'слой 0,2 мм, 3 стенки, заполнение 15 %', 'шар 0,2 мм, 3 стінки, заповнення 15 %'),
  ownS4: L('Supports', 'Поддержки', 'Підтримки'),
  ownS4v: L('none: base floor down, lid face down', 'не нужны: основание дном вниз, крышка лицом вниз', 'не потрібні: основа дном донизу, кришка лицем донизу'),
  ownFH: L('Files', 'Файлы', 'Файли'),
  ownFHint: L('New printer or new plastic? Print the three small test pieces first: they check the USB window, the SMA hole and how the board sits, in minutes and a few grams.', 'Новый принтер или новый пластик? Сначала напечатайте три маленькие пробы: они проверяют окно USB, отверстие SMA и посадку платы за минуты и несколько граммов.', 'Новий принтер чи новий пластик? Спершу надрукуйте три маленькі проби: вони перевіряють вікно USB, отвір SMA і посадку плати за хвилини й кілька грамів.'),
  ownNeedH: L('What else you need', 'Что ещё понадобится', 'Що ще знадобиться'),
  ownN1: L('The board without pin headers: the wires are soldered straight into its holes, which keeps the case flat.', 'Плата без штыревых разъёмов: провода припаиваются прямо в её отверстия, поэтому корпус плоский.', 'Плата без штирових роз’ємів: дроти припаюються просто в її отвори, тому корпус плаский.'),
  ownN2: L('An SMA female bulkhead jack with a U.FL (IPEX) pigtail, 10–15 cm long, for a 6.8 mm hole and an 8 mm nut.', 'Разъём SMA-female на панель с кабелем U.FL (IPEX) длиной 10–15 см, под отверстие 6,8 мм и гайку 8 мм.', 'Роз’єм SMA-female на панель із кабелем U.FL (IPEX) завдовжки 10–15 см, під отвір 6,8 мм і гайку 8 мм.'),
  ownN3: L('Four M3 × 10 screws for the lid. They cut their own thread in the 2.5 mm holes.', 'Четыре винта M3 × 10 для крышки. Резьбу в отверстиях 2,5 мм они нарезают сами.', 'Чотири гвинти M3 × 10 для кришки. Різьбу в отворах 2,5 мм вони нарізають самі.'),
  ownN4: L('If you like: double-sided foam tape under the board, and two countersunk screws of 3–3.5 mm to hang the case on a wall.', 'По желанию: двусторонний вспененный скотч под плату и два шурупа с потайной головкой 3–3,5 мм, чтобы повесить корпус на стену.', 'За бажанням: двобічний спінений скотч під плату і два шурупи з потайною головкою 3–3,5 мм, щоб повісити корпус на стіну.'),
  ownN5: L('For power without USB: a 5 V supply of 1 A or more on a cable up to 5.5 mm thick, to the board’s 5Vin and GND pins, and a 2.5 mm cable tie that holds the cable at the bar behind its hole.', 'Для питания без USB: блок 5 В на 1 А или больше с кабелем толщиной до 5,5 мм — на контакты 5Vin и GND платы, и стяжка 2,5 мм, которая держит кабель за перемычку позади отверстия.', 'Для живлення без USB: блок 5 В на 1 А або більше з кабелем завтовшки до 5,5 мм — на контакти 5Vin і GND плати, і стяжка 2,5 мм, яка тримає кабель за перемичку позаду отвору.'),
  ownAsmH: L('Putting it together', 'Сборка', 'Складання'),
  ownA1: L('Fit the SMA jack in the back wall and tighten its nut from inside before the board goes in.', 'Поставьте разъём SMA в заднюю стенку и затяните гайку изнутри, пока платы ещё нет внутри.', 'Поставте роз’єм SMA в задню стінку й затягніть гайку зсередини, поки плати ще немає всередині.'),
  ownA2: L('Lay the wires to the E22 first, then the module over them, then the board on its rails.', 'Сначала уложите провода к E22, поверх них модуль, затем плату на направляющие.', 'Спершу покладіть дроти до E22, поверх них модуль, потім плату на напрямні.'),
  ownA3: L('Click the pigtail’s U.FL plug onto the module last. Pins under the lid press the board and the module down; the module’s two are at its front end, clear of the plug and its cable.', 'Штекер U.FL кабеля защёлкните на модуле последним. Штырьки под крышкой прижимают плату и модуль; два штырька модуля стоят у его переднего торца, вдали от штекера и кабеля.', 'Штекер U.FL кабелю защелкніть на модулі останнім. Штирки під кришкою притискають плату й модуль; два штирки модуля стоять біля його переднього торця, далеко від штекера й кабелю.'),
  ownA4: L('Close the lid with the four screws and stop when they are snug: threads in plastic strip.', 'Закройте крышку четырьмя винтами и не перетягивайте: резьба в пластике срывается.', 'Закрийте кришку чотирма гвинтами й не перетягуйте: різьба в пластику зривається.'),
  ownWarn: L('<b class="lead">Never connect the 5 V supply and a computer at the same time.</b> With the IN-OUT jumper closed on the YD board, its 5Vin pin is joined to the USB power line, and the two supplies would feed each other.', '<b class="lead">Никогда не подключайте блок 5 В и компьютер одновременно.</b> Когда перемычка IN-OUT на плате YD замкнута, её контакт 5Vin соединён с линией питания USB, и два источника начнут питать друг друга.', '<b class="lead">Ніколи не під’єднуйте блок 5 В і комп’ютер одночасно.</b> Коли перемичку IN-OUT на платі YD замкнено, її контакт 5Vin з’єднано з лінією живлення USB, і два джерела почнуть живити одне одного.'),
  ownState: L('Version 2 of 14 December 2026. Two nodes were built in version 1; version 2 raises the E22 module 3 mm for the wires under it, moves the lid’s pins on the module away from the antenna plug, and adds the hole for a 5 V cable. Version 2 itself has not been printed yet, so print the test pieces before the whole case.', 'Версия 2 от 14 декабря 2026 года. В версии 1 собраны два узла; версия 2 поднимает модуль E22 на 3 мм ради проводов под ним, уносит штырьки крышки на модуле от антенного штекера и добавляет отверстие для кабеля 5 В. Саму версию 2 ещё не печатали, поэтому перед целым корпусом напечатайте пробы.', 'Версія 2 від 14 грудня 2026 року. У версії 1 зібрано два вузли; версія 2 піднімає модуль E22 на 3 мм заради дротів під ним, відсуває штирки кришки на модулі від антенного штекера й додає отвір для кабелю 5 В. Саму версію 2 ще не друкували, тож перед цілим корпусом надрукуйте проби.'),
  ownLic: L('Licence: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. You may print it for yourself, share it and change it if you name Perunlight; you may not sell prints or the files. The same terms are in <a href="models/s3-e22-flat-license.txt">the licence file</a>.', 'Лицензия: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. Печатать для себя, делиться и изменять можно, если указать Perunlight; продавать отпечатки или файлы нельзя. Те же условия — в <a href="models/s3-e22-flat-license.txt">файле лицензии</a> (на английском).', 'Ліцензія: <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener" target="_blank">CC BY-NC 4.0</a>, © 2026 Perunlight. Друкувати для себе, ділитися й змінювати можна, якщо зазначити Perunlight; продавати надруковані копії чи файли не можна. Ті самі умови — у <a href="models/s3-e22-flat-license.txt">файлі ліцензії</a> (англійською).'),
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

const S = { b: 'heltecv3', out: false, bat: '', gps: false, sma: false, sell: false, g: {} };
const own = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k);
const presetFor = b => (own(PRESETS, b) ? b : b === 'promicro' || b === 'ebytes3' ? 'perf' : 'own');
const r2 = n => Math.round(n * 100) / 100;

function readHash() {
  const q = new URLSearchParams(location.hash.slice(1)), b = q.get('b');
  S.b = BOARDS.some(x => x.id === b) || own(READY, b) ? b : 'heltecv3';
  S.out = q.get('use') === 'out';
  S.bat = own(BAT_FILTER, q.get('bat')) ? q.get('bat') : '';
  for (const k of ['gps', 'sma', 'sell']) S[k] = q.get(k) === '1';
  S.g = {};
  for (const k of GKEYS) if (q.has(k)) S.g[k] = q.get(k);
}
function save() {
  const q = new URLSearchParams();
  q.set('b', S.b);
  if (S.out) q.set('use', 'out');
  if (S.bat) q.set('bat', S.bat);
  for (const k of ['gps', 'sma', 'sell']) if (S[k]) q.set(k, '1');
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

// Our own case: the file table and the pictures' alt text, both in the page language.
const KB = L('KB', 'КБ', 'КБ'), MB = L('MB', 'МБ', 'МБ');
// A no-break space keeps the number with its unit when a narrow table wraps the link.
const sizeText = b => (b < 1000 * 1024 ? `${fmt(b / 1024)}\u00a0${T(KB)}` : `${fmt(b / 1048576, 1)}\u00a0${T(MB)}`);
function renderOwn() {
  const kinds = ['STL', '3MF', 'STEP'];
  const cell = (part, kind) => {
    const f = OWN.files.find(x => x.part === part && x.kind === kind);
    return f ? `<td><a href="models/${f.file}" download="${f.file}">${kind}, ${esc(sizeText(f.bytes))}</a></td>` : '<td>—</td>';
  };
  $('#ownFiles').innerHTML = `<thead><tr><th scope="col">${esc(T(L('Part', 'Деталь', 'Деталь')))}</th>${kinds.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead>`
    + `<tbody>${Object.entries(OWN.parts).map(([k, name]) => `<tr><th scope="row">${esc(T(name))}</th>${kinds.map(kind => cell(k, kind)).join('')}</tr>`).join('')}</tbody>`;
  $('#ownSize').textContent = `${fmt(75)} × ${fmt(78)} × ${fmt(15.5, 1)}\u00a0${T(L('mm', 'мм', 'мм'))}`;
  for (const k of [1, 2, 3, 4]) $('#oi' + k).alt = T(D['ownAlt' + k]);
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
  const t = $('#' + a.dataset.go);
  t.scrollIntoView({ block: 'start' });
  t.focus({ preventScroll: true });
});
addEventListener('hashchange', () => { readHash(); buildForm(); render(); });
RH.onLang(() => { RH.applyDict(D); buildForm(); render(); });

readHash();
RH.applyDict(D);
buildForm();
render();
