// Full rules by error topic, in the order of TAGS. Works without Claude.
// Lines: "# heading ru|heading en", "rule ru|rule en" (*word* is Dutch), "! wrong > right".
window.RULES = {
'порядок слов': `# Главное предложение|Main sentence
Глагол стоит на втором месте, подлежащее обычно перед ним: *Ik werk morgen.*|The verb comes second, usually after the subject: *Ik werk morgen.*
Если предложение начинается со времени или места, подлежащее идёт сразу после глагола: *Morgen werk ik.* *In het weekend ben ik thuis.*|If the sentence starts with a time or a place, the subject comes right after the verb: *Morgen werk ik.* *In het weekend ben ik thuis.*
! Morgen ik kom niet. > Morgen kom ik niet.
# Два глагола|Two verbs
После *kunnen*, *willen*, *moeten*, *mogen*, *zullen* и *gaan* второй глагол уходит в конец: *Ik wil een afspraak maken.*|After *kunnen*, *willen*, *moeten*, *mogen*, *zullen* and *gaan* the second verb goes to the end: *Ik wil een afspraak maken.*
Причастие тоже стоит в конце: *Ik heb u gisteren gebeld.*|The past participle goes to the end too: *Ik heb u gisteren gebeld.*
! Ik wil maken een afspraak. > Ik wil een afspraak maken.
# Вопрос|Question
Без вопросительного слова глагол стоит первым: *Komt u morgen?* С вопросительным словом он второй: *Hoe laat begint de les?*|Without a question word the verb comes first: *Komt u morgen?* With a question word it comes second: *Hoe laat begint de les?*
! Wanneer jij komt? > Wanneer kom jij?
# Глаголы с приставкой|Verbs that split
У *opbellen*, *meenemen*, *afspreken* приставка уходит в конец: *Ik bel u morgen op.* После *willen* или *kunnen* глагол стоит целиком: *Ik wil u morgen opbellen.*|With *opbellen*, *meenemen*, *afspreken* the first part goes to the end: *Ik bel u morgen op.* After *willen* or *kunnen* the verb stays whole: *Ik wil u morgen opbellen.*
! Ik meeneem een salade. > Ik neem een salade mee.
# Частая ловушка|Watch out
После *daarom*, *daarna* и *dan* сразу идёт глагол, а не подлежащее.|After *daarom*, *daarna* and *dan* the verb comes next, not the subject.
! Daarom ik kan niet komen. > Daarom kan ik niet komen.`,

'союзы': `# Порядок слов не меняется|The word order stays the same
После *en*, *maar*, *want* и *of* (или) идёт обычное предложение: сначала подлежащее, потом глагол. *Ik kom niet, want ik ben ziek.*|After *en*, *maar*, *want* and *of* (or) comes a normal sentence: first the subject, then the verb. *Ik kom niet, want ik ben ziek.*
! Ik kom niet, want ik ziek ben. > Ik kom niet, want ik ben ziek.
# Глагол уходит в конец|The verb goes to the end
После *omdat*, *als*, *dat*, *terwijl*, *toen* и *of* (ли) глагол стоит в конце своей части: *Ik kom niet, omdat ik ziek ben.*|After *omdat*, *als*, *dat*, *terwijl*, *toen* and *of* (whether) the verb stands at the end of its part: *Ik kom niet, omdat ik ziek ben.*
Если глаголов два, оба стоят в конце: *omdat ik moet werken*, *omdat ik morgen moet werken*.|If there are two verbs, both go to the end: *omdat ik moet werken*, *omdat ik morgen moet werken*.
! omdat ik heb geen tijd > omdat ik geen tijd heb
! Ik denk dat hij komt niet. > Ik denk dat hij niet komt.
# Предложение начинается с als|A sentence that starts with als
Вторая часть начинается с глагола: *Als ik klaar ben, bel ik u.*|The second part starts with the verb: *Als ik klaar ben, bel ik u.*
! Als ik tijd heb, ik kom. > Als ik tijd heb, kom ik.
# Want или omdat|Want or omdat
Оба значат «потому что». На экзамене *want* проще: порядок слов остаётся обычным. С *want* предложение не начинают.|Both mean "because". In the exam *want* is easier: the word order stays normal. Do not start a sentence with *want*.`,

'форма глагола': `# Настоящее время|Present tense
*ik* берёт основу: *ik werk*. *jij*, *u*, *hij*, *zij* (она) и *het* добавляют *-t*: *hij werkt*. *wij*, *jullie* и *zij* (они) берут форму на *-en*: *wij werken*.|*ik* takes the stem: *ik werk*. *jij*, *u*, *hij*, *zij* (she) and *het* add *-t*: *hij werkt*. *wij*, *jullie* and *zij* (they) take the form with *-en*: *wij werken*.
! Hij werk in een winkel. > Hij werkt in een winkel.
! Wij gaat naar de markt. > Wij gaan naar de markt.
# Jij после глагола|Jij after the verb
Если *jij* или *je* стоит после глагола, *-t* исчезает: *Jij werkt.* *Werk jij morgen?* С *u* окончание остаётся: *Werkt u morgen?*|If *jij* or *je* comes after the verb, *-t* disappears: *Jij werkt.* *Werk jij morgen?* With *u* it stays: *Werkt u morgen?*
! Komt jij ook? > Kom jij ook?
# Особые глаголы|Irregular verbs
*zijn*: *ik ben*, *jij bent*, *u bent*, *hij is*, *wij zijn*.
*hebben*: *ik heb*, *jij hebt*, *u hebt* / *u heeft*, *hij heeft*, *wij hebben*.
*kunnen*: *ik kan*, *jij kunt* / *jij kan*, *u kunt*, *hij kan*, *wij kunnen*.
У *hij* с *willen*, *kunnen*, *mogen* и *zullen* нет *-t*: *hij wil*, *hij kan*, *hij mag*, *hij zal*.|With *willen*, *kunnen*, *mogen* and *zullen* there is no *-t* after *hij*: *hij wil*, *hij kan*, *hij mag*, *hij zal*.
! Mijn zoon wilt niet eten. > Mijn zoon wil niet eten.
# Частая ловушка|Watch out
Имя или один предмет считаются как *hij*: *Mijn dochter is ziek.* *De verwarming doet het niet.*|A name or one thing works like *hij*: *Mijn dochter is ziek.* *De verwarming doet het niet.*
После *willen*, *kunnen*, *moeten* второй глагол стоит в форме на *-en*: *Hij kan niet komen.*|After *willen*, *kunnen*, *moeten* the second verb has the form with *-en*: *Hij kan niet komen.*
! Hij kan niet komt. > Hij kan niet komen.`,

'прошедшее время': `# Как рассказать, что случилось|How to say what happened
Обычно берут *hebben* или *zijn* и причастие в конце: *Ik heb gisteren een jas gekocht.*|Usually you take *hebben* or *zijn* and a past participle at the end: *Ik heb gisteren een jas gekocht.*
! Gisteren koop ik een jas. > Gisteren heb ik een jas gekocht.
# Причастие|Past participle
*ge-* + основа + *-t* или *-d*: *gewerkt*, *gebeld*. *-t* пишется, если основа без *-en* кончается на t, k, f, s, ch, p или x, иначе *-d*.|*ge-* + stem + *-t* or *-d*: *gewerkt*, *gebeld*. Write *-t* if the verb without *-en* ends in t, k, f, s, ch, p or x, otherwise *-d*.
Многие частые глаголы особые: *gekocht*, *geschreven*, *gegeten*, *gezien*, *gegaan*, *geweest*, *gehad*. Их учат наизусть.|Many common verbs are irregular: *gekocht*, *geschreven*, *gegeten*, *gezien*, *gegaan*, *geweest*, *gehad*. Learn them by heart.
Глаголы на *be-*, *ge-*, *her-*, *ont-* и *ver-* не получают второго *ge-*: *betaald*, *gebruikt*, *vergeten*, *ontvangen*.|Verbs with *be-*, *ge-*, *her-*, *ont-* and *ver-* do not get another *ge-*: *betaald*, *gebruikt*, *vergeten*, *ontvangen*.
! Ik heb de rekening gebetaald. > Ik heb de rekening betaald.
# Hebben или zijn|Hebben or zijn
*zijn* берут с *gaan*, *komen*, *blijven*, *worden*, *beginnen*, *zijn* и когда меняется место или состояние: *Hij is naar huis gegaan.* С остальными чаще *hebben*.|Take *zijn* with *gaan*, *komen*, *blijven*, *worden*, *beginnen*, *zijn* and when a place or state changes: *Hij is naar huis gegaan.* With most other verbs take *hebben*.
! Ik heb naar de dokter gegaan. > Ik ben naar de dokter gegaan.
# Was и had|Was and had
Чтобы описать, как было, пишите *was* / *waren* и *had* / *hadden*: *Het was gezellig.* *Ik had koorts.*|To describe how things were, write *was* / *waren* and *had* / *hadden*: *Het was gezellig.* *Ik had koorts.*
! Het is leuk gisteren. > Het was leuk gisteren.`,

'артикль': `# De или het|De or het
Большинство слов идут с *de*. Учите слово сразу с артиклем: *de afspraak*, *het huis*.|Most words take *de*. Learn a word together with its article: *de afspraak*, *het huis*.
Всегда *de*: множественное число (*de huizen*), большинство профессий (*de kapper*), слова на *-ing* и *-heid* (*de rekening*).|Always *de*: the plural (*de huizen*), most jobs (*de kapper*), words with *-ing* and *-heid* (*de rekening*).
Всегда *het*: слова на *-je* (*het meisje*), языки (*het Nederlands*) и глагол как предмет (*het eten*). Обычно *het* и у слов на *ge-* и *be-* из двух слогов: *het gesprek*, *het bericht*.|Always *het*: words with *-je* (*het meisje*), languages (*het Nederlands*) and a verb used as a noun (*het eten*). Usually *het* too: words of two syllables with *ge-* and *be-*, such as *het gesprek*, *het bericht*.
! de huis > het huis
# Een|Een
*een* говорят о чём-то новом или любом, *de* и *het* об известном: *Ik heb een vraag. De vraag gaat over het huiswerk.*|Use *een* for something new or any example, *de* and *het* for something known: *Ik heb een vraag. De vraag gaat over het huiswerk.*
Один предмет, который можно посчитать, не стоит без артикля.|One thing that you can count does not stand without an article.
! Ik heb afspraak bij de tandarts. > Ik heb een afspraak bij de tandarts.
# Этот и тот|This and that
С *de*: *deze* и *die*. С *het*: *dit* и *dat*. Во множественном числе всегда *deze* и *die*.|With *de*: *deze* and *die*. With *het*: *dit* and *dat*. In the plural always *deze* and *die*.
! op dit dag > op deze dag
# Без артикля|No article
Профессия после *zijn*: *Ik ben kapper.* Некоторые выражения: *naar huis*, *naar school*, *in bed*, *op vakantie*, *met de auto* (здесь артикль есть).|A job after *zijn*: *Ik ben kapper.* Some phrases: *naar huis*, *naar school*, *in bed*, *op vakantie*, but *met de auto*.
! Hij moet in het bed blijven. > Hij moet in bed blijven.`,

'прилагательное': `# С окончанием -e|With -e
Перед существительным прилагательное обычно получает *-e*: *de nieuwe jas*, *het grote huis*, *mooie schoenen*.|Before a noun the adjective usually gets *-e*: *de nieuwe jas*, *het grote huis*, *mooie schoenen*.
! een mooi jas > een mooie jas
# Без окончания|Without -e
Слово с *het* в единственном числе после *een*, *geen* или без артикля: *een groot huis*, *geen goed idee*, *lekker eten*.|A *het* word in the singular after *een*, *geen* or without an article: *een groot huis*, *geen goed idee*, *lekker eten*.
! een nieuwe huis > een nieuw huis
После *zijn*, *worden* и *blijven*: *De jas is nieuw.* *Mijn kinderen zijn ziek.*|After *zijn*, *worden* and *blijven*: *De jas is nieuw.* *Mijn kinderen zijn ziek.*
! De cursus is leuke. > De cursus is leuk.
# Правописание|Spelling
Двойная гласная теряет букву, согласная после короткой гласной удваивается: *groot* / *grote*, *wit* / *witte*, *dik* / *dikke*. *f* и *s* часто меняются: *lief* / *lieve*, *vies* / *vieze*.|A double vowel loses a letter, a consonant after a short vowel is doubled: *groot* / *grote*, *wit* / *witte*, *dik* / *dikke*. *f* and *s* often change: *lief* / *lieve*, *vies* / *vieze*.
! een grootte tuin > een grote tuin
# Сравнение|Comparing
Добавьте *-er* и *dan*: *Deze jas is goedkoper dan die jas.* Особые: *goed* / *beter*, *veel* / *meer*, *weinig* / *minder*.|Add *-er* and *dan*: *Deze jas is goedkoper dan die jas.* Irregular: *goed* / *beter*, *veel* / *meer*, *weinig* / *minder*.
! De trein is meer snel dan de bus. > De trein is sneller dan de bus.`,

'предлог': `# Время|Time
*om* с часами: *om 10 uur*. *op* с днями и датами: *op maandag*, *op 5 mei*. *in* с месяцем, временем года и *het weekend*: *in mei*, *in het weekend*.|*om* with clock times: *om 10 uur*. *op* with days and dates: *op maandag*, *op 5 mei*. *in* with months, seasons and *het weekend*: *in mei*, *in het weekend*.
*van 9 tot 5 uur*, *vanaf maandag* (начиная с), *sinds maandag* (с прошлого и до сих пор), *over twee dagen* (через два дня).|*van 9 tot 5 uur*, *vanaf maandag* (starting on), *sinds maandag* (since), *over twee dagen* (in two days' time).
! op 10 uur > om 10 uur
! in maandag > op maandag
# Место|Place
*in* город и страна: *in Utrecht*. *op* *school*, *op het werk*, *op straat*. *bij* человек или организация: *bij de dokter*, *bij mijn zus*.|*in* a town or country: *in Utrecht*. *op* *school*, *op het werk*, *op straat*. *bij* a person or an organisation: *bij de dokter*, *bij mijn zus*.
Куда: *naar*. *Ik ga naar de dokter.* Где: *bij* или *in*. *Ik ben bij de dokter.*|Where to: *naar*. *Ik ga naar de dokter.* Where: *bij* or *in*. *Ik ben bij de dokter.*
! Ik ga met de trein in Utrecht. > Ik ga met de trein naar Utrecht.
# Предлог после глагола|Verbs with a fixed preposition
*wachten op*, *vragen om* (просить), *denken aan*, *praten over*, *luisteren naar*, *schrijven aan*, *zin hebben in*.|*wachten op*, *vragen om* (ask for), *denken aan*, *praten over*, *luisteren naar*, *schrijven aan*, *zin hebben in*.
! Ik wacht uw antwoord. > Ik wacht op uw antwoord.
# Транспорт|Transport
*met de bus*, *met de trein*, *met de fiets*, но *te voet*.|*met de bus*, *met de trein*, *met de fiets*, but *te voet*.
! Ik kom op de bus. > Ik kom met de bus.
# Без предлога|No preposition
*bellen* и *helpen*: *Ik bel u morgen.* *Kunt u mij helpen?*|*bellen* and *helpen*: *Ik bel u morgen.* *Kunt u mij helpen?*
! Kunt u aan mij helpen? > Kunt u mij helpen?`,

'отрицание': `# Geen|Geen
*geen* стоит перед существительным, которое было бы с *een* или без артикля: *Ik heb een auto.* *Ik heb geen auto.* *Ik eet geen vlees.*|*geen* stands before a noun that would have *een* or no article: *Ik heb een auto.* *Ik heb geen auto.* *Ik eet geen vlees.*
! Ik heb niet tijd. > Ik heb geen tijd.
! Ik heb niet een auto. > Ik heb geen auto.
# Niet|Niet
*niet* отрицает всё остальное: глагол, прилагательное, слово с *de*, *het* или *mijn*: *Ik kom niet.* *De les is niet duur.* *Ik vind mijn sleutel niet.*|*niet* is for everything else: a verb, an adjective, a word with *de*, *het* or *mijn*: *Ik kom niet.* *De les is niet duur.* *Ik vind mijn sleutel niet.*
! De les is geen duur. > De les is niet duur.
# Место niet|The place of niet
*niet* стоит после времени, но перед предлогом, прилагательным и вторым глаголом: *Ik ga morgen niet naar school.* *Ik kan niet komen.*|*niet* comes after the time, but before a preposition, an adjective and the second verb: *Ik ga morgen niet naar school.* *Ik kan niet komen.*
! Ik niet kan komen. > Ik kan niet komen.
! Ik ga naar school niet. > Ik ga niet naar school.
# Другие слова|Other words
*nog niet* (ещё не), *niet meer* и *geen … meer* (больше не), *nooit* (никогда), *niets* (ничего), *niemand* (никто).|*nog niet* (not yet), *niet meer* and *geen … meer* (no longer), *nooit* (never), *niets* (nothing), *niemand* (nobody).
Второе отрицание не нужно: *Ik heb niets gekocht.*|One negative word is enough: *Ik heb niets gekocht.*
! Ik heb niet niets gekocht. > Ik heb niets gekocht.`,

'местоимение': `# Кто делает, кому и чей|Subject, object, owner
*ik* / *mij* (*me*) / *mijn*. *jij* / *jou* (*je*) / *jouw* (*je*). *u* / *u* / *uw*. *hij* / *hem* / *zijn*. *zij* / *haar* / *haar*. *wij* / *ons* / *ons* или *onze*. *jullie* / *jullie* / *jullie*. *zij* / *hen*, *hun*, *ze* / *hun*.|*ik* / *mij* (*me*) / *mijn*. *jij* / *jou* (*je*) / *jouw* (*je*). *u* / *u* / *uw*. *hij* / *hem* / *zijn*. *zij* / *haar* / *haar*. *wij* / *ons* / *ons* or *onze*. *jullie* / *jullie* / *jullie*. *zij* / *hen*, *hun*, *ze* / *hun*.
! Kunt u ik helpen? > Kunt u mij helpen?
! Dat is mij fiets. > Dat is mijn fiets.
# U и uw|U and uw
*u* это «вы» и «вам», *uw* это «ваш». *Hebt u tijd?* *Bedankt voor uw e-mail.*|*u* is "you", *uw* is "your". *Hebt u tijd?* *Bedankt voor uw e-mail.*
Не смешивайте *u* и *je* в одном письме.|Do not mix *u* and *je* in one letter.
! Bedankt voor u e-mail. > Bedankt voor uw e-mail.
# Ons или onze|Ons or onze
*ons* со словом на *het* в единственном числе: *ons huis*. Во всех других случаях *onze*: *onze dochter*, *onze huizen*.|*ons* with a *het* word in the singular: *ons huis*. In all other cases *onze*: *onze dochter*, *onze huizen*.
! ons buurvrouw > onze buurvrouw
# О предметах|Things
О слове с *de* говорят *hij* и *hem*, о слове с *het* *het*: *Mijn fiets is weg. Hij is blauw.* *Ik heb een boek. Het is mooi.*|For a *de* word use *hij* and *hem*, for a *het* word *het*: *Mijn fiets is weg. Hij is blauw.* *Ik heb een boek. Het is mooi.*
Который: *die* со словом на *de* и во множественном числе, *dat* со словом на *het*: *de man die*, *het huis dat*.|Who, which: *die* with a *de* word and in the plural, *dat* with a *het* word: *de man die*, *het huis dat*.
! het boek die ik lees > het boek dat ik lees
# Глаголы с me и zich|Verbs with me and zich
*ik voel me*, *jij voelt je*, *hij voelt zich*, *wij voelen ons*.
! Ik voel niet goed. > Ik voel me niet goed.`,

'множественное число': `# Окончание -en|Ending -en
Большинство слов получает *-en*: *boek* / *boeken*, *fiets* / *fietsen*, *afspraak* / *afspraken*.|Most words get *-en*: *boek* / *boeken*, *fiets* / *fietsen*, *afspraak* / *afspraken*.
Написание меняется, чтобы гласный звук остался тем же: *jaar* / *jaren*, *bus* / *bussen*. Часто *s* переходит в *z*, а *f* в *v*: *huis* / *huizen*, *brief* / *brieven*.|The spelling changes so that the vowel stays the same: *jaar* / *jaren*, *bus* / *bussen*. Often *s* becomes *z* and *f* becomes *v*: *huis* / *huizen*, *brief* / *brieven*.
! twee boeks > twee boeken
! veel afspraaken > veel afspraken
# Окончание -s|Ending -s
Слова на *-el*, *-er*, *-en*, *-em* и *-je* без ударения в конце: *sleutels*, *kamers*, *jongens*, *meisjes*.|Words with an unstressed *-el*, *-er*, *-en*, *-em* or *-je*: *sleutels*, *kamers*, *jongens*, *meisjes*.
После a, i, o, u и y пишут *'s*: *foto's*, *auto's*, *baby's*. После *-é* и *-e* просто *-s*: *cafés*, *dames*.|After a, i, o, u and y write *'s*: *foto's*, *auto's*, *baby's*. After *-é* and *-e* only *-s*: *cafés*, *dames*.
! twee autos > twee auto's
! drie sleutelen > drie sleutels
# Особые слова|Irregular words
*kind* / *kinderen*, *ei* / *eieren*, *stad* / *steden*, *lid* / *leden*, *dag* / *dagen*.
! mijn kinden > mijn kinderen
# После чисел|After numbers
*jaar*, *uur*, *kwartier*, *euro* и *keer* остаются в единственном числе: *drie jaar*, *twee uur*, *tien euro*. Но *twee dagen*, *drie weken*, *vier maanden*, *vijf minuten*.|*jaar*, *uur*, *kwartier*, *euro* and *keer* stay singular: *drie jaar*, *twee uur*, *tien euro*. But *twee dagen*, *drie weken*, *vier maanden*, *vijf minuten*.
! Ik woon hier drie jaren. > Ik woon hier drie jaar.`,

'орфография': `# Большая буква|Capitals
С большой буквы пишут начало предложения, имена, города, страны и языки: *Ik spreek Nederlands.* *Zij woont in Utrecht.*|Use a capital at the start of a sentence, for names, towns, countries and languages: *Ik spreek Nederlands.* *Zij woont in Utrecht.*
Дни и месяцы пишут с маленькой: *op maandag 5 mei*.|Days and months have a small letter: *op maandag 5 mei*.
! Ik leer nederlands. > Ik leer Nederlands.
! Ik kom op Maandag. > Ik kom op maandag.
# Длинный и короткий звук|Long and short vowels
Длинный звук: две буквы в закрытом слоге, одна в открытом. *ik maak* / *wij maken*, *ik loop* / *wij lopen*.|A long vowel has two letters in a closed syllable, one in an open syllable. *ik maak* / *wij maken*, *ik loop* / *wij lopen*.
После короткого звука согласная удваивается: *bed* / *bedden*, *ik stop* / *wij stoppen*.|After a short vowel the consonant is doubled: *bed* / *bedden*, *ik stop* / *wij stoppen*.
! Wij loopen naar school. > Wij lopen naar school.
! Ik mak een taart. > Ik maak een taart.
# F и v, s и z|F and v, s and z
В конце слова *v* становится *f*, а *z* становится *s*: *schrijven* / *ik schrijf*, *lezen* / *ik lees*.|At the end of a word *v* becomes *f* and *z* becomes *s*: *schrijven* / *ik schrijf*, *lezen* / *ik lees*.
! Ik schrijv u een brief. > Ik schrijf u een brief.
# D, t и dt|D, t and dt
В конце слышно «т», но пишут *d*, если она есть в длинной форме: *hond* / *honden*, *ik word* / *wij worden*.|You hear t at the end, but you write *d* if the longer form has it: *hond* / *honden*, *ik word* / *wij worden*.
*-t* добавляют и после *d*: *hij wordt*, *hij vindt*. После *t* вторую не пишут: *hij wacht*.|Add *-t* after *d* too: *hij wordt*, *hij vindt*. After *t* there is no second one: *hij wacht*.
! Hij word morgen tien jaar. > Hij wordt morgen tien jaar.
# Слитно и знаки|One word, and punctuation
Сложные слова пишут вместе: *huisarts*, *kookcursus*, *verjaardagsfeest*.|Compound words are written together: *huisarts*, *kookcursus*, *verjaardagsfeest*.
Вопрос кончается знаком «?». После приветствия стоит запятая и новая строка с большой буквы.|A question ends with a question mark. After the salutation comes a comma and a new line with a capital.
! Kunt u mij bellen. > Kunt u mij bellen?`,

'выбор слова': `# Похожие глаголы|Verbs that look alike
*kennen* кого-то или что-то, *weten* факт: *Ik ken haar.* *Ik weet het niet.*|*kennen* a person or thing, *weten* a fact: *Ik ken haar.* *Ik weet het niet.*
*maken* создавать, *doen* заниматься: *een afspraak maken*, *huiswerk maken*, *boodschappen doen*, *de was doen*.|*maken* is to make, *doen* is to do: *een afspraak maken*, *huiswerk maken*, *boodschappen doen*, *de was doen*.
*leren* учить или учиться, *studeren* учиться в вузе: *Ik leer Nederlands.*|*leren* is to learn, *studeren* is to study at a university: *Ik leer Nederlands.*
! Ik weet hem niet. > Ik ken hem niet.
! Ik wil een afspraak doen. > Ik wil een afspraak maken.
# Направление|Direction
*brengen* отнести туда, *halen* сходить и забрать, *meenemen* взять с собой.|*brengen* is to take something there, *halen* is to go and get it, *meenemen* is to take it along.
*lenen van* брать взаймы у кого-то, *lenen aan* давать кому-то.|*lenen van* is to borrow from somebody, *lenen aan* is to lend to somebody.
! Ik breng mijn zoon van school. > Ik haal mijn zoon van school.
# Нравится и хочется|Liking and wanting
*Ik vind het leuk.* *Ik houd van koken.* *Ik wil graag komen.* *Ik heb zin in koffie.*
! Ik houd koken. > Ik houd van koken.
# Быть и иметь|To be and to have
Возраст с *zijn*: *Ik ben 30 jaar.* Боль, температура и голод с *hebben*: *Ik heb koorts.* *Ik heb honger.*|Age with *zijn*: *Ik ben 30 jaar.* Pain, fever and hunger with *hebben*: *Ik heb koorts.* *Ik heb honger.*
! Ik heb 30 jaar. > Ik ben 30 jaar.
! Ik ben hoofdpijn. > Ik heb hoofdpijn.
# Если не знаете слова|If you do not know a word
Скажите проще известными словами. Короткое верное предложение лучше сложного с ошибкой.|Say it in a simpler way with words you know. A short correct sentence is better than a hard one with a mistake.`
};

// Sentences to mix with the learner's own mistakes, four per topic. The right version also serves as a sentence without a mistake.
// Format: wrong|right, variants split by /|meaning ru|meaning en|rule ru|rule en.
window.MIXED = {
'порядок слов': `Vanavond ik ga naar mijn zus.|Vanavond ga ik naar mijn zus./Ik ga vanavond naar mijn zus.|Сегодня вечером я иду к сестре.|Tonight I am going to my sister.|После времени в начале сразу идёт глагол.|After a time at the start the verb comes next.
Ik moet halen mijn kinderen.|Ik moet mijn kinderen halen.|Мне нужно забрать детей.|I have to pick up my children.|Второй глагол стоит в конце.|The second verb goes to the end.
Waar jij woont nu?|Waar woon jij nu?/Waar woon je nu?|Где ты сейчас живёшь?|Where do you live now?|После вопросительного слова идёт глагол.|After a question word comes the verb.
Daarna wij eten samen.|Daarna eten wij samen./Daarna eten we samen.|Потом мы едим вместе.|After that we eat together.|После daarna сразу идёт глагол.|After daarna the verb comes next.`,
'союзы': `Ik blijf thuis, omdat ik ben moe.|Ik blijf thuis, omdat ik moe ben./Ik blijf thuis, want ik ben moe.|Я остаюсь дома, потому что устал(а).|I am staying at home because I am tired.|После omdat глагол стоит в конце.|After omdat the verb goes to the end.
Ik bel u, omdat mijn dochter heeft koorts.|Ik bel u, omdat mijn dochter koorts heeft./Ik bel u, want mijn dochter heeft koorts.|Я звоню вам, потому что у моей дочери температура.|I am calling you because my daughter has a fever.|После omdat глагол стоит в конце.|After omdat the verb goes to the end.
Als het regent, ik neem de bus.|Als het regent, neem ik de bus./Ik neem de bus als het regent.|Если идёт дождь, я еду на автобусе.|If it rains, I take the bus.|После части с als сразу идёт глагол.|After the part with als the verb comes next.
Ik denk dat hij is thuis.|Ik denk dat hij thuis is.|Я думаю, что он дома.|I think that he is at home.|После dat глагол стоит в конце.|After dat the verb goes to the end.`,
'форма глагола': `Mijn broer werk in een restaurant.|Mijn broer werkt in een restaurant.|Мой брат работает в ресторане.|My brother works in a restaurant.|С hij и с одним человеком глагол получает -t.|With hij or one person the verb gets -t.
Wij heeft een nieuwe buurman.|Wij hebben een nieuwe buurman./We hebben een nieuwe buurman.|У нас новый сосед.|We have a new neighbour.|С wij пишут hebben.|With wij write hebben.
Hebt jij morgen tijd?|Heb jij morgen tijd?/Heb je morgen tijd?|У тебя завтра есть время?|Do you have time tomorrow?|Если jij стоит после глагола, -t исчезает.|If jij comes after the verb, -t disappears.
De winkels is op zondag dicht.|De winkels zijn op zondag dicht.|Магазины в воскресенье закрыты.|The shops are closed on Sunday.|Предметов много, поэтому zijn.|There is more than one shop, so zijn.`,
'прошедшее время': `Ik heb gisteren te laat gekomen.|Ik ben gisteren te laat gekomen.|Вчера я опоздал(а).|I was late yesterday.|Глагол komen образует прошедшее время с zijn.|The verb komen takes zijn in the past.
Zij heeft een nieuwe fiets gekoopt.|Zij heeft een nieuwe fiets gekocht./Ze heeft een nieuwe fiets gekocht.|Она купила новый велосипед.|She has bought a new bike.|Причастие от kopen особое: gekocht.|The past participle of kopen is irregular: gekocht.
Ik heb mijn tas vergeet.|Ik heb mijn tas vergeten./Ik ben mijn tas vergeten.|Я забыл(а) свою сумку.|I have forgotten my bag.|Причастие от vergeten: vergeten, без ge-.|The past participle of vergeten is vergeten, without ge-.
We hebben lekker ge-eten.|We hebben lekker gegeten./Wij hebben lekker gegeten.|Мы вкусно поели.|We had a nice meal.|Причастие от eten особое: gegeten.|The past participle of eten is irregular: gegeten.`,
'артикль': `De water is koud.|Het water is koud.|Вода холодная.|The water is cold.|Слово water употребляется с het.|The word water takes het.
Ik heb vraag over de cursus.|Ik heb een vraag over de cursus.|У меня есть вопрос о курсе.|I have a question about the course.|Один предмет, который можно посчитать, требует een.|One thing that you can count needs een.
Deze boek is van mijn dochter.|Dit boek is van mijn dochter.|Эта книга принадлежит моей дочери.|This book belongs to my daughter.|Boek употребляется с het, поэтому dit.|Boek takes het, so use dit.
Het dokter belt morgen.|De dokter belt morgen.|Врач позвонит завтра.|The doctor will call tomorrow.|Профессии употребляются с de.|Jobs take de.`,
'прилагательное': `Wij zoeken een grote huis.|Wij zoeken een groot huis./We zoeken een groot huis.|Мы ищем большой дом.|We are looking for a big house.|После een со словом на het окончания -e нет.|After een, the adjective before a het word has no -e.
Mijn nieuw collega heet Tom.|Mijn nieuwe collega heet Tom.|Моего нового коллегу зовут Том.|My new colleague is called Tom.|После mijn прилагательное получает -e.|After mijn the adjective gets -e.
De soep is warme.|De soep is warm.|Суп горячий.|The soup is hot.|После is окончания -e нет.|After is there is no -e.
Mijn zus is meer oud dan ik.|Mijn zus is ouder dan ik.|Моя сестра старше меня.|My sister is older than me.|Для сравнения добавьте -er: ouder.|To compare, add -er: ouder.`,
'предлог': `De les begint op negen uur.|De les begint om negen uur.|Урок начинается в девять часов.|The lesson starts at nine o'clock.|С часами употребляется om.|Clock times take om.
Mijn verjaardag is in 5 mei.|Mijn verjaardag is op 5 mei.|Мой день рождения 5 мая.|My birthday is on 5 May.|С датой употребляется op.|Dates take op.
Wij wachten voor uw antwoord.|Wij wachten op uw antwoord./We wachten op uw antwoord.|Мы ждём вашего ответа.|We are waiting for your answer.|Ждать чего-то: wachten op.|To wait for something: wachten op.
Ik ga met de fiets in mijn werk.|Ik ga met de fiets naar mijn werk.|Я езжу на работу на велосипеде.|I go to work by bike.|Направление показывает naar.|A direction takes naar.`,
'отрицание': `Ik heb niet geld bij me.|Ik heb geen geld bij me.|У меня нет с собой денег.|I have no money with me.|Перед словом без артикля стоит geen.|Before a noun without an article use geen.
Hij niet werkt op vrijdag.|Hij werkt niet op vrijdag./Hij werkt op vrijdag niet.|Он не работает в пятницу.|He does not work on Friday.|Niet стоит после глагола.|Niet comes after the verb.
Ik ben geen moe.|Ik ben niet moe.|Я не устал(а).|I am not tired.|С прилагательным употребляется niet.|An adjective takes niet.
Zij heeft nooit geen tijd.|Zij heeft nooit tijd./Ze heeft nooit tijd.|У неё никогда нет времени.|She never has time.|Достаточно одного отрицания.|One negative word is enough.`,
'местоимение': `Kunt u ik morgen bellen?|Kunt u mij morgen bellen?/Kunt u me morgen bellen?|Вы можете позвонить мне завтра?|Can you call me tomorrow?|После глагола «мне» и «меня» это mij или me.|For the object use mij or me.
Ik heb u brief gelezen.|Ik heb uw brief gelezen.|Я прочитал(а) ваше письмо.|I have read your letter.|«Ваш» это uw.|"Your" is uw.
Wij gaan met ons kinderen naar zee.|Wij gaan met onze kinderen naar zee./We gaan met onze kinderen naar zee.|Мы едем с детьми на море.|We are going to the sea with our children.|Во множественном числе пишут onze.|In the plural write onze.
Mijn moeder is ziek. Ik help hem.|Mijn moeder is ziek. Ik help haar.|Моя мама болеет. Я ей помогаю.|My mother is ill. I am helping her.|О женщине говорят haar.|For a woman use haar.`,
'множественное число': `Ik heb twee dochteren.|Ik heb twee dochters.|У меня две дочери.|I have two daughters.|Слова на -er получают -s.|Words with -er get -s.
Kunt u de foto sturen? Ik heb drie foto nodig.|Kunt u de foto sturen? Ik heb drie foto's nodig.|Вы можете прислать фото? Мне нужны три фотографии.|Can you send the photo? I need three photos.|После a, i, o, u и y пишут 's.|After a, i, o, u and y write 's.
Alle kinders krijgen een boek.|Alle kinderen krijgen een boek.|Все дети получают книгу.|All children get a book.|Множественное число от kind: kinderen.|The plural of kind is kinderen.
De cursus duurt vier week.|De cursus duurt vier weken.|Курс длится четыре недели.|The course lasts four weeks.|После числа пишут weken.|After a number write weken.`,
'орфография': `Mijn dochter leert engels op school.|Mijn dochter leert Engels op school.|Моя дочь учит английский в школе.|My daughter learns English at school.|Языки пишут с большой буквы.|Languages have a capital.
Wij kopen twee broden en wat kaas voor de kinderen en we eeten samen.|Wij kopen twee broden en wat kaas voor de kinderen en we eten samen.|Мы покупаем два хлеба и сыр для детей и едим вместе.|We buy two loaves and some cheese for the children and we eat together.|В открытом слоге пишут одну букву: eten.|An open syllable has one letter: eten.
Ik lez elke avond een boek.|Ik lees elke avond een boek.|Я каждый вечер читаю книгу.|I read a book every evening.|В конце слова z становится s, а звук долгий: lees.|At the end z becomes s, and the vowel is long: lees.
Mijn vader word morgen zestig jaar.|Mijn vader wordt morgen zestig jaar.|Моему отцу завтра исполнится шестьдесят лет.|My father turns sixty tomorrow.|С hij после d добавляют -t: wordt.|With hij add -t after d: wordt.`,
'выбор слова': `Ik weet deze stad goed.|Ik ken deze stad goed.|Я хорошо знаю этот город.|I know this town well.|Знать место или человека: kennen.|To know a place or a person: kennen.
Mijn zoon heeft acht jaar.|Mijn zoon is acht jaar./Mijn zoon is acht.|Моему сыну восемь лет.|My son is eight years old.|Возраст говорят с zijn.|Age takes zijn.
Ik ben erge keelpijn.|Ik heb erge keelpijn.|У меня сильно болит горло.|I have a very sore throat.|О боли говорят с hebben.|Pain takes hebben.
Ik maak morgen boodschappen.|Ik doe morgen boodschappen.|Завтра я иду за продуктами.|I am going shopping for food tomorrow.|Говорят boodschappen doen.|The phrase is boodschappen doen.`
};
