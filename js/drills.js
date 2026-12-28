// Short drills by topic. `tags` links a topic to the error tags used by the checker.
// Line formats: o|sentence in the right order|translation, g|gap ___|answers|translation, f|wrong|right|rule. Answer variants are split by /.
window.TOPICS = [
{id:'volgorde',ru:'Порядок слов',tags:['порядок слов'],rows:`o|Morgen ga ik naar de tandarts.|Завтра я иду к зубному врачу.
o|Ik kan morgen niet komen.|Я не могу прийти завтра.
o|In het weekend werk ik niet.|На выходных я не работаю.
f|Vandaag ik ben ziek.|Vandaag ben ik ziek./Ik ben vandaag ziek.|Глагол стоит на втором месте, сразу после слова времени.
f|Ik wil maken een afspraak.|Ik wil een afspraak maken./Ik wil graag een afspraak maken.|Второй глагол уходит в конец предложения.
f|Daarna wij gaan naar huis.|Daarna gaan wij naar huis./Daarna gaan we naar huis./We gaan daarna naar huis.|После daarna сначала глагол, потом подлежащее.
o|Vanavond eten wij bij mijn ouders.|Сегодня вечером мы ужинаем у моих родителей.
o|Hoe laat begint de vergadering?|Во сколько начинается собрание?
o|Volgende week moet ik naar het ziekenhuis.|На следующей неделе мне нужно в больницу.
f|Wanneer u komt naar de les?|Wanneer komt u naar de les?|После вопросительного слова сразу идёт глагол.
f|Ik meeneem een taart.|Ik neem een taart mee.|Приставка mee отделяется и уходит в конец.
f|Morgen ik moet vroeg opstaan.|Morgen moet ik vroeg opstaan./Ik moet morgen vroeg opstaan.|Если предложение начинается со времени, сразу за ним идёт глагол.`},
{id:'voegwoorden',ru:'Союзы want, omdat, maar, als',tags:['союзы'],rows:`g|Ik kom niet, ___ ik ben ziek. (want / omdat)|want|Я не приду, потому что болею.
g|Ik kom niet, ___ ik ziek ben. (want / omdat)|omdat|Я не приду, потому что болею.
g|Ik wil graag komen, ___ ik heb geen tijd. (maar / want)|maar|Я хочу прийти, но у меня нет времени.
o|Ik blijf thuis, omdat mijn zoon ziek is.|Я остаюсь дома, потому что мой сын болеет.
f|Ik schrijf u, omdat ik heb een vraag.|Ik schrijf u, omdat ik een vraag heb./Ik schrijf u, want ik heb een vraag.|После omdat глагол стоит в конце.
f|Als ik ben klaar, bel ik u.|Als ik klaar ben, bel ik u./Ik bel u, als ik klaar ben.|После als глагол стоит в конце своей части.
g|Wil je koffie ___ thee? (of / maar)|of|Хочешь кофе или чай?
g|___ het morgen regent, blijven we thuis. (als / want)|als|Если завтра будет дождь, мы останемся дома.
g|Ik denk ___ de winkel dicht is. (dat / want)|dat|Я думаю, что магазин закрыт.
o|Ik kan niet komen, want ik moet werken.|Я не могу прийти, потому что мне нужно работать.
f|Ik bel u, want ik een vraag heb.|Ik bel u, want ik heb een vraag./Ik bel u, omdat ik een vraag heb.|После want порядок слов обычный: подлежащее, потом глагол.
f|Als ik ziek ben, ik blijf thuis.|Als ik ziek ben, blijf ik thuis./Ik blijf thuis als ik ziek ben.|После части с als сразу идёт глагол.`},
{id:'werkwoord',ru:'Форма глагола',tags:['форма глагола'],rows:`g|Mijn dochter ___ ziek. (zijn)|is|Моя дочь болеет.
g|Hij ___ elke dag. (werken)|werkt|Он работает каждый день.
g|Hoe laat ___ de cursus? (beginnen)|begint|Во сколько начинается курс?
g|Wij ___ in Utrecht. (wonen)|wonen|Мы живём в Утрехте.
f|De verwarming doen het niet.|De verwarming doet het niet./De verwarming werkt niet.|De verwarming стоит в единственном числе: форма с -t.
f|Ik kunt morgen niet komen.|Ik kan morgen niet komen./Morgen kan ik niet komen.|Ik kan, u kunt.
g|Mijn ouders ___ een grote tuin. (hebben)|hebben|У моих родителей большой сад.
g|___ jij morgen mee? (gaan)|ga|Ты пойдёшь завтра с нами?
g|Mijn zus ___ vandaag niet komen. (kunnen)|kan|Моя сестра не может сегодня прийти.
g|U ___ het formulier invullen. (moeten)|moet|Вам нужно заполнить формуляр.
f|Mijn man wilt een nieuwe auto.|Mijn man wil een nieuwe auto.|У willen с hij и одним человеком нет -t: hij wil.
f|De kinderen speelt buiten.|De kinderen spelen buiten.|De kinderen стоит во множественном числе: форма на -en.`},
{id:'verleden',ru:'Прошедшее время',tags:['прошедшее время'],rows:`g|Ik heb gisteren een jas ___. (kopen)|gekocht|Вчера я купил(а) куртку.
g|Ik ___ gisteren naar de dokter gegaan. (hebben / zijn)|ben|Вчера я ходил(а) к врачу.
g|Wij hebben lang ___. (wachten)|gewacht|Мы долго ждали.
o|Ik heb gisteren de huisarts gebeld./Ik heb de huisarts gisteren gebeld.|Вчера я звонил(а) семейному врачу.
f|Ik heb naar huis gegaan.|Ik ben naar huis gegaan./Ik ging naar huis.|Gaan образует прошедшее время с zijn.
f|Ik heb mijn sleutels verliezen.|Ik heb mijn sleutels verloren./Ik ben mijn sleutels verloren.|После heb нужно причастие: verliezen, verloren.
g|Wij ___ gisteren thuis gebleven. (hebben / zijn)|zijn|Вчера мы остались дома.
g|Heeft u mijn e-mail ___? (lezen)|gelezen|Вы прочитали моё письмо?
g|Ik heb vorig jaar in een hotel ___. (werken)|gewerkt|В прошлом году я работал(а) в отеле.
o|Mijn zoon is gisteren ziek geworden.|Вчера мой сын заболел.
f|Ik heb gisteren mijn zus belde.|Ik heb gisteren mijn zus gebeld./Ik heb mijn zus gisteren gebeld./Ik belde gisteren mijn zus.|После heb нужно причастие: bellen, gebeld.
f|Het feest is gisteren heel leuk.|Het feest was gisteren heel leuk./Gisteren was het feest heel leuk.|О прошлом пишут was, а не is.`},
{id:'lidwoord',ru:'Артикли и прилагательные',tags:['артикль','прилагательное'],rows:`g|Ik vul ___ formulier in. (de / het)|het|Я заполняю формуляр.
g|Hoe laat is ___ afspraak? (de / het)|de|Во сколько приём?
g|Het is een ___ fiets. (rood)|rode|Это красный велосипед.
g|Wij hebben een ___ kind. (klein)|klein|У нас маленький ребёнок.
f|Ik heb een nieuwe huis.|Ik heb een nieuw huis./Mijn huis is nieuw.|Het huis: после een прилагательное без -e.
f|Ik zoek een goed school.|Ik zoek een goede school./Ik ben op zoek naar een goede school.|De school: прилагательное с -e.
g|Waar is ___ station? (de / het)|het|Где находится вокзал?
g|___ rekening is te hoog. (de / het)|de|Счёт слишком большой.
g|Ik zoek een ___ woning. (groot)|grote|Я ищу большое жильё.
g|Dit is een ___ boek. (mooi)|mooi|Это прекрасная книга.
f|Ik ga naar de huis van mijn zus.|Ik ga naar het huis van mijn zus.|Слово huis употребляется с het.
f|Wij hebben een aardig buurvrouw.|Wij hebben een aardige buurvrouw./We hebben een aardige buurvrouw.|De buurvrouw: прилагательное с -e.`},
{id:'voorzetsels',ru:'Предлоги',tags:['предлог'],rows:`g|Ik heb een afspraak ___ tien uur. (время)|om|У меня приём в десять часов.
g|De les is ___ dinsdag.|op|Урок во вторник.
g|Ik wacht ___ uw antwoord.|op|Я жду вашего ответа.
g|Ik woon ___ Rotterdam.|in|Я живу в Роттердаме.
g|Ik heb een vraag ___ de rekening. (о чём)|over|У меня вопрос о счёте.
f|Ik ga met de bus aan mijn werk.|Ik ga met de bus naar mijn werk./Ik neem de bus naar mijn werk.|Направление: naar.
g|Ik ben jarig ___ mei.|in|У меня день рождения в мае.
g|Ik werk ___ maandag tot vrijdag.|van|Я работаю с понедельника по пятницу.
g|Mijn dochter is ___ de tandarts.|bij|Моя дочь у зубного врача.
g|Ik ga ___ de trein naar Amsterdam.|met|Я еду в Амстердам на поезде.
f|De cursus begint in 3 mei.|De cursus begint op 3 mei.|С датой употребляется op.
f|Luister je vaak muziek?|Luister je vaak naar muziek?|Слушать что-то: luisteren naar.`},
{id:'ontkenning',ru:'Отрицание и местоимения',tags:['отрицание','местоимение'],rows:`g|Ik heb ___ tijd. (niet / geen)|geen|У меня нет времени.
g|Ik kan vandaag ___ werken. (niet / geen)|niet|Сегодня я не могу работать.
g|Mijn zoon is ziek. ___ heeft koorts. (он)|hij|Мой сын болеет. У него температура.
g|Mijn dochter zoekt ___ jas. (её)|haar|Моя дочь ищет свою куртку.
g|Mijn man is ___ telefoon kwijt. (его)|zijn|Мой муж потерял свой телефон.
f|Ik heb niet een auto.|Ik heb geen auto./Ik heb helaas geen auto.|Перед существительным без артикля или с een нужно geen.
g|Wij hebben ___ auto. (niet / geen)|geen|У нас нет машины.
g|Dit is ___ mijn jas. (niet / geen)|niet|Это не моя куртка.
g|Kunt u ___ helpen? (нам)|ons|Вы можете нам помочь?
g|Hoe heet ___ dochter? (ваша, вежливо)|uw|Как зовут вашу дочь?
f|Ik eet niet vlees.|Ik eet geen vlees.|Перед существительным без артикля нужно geen.
f|Ik heb de brief nooit niet gekregen.|Ik heb de brief nooit gekregen./Ik heb de brief niet gekregen.|Достаточно одного отрицания.`},
{id:'spelling',ru:'Орфография и множественное число',tags:['орфография','множественное число'],rows:`g|Ik heb twee ___. (kind)|kinderen|У меня двое детей.
g|Er staan drie ___ in de kamer. (stoel)|stoelen|В комнате стоят три стула.
g|Ik koop vier ___. (appel)|appels|Я покупаю четыре яблока.
g|In de straat staan veel ___. (boom)|bomen|На улице много деревьев.
f|Ik wil een afspraak maaken.|Ik wil een afspraak maken./Ik wil graag een afspraak maken.|В открытом слоге долгая гласная пишется один раз: ma-ken.
f|Ik wordt morgen dertig jaar.|Ik word morgen dertig jaar./Morgen word ik dertig.|С ik глагол без -t.
g|Mijn zus heeft twee ___. (baby)|baby's|У моей сестры двое малышей.
g|Wij blijven drie ___. (dag)|dagen|Мы останемся на три дня.
g|Ik heb twee ___ geschreven. (brief)|brieven|Я написал(а) два письма.
g|Er zijn nog vijf ___ vrij. (plaats)|plaatsen|Свободно ещё пять мест.
f|Wij koopen groente op de markt.|Wij kopen groente op de markt./We kopen groente op de markt.|В открытом слоге долгая гласная пишется один раз: ko-pen.
f|Zij vind de cursus leuk.|Zij vindt de cursus leuk./Ze vindt de cursus leuk.|С zij (она) после d добавляют -t: vindt.`},
{id:'brief',ru:'Готовые фразы для письма',tags:['выбор слова'],rows:`g|___ heer, mevrouw, (официальное письмо)|geachte|Уважаемые дамы и господа,
g|Met vriendelijke ___,|groet/groeten|С уважением,
g|Alvast ___ voor uw hulp.|bedankt/dank|Заранее спасибо за помощь.
o|Ik hoor graag van u.|Буду ждать вашего ответа.
o|Kan ik een nieuwe afspraak maken?|Можно записаться на другое время?
f|Kunt u helpen mij?|Kunt u mij helpen?/Zou u mij kunnen helpen?|Второй глагол стоит в конце.
g|Het ___ mij, maar ik kan niet komen.|spijt|Мне жаль, но я не могу прийти.
g|Heeft u nog ___? Bel mij dan.|vragen|У вас ещё есть вопросы? Тогда позвоните мне.
g|Laat je mij ___ of je komt?|weten|Дашь мне знать, придёшь ли ты?
o|Kunt u mij morgen terugbellen?|Вы можете перезвонить мне завтра?
o|Ik wil mij graag aanmelden voor de cursus./Ik wil mij graag voor de cursus aanmelden.|Я хочу записаться на курс.
f|Dank u voor uw help.|Dank u voor uw hulp./Bedankt voor uw hulp.|Help это глагол, а существительное: hulp.`}
];
