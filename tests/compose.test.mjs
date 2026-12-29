// Finishing a phrase without a button, moving and replacing words, and words of a mistake in the word list.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

// Playing is replaced by a note of the button that was on.
const p = await open('compose', init + `;window.__played=[];HTMLMediaElement.prototype.play=function(){__played.push(document.querySelector('.play.on')?.getAttribute('aria-label')||'');return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){};`), { ev, chk, txt, at, pic, sw, cyr } = p;
const load = (d, wait = 100) => ev(`stopVoice();__played.length=0;run.queue=[${JSON.stringify(d)}];run.total=1;run.n=0;run.now={};run.saved=true;switching=true;route();switching=false;await z(${wait})`);
const heard = () => ev(`await z(700);const x=[...__played];__played.length=0;return x`);
const O = { k: 'o', a: ['Ik kan morgen niet komen.'], ru: 'Я не могу прийти завтра.' }, G = { k: 'g', q: 'Het is een ___ fiets. (rood)', a: ['rode'], ru: 'Это красный велосипед.' };
const F = { k: 'f', q: 'Vandaag ik ben ziek.', a: ['Vandaag ben ik ziek.', 'Ik ben vandaag ziek.'], why: 'Глагол на втором месте.' };
const mouse = (type, x, y, buttons = 1) => p.cmd('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: 1 });
const center = (box, text) => ev(`const b=[...document.querySelectorAll('.tiles')[${box}].children].find(b=>b.textContent==='${text}');b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.left]`);
const drag = async (from, x, y) => { await mouse('mouseMoved', from[0], from[1], 0); await mouse('mousePressed', from[0], from[1]); await mouse('mouseMoved', (from[0] + x) / 2, (from[1] + y) / 2); await mouse('mouseMoved', x, y); await mouse('mouseReleased', x, y, 0); await p.sleep(60); };
const tap = text => ev(`[...document.querySelectorAll('.tiles')[1].children].find(b=>b.textContent==='${text}').click()`);
const line = () => ev(`return [...document.querySelectorAll('.slot button,.slot .hole')].map(b=>b.className==='hole'?'_':b.textContent).join(' ')`);
// A real click on a word of the edited sentence.
const clickWord = async w => { const [x, y] = await ev(`const e=document.querySelector('#drill');e.normalize();const i=e.textContent.indexOf('${w}'),r=document.createRange();r.setStart(e.firstChild,i);r.setEnd(e.firstChild,i+${w.length});const b=r.getBoundingClientRect();return [b.left+b.width/2+1,b.top+b.height/2]`); await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y, 0); await p.sleep(60); };
const sel = () => ev(`return String(getSelection())`), text = () => ev(`return document.querySelector('#drill').textContent`);
const tool = label => ev(`const b=[...document.querySelectorAll('.tools button')].find(b=>b.textContent==='${label}');if(b.disabled)throw Error('disabled ${label}');b.click();await z(30)`);
const insert = t => p.cmd('Input.insertText', { text: t });
const key = async (k, code) => { for (const type of ['keyDown', 'keyUp']) await p.cmd('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, ...(type === 'keyDown' && k === 'Enter' && { text: '\r' }) }); };
const words = () => ev(`return myWords().map(a=>a.word)`);
const wrong = async (d, v) => { await p.wipe([]); await load(d); await ev(`type(document.querySelector('#drill'),${JSON.stringify(v)});click('Проверить');await z(60)`); return (await words()).map(w => [w.nl, w.a, w.q]); };
const eq = (title, got, want) => chk(title, JSON.stringify(got) === JSON.stringify(want), [got, want]);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]); await at('drills-mix');

  /* ---------- a finished phrase ---------- */
  await load(O); for (const w of ['kan', 'morgen', 'niet']) await tap(w);
  chk('an unfinished phrase waits', !(await txt()).includes('Верно') && !(await heard()).length); await tap('komen');
  chk('the last word finishes it', (await txt()).includes('Верно') && await ev(`return run.right===1`)); eq('and it is read aloud once', await heard(), ['Остановить: Ik kan morgen niet komen.']);
  await sw('EN'); await sw('RU'); eq('a language switch reads nothing', await heard(), []);
  await load(O); for (const w of ['kan', 'niet', 'komen', 'morgen']) await tap(w);
  chk('a wrong order is not checked by itself', (await txt()).includes('Проверить') && await ev(`return run.now.ok===undefined`)); eq('and is silent', await heard(), []);

  await load(G); await ev(`document.querySelector('#drill').focus()`); await insert('rod'); await insert('e'); await p.sleep(300);
  chk('typing is not interrupted', await ev(`return run.now.ok===undefined`)); await insert('n'); await p.sleep(900); chk('a longer wrong word does not count', await ev(`return run.now.ok===undefined`));
  await key('Backspace', 8); await p.sleep(800); chk('the right word counts after a pause', await ev(`return run.now.ok===true`));
  await key('Enter', 13); chk('Enter right after that does not skip the answer', await ev(`return run.n===0`)); eq('the whole sentence is read', await heard(), ['Остановить: Het is een rode fiets.']);
  await key('Enter', 13); await p.sleep(60); chk('later Enter goes on', await ev(`return run.n===1`));
  await load(G); await ev(`type(document.querySelector('#drill'),'rood');click('Проверить')`); eq('a wrong answer is silent', await heard(), []);
  await load({ ...F, mix: true, clean: true, q: F.a[0], tag: 'порядок слов' }); await ev(`type(document.querySelector('#drill'),'Ik ben vandaag ziek.')`); await p.sleep(900);
  chk('a sentence without a mistake gives nothing away', await ev(`return run.now.ok===undefined`));

  /* ---------- tiles ---------- */
  await load(O); for (const w of ['kan', 'niet', 'morgen']) await tap(w);
  await ev(`[...document.querySelectorAll('.slot button')][1].click()`); eq('a taken word leaves its place open', await line(), 'Ik _ niet morgen'); await pic('hole', 760);
  await tap('kan'); eq('the next word goes there', await line(), 'Ik kan niet morgen');
  for (const i of [2, 1]) await ev(`[...document.querySelectorAll('.slot button')][${i}].click()`); await tap('niet'); eq('two words leave room for two', await line(), 'Ik niet _ morgen'); await tap('kan'); await tap('komen'); eq('then words go to the end', await line(), 'Ik niet kan morgen komen');
  await load(O); for (const w of ['kan', 'niet', 'morgen']) await tap(w);
  let a = await center(0, 'morgen'), b = await center(0, 'niet'); await drag(a, b[2] + 4, b[1]); eq('a word is dragged', await line(), 'Ik kan morgen niet');
  a = await center(0, 'kan'); b = await center(0, 'Ik'); await drag(a, b[2] + 2, b[1]); eq('the first word keeps its place', await line(), 'Ik kan morgen niet');
  a = await center(1, 'komen'); await drag(a, a[0], a[1] + 200); eq('dropped far away, a word stays where it was', await line(), 'Ik kan morgen niet');
  a = await center(1, 'komen'); b = await center(0, 'kan'); await drag(a, b[2] + 4, b[1]); eq('a word is dragged into the phrase', await line(), 'Ik komen kan morgen niet');
  a = await center(0, 'komen'); b = await ev(`const r=document.querySelectorAll('.tiles')[1].getBoundingClientRect();return [r.left+60,r.bottom+60]`); await drag(a, ...b); eq('and out of it', await line(), 'Ik _ kan morgen niet');
  a = await center(1, 'komen'); b = await center(0, 'niet'); await drag(a, b[0] + 60, b[1]); chk('dropping the last word finishes the phrase', await ev(`return run.now.ok===true`), await line());

  /* ---------- editing ---------- */
  await load(F); await clickWord('ben'); eq('a click selects the word', await sel(), 'ben'); await pic('edit', 760);
  await clickWord('ben'); eq('a second click puts the cursor in it', await sel(), ''); await clickWord('ziek'); eq('punctuation is left out', await sel(), 'ziek');
  await insert('moe'); eq('typing replaces it', await text(), 'Vandaag ik ben moe.');
  await tool('Вернуть как было'); eq('back to the start', await text(), F.q);
  await clickWord('Vandaag'); await tool('→'); eq('capitals follow the place', await text(), 'Ik vandaag ben ziek.'); eq('the word stays selected', await sel(), 'vandaag');
  await tool('←'); eq('and back', await text(), F.q); chk('no further to the left', await ev(`return document.querySelector('.tools button').disabled`));
  await clickWord('ziek'); await tool('←'); eq('the full stop stays at the end', await text(), 'Vandaag ik ziek ben.');
  await tool('Удалить'); eq('a word is removed', await text(), 'Vandaag ik ben.'); await tool('Вернуть как было');
  await clickWord('Vandaag'); await tool('Удалить'); eq('the first word is removed', await text(), 'Ik ben ziek.'); await tool('Вернуть как было');
  await clickWord('ben'); await tool('←'); await p.sleep(900); chk('a moved word finishes the phrase', await ev(`return run.now.state==='right'`), await text()); eq('it is read too', await heard(), ['Остановить: Vandaag ben ik ziek.']);
  chk('the tools are locked after the check', await ev(`return [...document.querySelectorAll('.tools button')].every(b=>b.disabled)`));

  /* ---------- words of a mistake ---------- */
  eq('the right form is kept with its sentence', await wrong({ k: 'g', q: 'Heeft u mijn e-mail ___? (lezen)', a: ['gelezen'], ru: { ru: 'Вы прочитали моё письмо?', en: 'Have you read my email?' } }, 'geleesd'), [['lezen', 'gelezen', 'Heeft u mijn e-mail ___?']]);
  let t = await txt(); chk('the result names it', t.includes('Добавлено в словарь: lezen Убрать'), t); await pic('learned', 760);
  await sw('EN'); t = await txt(); chk('in English', t.includes('Added to your word list: lezen') && !(await cyr()).length, await cyr()); await sw('RU');
  await ev(`click('Убрать');await z(60)`); chk('removed again', !(await words()).length && !(await txt()).includes('Добавлено в словарь'));
  eq('an article comes with its noun', await wrong({ k: 'g', q: 'Ik vul ___ formulier in. (de / het)', a: ['het'], ru: 'Я заполняю анкету.' }, 'de'), [['het formulier', 'het formulier', 'Ik vul ___ in.']]);
  await at('drills-words'); chk('the first letter does not give the article away', await ev(`return document.querySelector('#drill').placeholder===''`)); await ev(`type(document.querySelector('#drill'),'het formulier')`); await p.sleep(900); chk('and it can be repeated', await ev(`return run.now.ok===true`)); await at('drills-mix');
  eq('confused words', await wrong({ k: 'g', q: 'Ik kom niet, ___ ik ben ziek. (want / omdat)', a: ['want'], ru: 'x' }, 'omdat'), [['want', 'want', 'Ik kom niet, ___ ik ben ziek.']]);
  await p.wipe([]); await load(O); for (const w of ['kan', 'niet', 'komen', 'morgen']) await tap(w); await ev(`click('Проверить');await z(60)`); chk('word order adds nothing', !(await words()).length && (await txt()).includes('Неверно'), await words());
  await p.wipe([]); await load({ k: 'f', q: 'Ik zoek een goed school.', a: ['Ik zoek een goede school.'], why: 'x' }); await ev(`window.__v={verdict:'wrong',fix:'Ik zoek een goede school.',means:{ru:'',en:''},why:{ru:'x',en:'x'}};window.__ms=50;type(document.querySelector('#drill'),'Ik zoek een goeie school.');click('Проверить');await z(300)`);
  eq('a mistake judged by Claude', (await words()).map(w => w.a), ['goede']);
  await ev(`const w=myWords()[0];w.word.ok=2;w.word.due=Date.now()+1e9;keep()`); await load({ k: 'g', q: 'Ik zoek een ___ school. (goed)', a: ['goede'], ru: 'x' }); await ev(`type(document.querySelector('#drill'),'goed');click('Проверить');await z(60)`); t = await txt();
  chk('a known word comes back', t.includes('Снова на повторение: goed') && !t.includes('Добавлено в словарь') && await ev(`return dueWords().length===1`), t);
  // every ready question whose answer has other words than the wrong version names at least one of them
  const none = await ev(`const bad=[],keys=x=>x.toLowerCase().replace(/[.,?!]/g,'').split(' ').sort().join(' ');for(const d of [...TOPICS.flatMap(questions),...bank()])if(d.k==='f'&&keys(d.a[0]).split(' ').some(w=>!keys(d.q).split(' ').includes(w))&&!wordsMissed(d.q,d.a[0]).length)bad.push(d.a[0]);else if(d.k==='g'&&!wordsMissed('',d.a[0]).length&&!/^(de|het)$/.test(d.a[0]))bad.push(d.a[0]);return bad`);
  chk('the dictionary knows the words of the drills', !none.length, none);

  for (const w of [375, 320]) { await p.size(w, 800); for (const d of [O, F]) { await load(d); chk(`${w} ${d.k} fits`, !await p.wide()); } await pic('phone', w); }
  await p.theme('dark'); await pic('phone-dark', 320);
} catch (e) { p.stop(e); }
await p.end();
