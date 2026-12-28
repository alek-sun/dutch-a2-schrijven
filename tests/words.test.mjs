// The learner's own word list: collecting words, repetition, removal.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('words', init), { ev, chk, txt, at, pic, sw, cyr } = p;
// Clicks a word of the open page by its text.
const look = word => ev(`const w=[...document.querySelectorAll('main .w')].find(w=>w.textContent==='${word}');if(!w)throw Error('no word ${word}');w.click();await z(80);const s=document.querySelector('.tip').innerText;return s`);
const shut = () => ev(`document.body.click();await z(60)`);
const saved = () => ev(`return myWords().map(a=>({...a.word,id:a.id}))`);
const answer = v => ev(`type(document.querySelector('#drill'),${JSON.stringify(v)});click(isEn()?'Check':'Проверить');await z(80)`);
const next = () => ev(`click(isEn()?'Next':'Дальше');await z(80)`);
const synced = () => ev(`for(let i=0;i<60&&(syncing||gone.length||attempts.some(a=>a.p));i++)await z(30);return Object.values(await (await fetch('api/attempts')).json())`);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]);
  await at('words'); let t = await txt();
  chk('empty list explains itself', t.includes('Нажимайте на слова в заданиях') && !t.includes('Повторить слова'), t);
  await at('task-m1'); let tip = await look('ziek'); let list = await saved();
  chk('a looked-up word is kept', list.length === 1 && list[0].nl === 'ziek' && list[0].q === 'Uw zoon Milan is ___.' && list[0].a === 'ziek' && list[0].tr.ru && list[0].tr.en, list);
  chk('the pop-up says so', tip.includes('В словаре') && tip.includes('Убрать'), tip);
  await ev(`const b=[...document.querySelectorAll('.tip button')].find(b=>b.textContent==='Убрать');b.click();await z(60)`);
  chk('removed from the pop-up, it stays open', !(await saved()).length && await ev(`return !document.querySelector('.tip').hidden&&document.querySelector('.tip').innerText.includes('Добавить в словарь')`));
  await ev(`[...document.querySelectorAll('.tip button')].find(b=>b.textContent==='Добавить в словарь').click();await z(60)`);
  chk('added again', (await saved()).length === 1);
  let rows = await synced(); chk('the server has it once', rows.filter(r => r.word).length === 1, rows);
  // walking with the arrow keys only shows words
  await ev(`const w=[...document.querySelectorAll('.sit .w')][0];w.focus();for(let i=0;i<6;i++){document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await z(20)}`);
  chk('arrow keys add nothing', (await saved()).length === 1); await shut();
  await look('naar school').catch(() => 0); await ev(`const w=[...document.querySelectorAll('.sit .w.p')][0];w.click();await z(60)`); await shut();
  list = await saved(); const phrase = list.find(w => w.nl.includes('…') || w.nl.includes(' ') && !/^(de|het) /.test(w.nl));
  chk('a phrase is kept as a phrase', !!phrase && phrase.q.split('___').length - 1 === phrase.a.split(' … ').length && !!phrase.tr.en, list);
  // every word of every task gives a question whose filled gap restores the sentence
  const wrong = await ev(`const bad=[],server=log,before=attempts;log=null;for(const t of TASKS)for(const text of [t.sit,...t.points,t.model,...(t.fields||[]).map(f=>f.l),...t.starts]){const box=live(text,t.words);document.body.append(box);for(const w of box.querySelectorAll('.w')){attempts=attempts.filter(a=>!a.word);w.click();const x=myWords()[0]?.word;if(!x||!x.a||!x.tr.ru||!x.tr.en||x.q&&!text.includes(x.a.split(' … ').reduce((s,a)=>s.replace('___',a),x.q)))bad.push([t.id,w.textContent,x]);document.body.click()}box.remove()}attempts=before;log=server;keep();return bad.slice(0,5)`);
  chk('questions restore their sentences', !wrong.length, wrong);
  // the repetition
  const W = (nl, q, a, ru, en, o = {}) => ({ nl, q, a, tr: { ru, en }, info: '', ok: 0, due: 0, ...o }), id = nl => ev(`return wordId('${nl}')`);
  const rowsOf = async list => Promise.all(list.map(async (w, i) => ({ id: await id(w.nl), at: Date.now() - i * 1000, word: w })));
  await p.wipe(await rowsOf([W('kwijt zijn', 'U ___ uw sleutels ___.', 'bent … kwijt', 'потерять', 'to have lost'), W('de sleutel', '', 'sleutel', 'ключ', 'key')]));
  await at('tasks'); await ev(`route()`); t = await txt(); chk('home offers the words', t.includes('Сегодня повторить: 2') && t.includes('Слова: 2') && !t.includes('Ошибки: '), t.slice(0, 400));
  await pic('home', 760, 700);
  await ev(`Math.random=()=>.999;click('Слова: 2');await z(350)`); t = await txt();
  chk('two gaps, both words in order', t.includes('Вставьте слова по порядку') && t.includes('U ___ uw sleutels ___.') && t.includes('Значение потерять') && await ev(`return document.querySelector('#drill').placeholder==='b…'`), t);
  await pic('drill', 760);
  await answer('bent kwijt'); t = await txt(); chk('right', t.includes('Верно') && t.includes('U bent uw sleutels kwijt.') && t.includes('kwijt zijn: потерять'), t);
  await sw('EN'); t = await txt(); chk('English', t.includes('kwijt zijn: to have lost') && !(await cyr()).length, [t, await cyr()]); await sw('RU');
  await next(); t = await txt(); chk('a word without a sentence', t.includes('Напишите по-нидерландски') && t.includes('ключ') && !t.includes('___'), t);
  await answer('de sleutels'); t = await txt(); chk('wrong', t.includes('Неверно') && t.includes('de sleutel'), t);
  await next(); t = await txt(); chk('the wrong one comes back', t.includes('ключ'), t); await answer('De sleutel'); chk('the dictionary form is right too', (await txt()).includes('Верно')); await next();
  t = await txt(); chk('result', t.includes('1 из 2') && t.includes('Сегодня повторить: 1.') && t.includes('Все слова') && t.includes('Продолжить'), t);
  list = await saved(); chk('schedule', list.find(w => w.nl === 'kwijt zijn').ok === 1 && list.find(w => w.nl === 'de sleutel').ok === 0, list);
  chk('the word returns tomorrow', await ev(`const w=myWords().find(a=>a.word.ok).word;return dayKey(w.due)===dayKey(shift(new Date(),1))`));
  await ev(`click('Продолжить');await z(300)`); await answer('sleutel'); await next(); t = await txt();
  chk('nothing left today', t.includes('На сегодня всё. Следующее повторение: завтра, слов: 2.') && !t.includes('Продолжить'), t);
  await ev(`click('Все слова');await z(300)`); t = await txt(); chk('list with dates', t.includes('kwijt zijn') && t.includes('Повторить: завтра') && !t.includes('Повторить слова'), t); await pic('list', 760);
  chk('practice is in the calendar', await ev(`return total(activityByDay().get(dayKey(Date.now())))===2`));
  await ev(`for(let i=0;i<4;i++)markWord(attempts.find(a=>a.word?.nl==='de sleutel'),true);route()`); t = await txt(); chk('learned after five right answers', t.includes('выучено') && await ev(`return openWords().length===1`), t);
  await ev(`addWord({nl:'de sleutel',q:'',a:'sleutel',tr:{ru:'ключ',en:'key'},info:''})`); chk('looked up again: starts over', await ev(`return dueWords().length===1&&openWords().length===2`));
  await ev(`click('Убрать');await z(200)`); rows = await synced(); chk('removed from the list and the server', (await saved()).length === 1 && rows.filter(r => r.word).length === 1, rows);
  await ev(`setExamDay(isoDay(shift(new Date(),40)))`); await at('tasks'); await ev(`route()`); t = await txt(); chk('words are in the plan for today', /План на сегодня.*Повторить слова/.test(t), t.slice(0, 900));
  // many words
  await p.wipe(await rowsOf(Array.from({ length: 45 }, (_, i) => W('woord' + i, 'Dit is ___.', 'woord' + i, 'слово ' + i, 'word ' + i))));
  await at('words'); await ev(`route()`); chk('long list opens in parts', await ev(`const n=document.querySelectorAll('main .tr').length;click('Показать ещё');return n===30&&document.querySelectorAll('main .tr').length===45`));
  await at('drills-words'); chk('eight words in a round', await ev(`return run.queue.length===8`));
  await sw('EN'); for (const w of [760, 375, 320]) { await p.size(w); for (const x of ['words', 'drills-words', 'drills', 'tasks']) { await at(x); await ev(`route()`); chk(`${w} ${x} in English`, !(await cyr()).length && !await p.wide(), await cyr()); } }
  await p.size(760); await at('task-m1'); await look('ziek'); await p.sleep(300); await pic('tip', 760, 700); await p.size(320); await at('words'); await pic('phone', 320, 900); await p.theme('dark'); await at('task-m1'); await look('ziek'); await pic('phone-dark-tip', 320, 700);
  chk('pop-up fits the phone', await ev(`const r=document.querySelector('.tip').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth`));
} catch (e) { p.stop(e); }
await p.end();
