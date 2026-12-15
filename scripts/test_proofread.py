"""Proofreading of the Russian and Ukrainian page text: phrases a read-through found wrong stay fixed.

Each row is (file, the wrong phrase, the phrase that replaced it). The wrong one must not come back;
the right one must be there.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

RU = [
    ('pages/lora-antenna-calculator/src/1-antenna.js', 'С элементами ${jdm} расстояние', 'С элементами диаметром ${jdm} расстояние'),
    ('pages/lora-link-budget/src/1-link.js', 'у SX127x 20, его выход PA_BOOST', 'у SX127x — 20, причём его выход PA_BOOST'),
    ('pages/lora-link-budget/src/1-link.js', 'с усиленным приёмом на 1 дБ лучше', 'с повышенным усилением приёма на 1 дБ лучше'),
    ('pages/lora-link-budget/src/1-link.js', '0 означает максимум региона, в ${reg.code} это ${reg.pow} дБм, но', '0 означает максимум региона (в ${reg.code} это ${reg.pow} дБм), но'),
    ('pages/lora-link-budget/src/1-link.js', 'Режим радиолюбителя снимает предел прошивки в ${reg.code}, ${reg.pow} дБм. Собственный максимум платы остаётся.', 'Режим радиолюбителя снимает предел прошивки в ${reg.code} (${reg.pow} дБм). Собственный максимум платы остаётся в силе.'),
    ('pages/lora-path-profile/src/6-render.js', 'Ссылка на маршрут содержит маршрут, а не одну точку.', 'Это ссылка на маршрут, а не на одну точку.'),
    ('pages/lora-path-profile/src/6-render.js', 'Точка ${e} похожа на долготу, широту: наоборот она в Украине.', 'Похоже, у точки ${e} сначала долгота, потом широта: в обратном порядке она оказывается в Украине.'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Всё работает в вашем браузере, лог никуда не отправляется.', 'Всё работает в вашем браузере: лог никуда не отправляется.'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Проба ${a.name} не прошла с −707${on1.ru}', 'Проба ${a.name} завершилась ошибкой −707${on1.ru}'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'но следующий шаг настройки (ограничение тока, DIO2 как RF-переключатель или CRC) не прошёл, и прошивка от него отказалась.', 'но один из следующих шагов настройки (ограничение тока, DIO2 как RF-переключатель или CRC) не прошёл, и прошивка отказалась от этого чипа.'),
    ('pages/meshtastic-boot-log-doctor/app.js', "'Задайте SX126X_DIO3_TCXO_VOLTAGE одним из значений", "'Задайте для SX126X_DIO3_TCXO_VOLTAGE одно из значений"),
    ('pages/meshtastic-boot-log-doctor/app.js', "'Задайте DIO3_TCXO_VOLTAGE в разделе Lora: файла настроек meshtasticd одним из значений", "'Задайте для DIO3_TCXO_VOLTAGE в разделе Lora: файла настроек meshtasticd одно из значений"),
    ('pages/meshtastic-boot-log-doctor/app.js', 'чипы, которые представляются как SX1261, проблему скрывают', 'чипы, которые всё ещё представляются как SX1261, проблему скрывают'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', "'буквы не латиницей и эмодзи занимают по 2–4 байта (кириллица — 2)'", "'нелатинские буквы и эмодзи занимают по 2–4 байта, кириллица — 2'"),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'так что друг друга они не слышат', 'так что узел и сеть друг друга не слышат'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'С этими настройками ваш узел ${where} и эту сеть не услышит.', 'С этими настройками ваш узел окажется ${where} и эту сеть не услышит.'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', '— вне полосы.</b> Сигнал выходит за пределы ${src}', '— вне полосы.</b> Сигнал целиком лежит за пределами ${src}'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'Исправьте отмеченное поле, чтобы его обновить.', 'Исправьте отмеченное поле, чтобы обновить результат.'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'С ${modemText(pa)} на обоих радио слышат друг друга.', 'С ${modemText(pa)} на обоих узлах радио слышат друг друга.'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', "'разрешает выгружать свои пакеты в MQTT'", "'разрешает другим выгружать его пакеты в MQTT'"),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', "'короткий ключ, дополнен нулями'", "'короткий ключ, дополненный нулями'"),
    ('pages/meshtastic-node-planner/src/2-boards.js', "'От кабеля USB-C — USB-C может не заряжаться;", "'Кабель USB-C — USB-C может не подать питание;"),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'прошивка через магнитный кабель, причём под свой объём батареи.', 'прошивайте через магнитный кабель, выбрав прошивку под ёмкость вашего аккумулятора.'),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'около 100 мА на передаче', 'около 100 мА при передаче'),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'около 120 мА на передаче', 'около 120 мА при передаче'),
    ('pages/meshtastic-node-planner/src/2-boards.js', "'22 или 30 дБм, по модулю'", "'22 или 30 дБм, в зависимости от модуля'"),
    ('pages/meshtastic-node-planner/src/2-boards.js', "'LiPo на контакты аккумулятора платы'", "'LiPo на площадках аккумулятора платы'"),
    ('pages/meshtastic-node-planner/src/2-boards.js', "'Припаять к контактам аккумулятора; клоны отличаются, проверьте свою плату.'", "'Припаяйте к площадкам аккумулятора платы; клоны отличаются, проверьте свою.'"),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'коаксиальный кабель, припаянный к его контакту ANT', 'коаксиальный кабель, припаянный к его площадке ANT'),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'сборка EBYTE_ESP32-S3 собирается без дисплея (HAS_SCREEN 0 в её variant.h), OLED останется тёмным.', 'в сборке EBYTE_ESP32-S3 дисплей отключён (HAS_SCREEN 0 в её variant.h), так что OLED останется тёмным.'),
    ('pages/meshtastic-node-planner/src/4-render.js', 'дважды нажмите reset, плата появится как USB-диск, скопируйте на неё', 'дважды нажмите reset, чтобы плата появилась как USB-диск, и скопируйте на неё'),
    ('pages/meshtastic-wiring/src/3-data.js', 'Одно прочтение его схемы с вики не согласно. Проверьте дальность со вторым узлом, прежде чем на неё полагаться:', 'При одном из прочтений схема модуля расходится с вики. Проверьте дальность со вторым узлом, прежде чем полагаться на модуль:'),
    ('pages/meshtastic-wiring/src/3-data.js', 'Вывод 6 — это EN (включение радиотракта), он должен быть в высоком уровне и на приём, и на передачу; вывод 7 T/R CTRL выбирает передачу или приём и внутри с DIO2 не соединён.', 'Площадка 6 — это EN (включение радиотракта), на ней должен быть высокий уровень и на приём, и на передачу; площадка 7 T/R CTRL выбирает передачу или приём и внутри с DIO2 не соединена.'),
    ('pages/meshtastic-wiring/src/4-wires.js', 'Модулю E22P нужен EN (вывод 6), постоянно поднятый в высокий уровень;', 'Модулю E22P нужен постоянный высокий уровень на EN (площадка 6);'),
    ('pages/meshtastic-wiring/src/4-wires.js', 'только при высоком ${rxName}, так что дальность будет очень маленькой.', 'только при высоком уровне на ${rxName}, так что дальность будет очень малой.'),
    ('pages/meshtastic-wiring/src/4-wires.js', 'Подключите его площадку ${txName} только к выводу', 'Подключите площадку ${txName} модуля только к выводу'),
]

UK = [
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'Її канали додадуться після каналів вузла', 'Його канали додадуться після каналів вузла'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'Вузол її чує і ретранслює', 'Вузол її чує й ретранслює'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'Вузол зберігає її і перезавантажується', 'Вузол зберігає її й перезавантажується'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', 'прошивка застосовує її і з пресетом', 'прошивка застосовує її й з пресетом'),
    ('pages/meshtastic-channel-calculator/src/3-ui.js', "'літери не латиницею та емодзі", "'нелатинські літери та емодзі"),
    ('pages/meshtastic-boot-log-doctor/app.js', 'і повернула типовий слот', 'і повернула слот за замовчуванням'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'частотний слот 0 (типовий)', 'частотний слот 0 (за замовчуванням)'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Прошивка задала частоту', 'Прошивка намагалася задати частоту'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Причину шукайте у висновках щодо радіо.', 'Причину шукайте у висновках щодо радіо вище.'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Чип надто довго тримав BUSY:', 'Чип надто довго тримав високий рівень на BUSY:'),
    ('pages/meshtastic-boot-log-doctor/app.js', 'Відомо, що так ламаються модулі EBYTE E22-400M30S; чипи, які представляються як SX1261', 'Відомо, що на цю помилку натрапляють модулі EBYTE E22-400M30S; чипи, які досі називають себе SX1261'),
    ('pages/meshtastic-wiring/src/3-data.js', 'LongFast (типовий пресет)', 'LongFast (пресет за замовчуванням)'),
    ('pages/meshtastic-wiring/src/3-data.js', 'лише до SF9 при 125 кГц, SF10 при 250 кГц і SF11 при 500 кГц', 'лише до SF9 на 125 кГц, SF10 на 250 кГц і SF11 на 500 кГц'),
    ('pages/meshtastic-wiring/src/3-data.js', 'Вивід 6 — це EN (увімкнення радіотракту), на ньому має бути високий рівень і на прийом, і на передачу; вивід 7 T/R CTRL вибирає передачу або прийом і всередині з DIO2 не з’єднаний.', 'Площадка 6 — це EN (увімкнення радіотракту), на ній має бути високий рівень і на прийом, і на передачу; площадка 7 T/R CTRL вибирає передачу або прийом і всередині з DIO2 не з’єднана.'),
    ('pages/meshtastic-wiring/src/4-wires.js', 'потрібен EN (вивід 6)', 'потрібен EN (площадка 6)'),
    ('pages/meshtastic-wiring/src/4-wires.js', 'Під’єднайте його площадку ${txName}', 'Під’єднайте площадку ${txName} модуля'),
    ('pages/meshtastic-node-planner/src/2-boards.js', 'коаксіальний кабель, припаяний до його контакту ANT', 'коаксіальний кабель, припаяний до його площадки ANT'),
    ('pages/lora-path-profile/src/6-render.js', 'з української точки зору', 'у варіанті «з погляду України»'),
    ('pages/lora-path-profile/src/6-render.js', 'навпаки вона в Україні', 'у зворотному порядку вона в Україні'),
    ('pages/lora-path-profile/src/6-render.js', 'опуклість Землі при k = ${S.k}', 'опуклість Землі за k = ${S.k}'),
    ('pages/lora-path-profile/src/6-render.js', 'м при f у ГГц і d у км', 'м, де f — у ГГц, а d — у км'),
    ('pages/meshtastic-cases/src/5-page.js', "'Пластику за суцільного друку'", "'Витрата пластику за суцільного друку'"),
    ('pages/meshtastic-cases/src/5-page.js', 'конструктора вузла, дані на ${CHECKED}', 'конструктора вузла, дані станом на ${CHECKED}'),
    ('pages/lora-link-budget/src/1-link.js', 'тож результат чинний лише для неї', 'тож результат стосується лише її'),
]

fails = 0
for lang, rows in (('ru', RU), ('uk', UK)):
    for path, wrong, right in rows:
        text = (ROOT / path).read_text(encoding='utf-8')
        if wrong in text and wrong not in right:
            fails += 1; print(f'FAIL {lang} {path}: still says {wrong!r}')
        if right not in text:
            fails += 1; print(f'FAIL {lang} {path}: missing {right!r}')
print(f'{fails} failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
