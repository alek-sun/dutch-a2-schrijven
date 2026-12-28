// A round of own mistakes mixed with other sentences, hints and the full rules.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('practice', init), { ev, chk, txt, at, pic, sw, cyr } = p;
const why = { ru: 'Правило ошибки.', en: 'The rule.' }, day = 864e5, scores = { adequaatheid: 3, grammatica: 1, spelling: 2, woordgebruik: 1, coherentie: 1 };
const E = (wrong, right, tag, o = {}) => ({ wrong, right, tag, why, say: { ru: 'кусок', en: 'a piece' }, ...o });
const A = (id, d, text, errors, task = 'm8') => ({ id, at: Date.now() - d * day, task, title: 'x', text, scores, summary: '', missing: [], corrected: '', errors });
const rows = [
  A('a1', 1, 'Hoi Lisa. Op dit dag ik geef een feest. Kom jij ook? Ik hoop dat jij komt omdat ik wil jou zien.', [E('Op dit dag', 'Op deze dag', 'артикль'), E('ik geef een feest', 'geef ik een feest', 'порядок слов'), E('omdat ik wil jou zien', 'omdat ik jou wil zien', 'союзы', { more: ['want ik wil jou zien'] })]),
  A('a2', 5, 'Ik heb een aferdraak. Ik ben mooe.', [E('aferdraak', 'afspraak', 'орфография'), E('mooe', 'moe', 'орфография')], 'm1'),
  A('a3', 9, 'Waarom wilt u lid worden?: Ik wil boeks lezen.', [E('boeks', 'boeken', 'множественное число', { ok: 1, due: 1 })], 'f1')];
const X = (n, k) => ({ wrong: `Fout ${n} ${k} is hier.`, right: [`Goed ${n} ${k} is hier.`], tr: { ru: `Смысл ${n}${k}`, en: `Meaning ${n}${k}` }, why: { ru: `Своё правило ${n}${k}`, en: `Own rule ${n}${k}` } });
const sim = { items: [0, 1, 2].map(n => ({ n, say: { ru: 'Целое ' + n, en: 'Whole ' + n }, ex: [X(n, 'a'), X(n, 'b')] })) };
const cur = () => ev(`const {q,a,clean,tag,m,id}=run.queue[run.n];return {q,a,clean:!!clean,tag,own:!!m,id,box:document.querySelector('#drill').textContent}`);
const pull = test => ev(`const i=run.queue.findIndex((d,k)=>k>=run.n&&(${test}));if(i<0)throw Error('nothing fits');run.queue.splice(run.n,0,...run.queue.splice(i,1));run.now={};switching=true;route();switching=false;await z(120)`);
const typ = v => ev(`type(document.querySelector('#drill'),${JSON.stringify(v)});click(isEn()?'Check':'Проверить');await z(80)`), press = (x, ms = 80) => ev(`click('${x}');await z(${ms})`);
const start = async (hash = 'drills-mine') => { await at('drills'); await at(hash); };
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe(rows); await ev(`window.__sim=${JSON.stringify(sim)};window.__ms=1500;LS.set('mixed',[])`);
  await start(); let t = await txt(), d = await cur();
  chk('starts at once with a ready sentence', !d.own && t.includes('1 из 12') && t.includes('Нужно сказать') && !t.includes('Claude'), t);
  chk('nothing gives the topic or the place away', !/Тема|Правило|кусок/.test(t) && await ev(`return !document.querySelector('.work mark')`) && t.includes('Ошибок нет') && t.includes('Подсказка'), t); await pic('start', 760);
  const own = await ev(`return run.queue.filter(d=>d.m).map(d=>d.q)`);
  chk('whole sentences, other mistakes in them corrected', own.includes('Op dit dag geef ik een feest.') || own.includes('Op deze dag ik geef een feest.') || own.includes('Ik hoop dat jij komt omdat ik wil jou zien.'), own);
  chk('three own ones on three topics and one old one', own.length === 4 && await ev(`const o=run.queue.filter(d=>d.m&&!d.m.ok).map(d=>d.tag);return o.length===3&&new Set(o).size===3`), own);
  chk('a form label is not part of the sentence', own.includes('Ik wil boeks lezen.'), own);
  await p.sleep(1600); chk('new sentences are mixed in', await ev(`return !run.wait&&run.queue.length===12&&run.total===12&&run.queue.filter(d=>/^Fout/.test(d.q)).length===6`), await ev(`return run.queue.map(d=>d.tag+': '+d.q)`));
  chk('at least two sentences have no mistake', await ev(`return run.queue.filter(d=>d.clean).length>=2`));
  chk('no topic twice in a row', await ev(`return run.queue.every((d,i)=>!i||d.tag!==run.queue[i-1].tag)`), await ev(`return run.queue.map(d=>d.tag)`));
  const ask = await ev(`return __q.find(q=>q.startsWith('You write corr'))`); chk('prompt: sentences, nothing else of the text', ask.includes('"right"') && !ask.includes('Hoi Lisa') && !/undefined|\[object/.test(ask), ask);
  chk('meaning of the whole sentence is saved', await ev(`return attempts.flatMap(a=>a.errors||[]).filter(e=>e.mean?.ru.startsWith('Целое')).length===3`));
  // a sentence without a mistake
  await pull('d.clean'); d = await cur(); await press('Проверить'); chk('unchanged: asked to decide', (await txt()).includes('нажмите «Ошибок нет»'));
  await press('Ошибок нет'); t = await txt(); chk('correct sentence recognised', t.includes('Верно, ошибок нет') && t.includes('Правило целиком') && await ev(`return run.right===1`), t); await pic('clean', 760);
  const n0 = await ev(`return run.n`); await ev(`document.querySelector('.answer summary').click();await z(300)`); t = await txt();
  chk('full rule opens in place', await ev(`return document.querySelector('.answer details').open&&document.querySelectorAll('.answer details h3').length>2&&run.n===${n0}`) && t.includes('Верно, ошибок нет'), t); await pic('rule', 760);
  await sw('EN'); chk('English rule, answer kept', (await txt()).includes('Correct, there is no mistake') && await ev(`return run.right===1`) && !(await cyr()).length, await cyr()); await sw('RU'); await press('Дальше');
  // a mistake that was not noticed
  await pull('/^Fout/.test(d.q)'); d = await cur(); await press('Ошибок нет'); t = await txt();
  chk('missed mistake', t.includes('Здесь есть ошибка') && t.includes(d.a[0]) && t.includes('Своё правило') && await ev(`return run.queue.at(-1).again&&document.querySelector('.answer del').textContent==='Fout'`), t); await pic('missed', 760); await press('Дальше');
  // three hints on an own mistake
  await pull('d.m&&!d.m.ok'); d = await cur(); await press('Подсказка'); t = await txt(); chk('hint 1: the place', t.includes('Ошибка здесь:') && await ev(`return !!document.querySelector('.hints mark')`) && !t.includes('Тема:') && t.includes('Ещё подсказка'), t);
  await ev(`type(document.querySelector('#drill'),'half')`); await press('Ещё подсказка'); t = await txt(); chk('hint 2: the topic', t.includes('Тема: ' + d.tag) && !t.includes('Правило ошибки') && await ev(`return document.querySelector('#drill').textContent==='half'`), t);
  await sw('EN'); chk('hints survive a switch', await ev(`return document.querySelectorAll('.hints p').length===2&&document.querySelector('#drill').textContent==='half'`) && !(await cyr()).length, await cyr()); await sw('RU');
  await press('Ещё подсказка'); t = await txt(); chk('hint 3: the rule, then no more', t.includes('Правило ошибки.') && !await ev(`return [...document.querySelectorAll('main button')].some(b=>b.textContent.includes('подсказка')&&!b.hidden)`), t); await pic('hints', 760);
  const r0 = await ev(`return run.right`); await typ(d.a[0]); t = await txt(); chk('right with hints counts in the round, the mistake stays', t.includes('Верно') && t.includes('Это предложение из вашего ответа') && t.split('Правило ошибки.').length === 2 && await ev(`return run.right===${r0 + 1}&&toFix().length===5`), t); await pic('right', 760); await press('Дальше');
  // a correct sentence that was changed
  await pull('d.clean'); await typ('Iets anders.'); t = await txt(); chk('nothing had to change', t.includes('Здесь ошибки не было') && await ev(`return !run.queue.at(-1).again||run.queue.at(-1).q!==run.queue[run.n].q`), t); await pic('spare', 760); await press('Дальше');
  // the rest of the round
  await ev(`for(let i=0;i<40&&!document.querySelector('main .big');i++){const d=run.queue[run.n];if(d.clean)click('Ошибок нет');else{type(document.querySelector('#drill'),d.a[0]);click('Проверить')}await z(20);click('Дальше');await z(20)}`); t = await txt();
  chk('result: rules for the weak topics', /10 из 12/.test(t) && t.includes('Правила по темам, где были ошибки') && t.includes('Ещё раунд') && await ev(`return document.querySelectorAll('main details').length>=1`), t); await pic('end', 760);
  chk('the old mistake was checked quietly', await ev(`return attempts.find(a=>a.id==='a3').errors[0].ok===2`));
  await press('Ещё раунд', 300); chk('another round starts', await ev(`return run.n===0&&!!document.querySelector('#drill')`));
  // no Claude, failure, stop, leaving
  await ev(`window.__bad='usage_limit';window.__ms=50`); await start(); await p.sleep(200);
  chk('failure: ready sentences instead', await ev(`return run.queue.length===12&&!run.wait&&run.queue.every((d,i,a)=>a.findIndex(x=>x.q===d.q)===i)`), await ev(`return run.queue.map(d=>d.q)`));
  await ev(`run.queue.length=run.n;run.plan=0;switching=true;route();switching=false;await z(100)`); t = await txt(); chk('and it is told', t.includes('вместо них были готовые. Закончился лимит'), t);
  await ev(`window.__bad='';window.__ms=1500`); await start(); await at('tasks'); await p.sleep(1700); chk('leaving stops it', await ev(`return location.hash==='#tasks'&&!!document.querySelector('.cal')&&run.queue.length<12`));
  await ev(`attempts.forEach(a=>a.errors?.forEach(e=>{e.ok=0;e.due=0}))`); await start('drills-mine-a2'); chk('only mistakes of one answer', await ev(`return run.queue.filter(d=>d.m).every(d=>d.m.refs[0][0].id==='a2')&&run.plan===9`), await ev(`return [run.plan,run.queue.map(d=>d.q)]`));
  // rounds in numbers
  chk('200 rounds: one topic twice in a row only when it cannot be avoided', await ev(`let bad=0;for(let i=0;i<200;i++){const l=mineRound().list;bad+=l.some((d,i)=>i&&d.tag===l[i-1].tag);if(new Set(l.map(d=>d.q)).size!==l.length)throw Error('double')}return bad===0`));
  chk('spread: many of one topic', await ev(`return Array.from({length:200},()=>spread([...'aaaabcd'].map(tag=>({tag}))).map(x=>x.tag).join('')).every(s=>!s.includes('aa'))`));
  await p.wipe([A('t1', 1, 'Op dit dag werk ik.', [E('dit dag', 'deze dag', 'местоимение'), E('Op dit dag', 'Op deze dag', 'местоимение', { more: ['Op die dag'] })])]);
  chk('one mistake saved twice is one question, both are marked', await ev(`const l=mineRound().list.filter(d=>d.m);l[0].done(true);return l.length===1&&l[0].a.length===2&&toFix().length===0`));
  // the rules everywhere
  chk('12 rules, 48 sentences', await ev(`return TAGS.every(t=>RULES[t]&&MIXED[t])&&bank().length===48&&bank().every(x=>x.q&&x.a.length&&x.a.every(a=>a&&a!==x.q)&&x.say.ru&&x.say.en&&x.why.ru&&x.why.en)`));
  await at('notes'); t = await txt(); chk('cheat sheet has all rules', t.includes('Правила по темам') && await ev(`return document.querySelectorAll('main details').length===12`)); await ev(`document.querySelectorAll('main details').forEach(d=>d.open=true)`); await pic('notes', 760, 4000);
  await p.wipe(rows); await at('errors'); await ev(`route()`); await ev(`document.querySelector('main details').open=true;await z(200)`); chk('rule in the list of mistakes', (await txt()).includes('Правило целиком: ')); await pic('errors', 760);
  await at('drills-lidwoord'); chk('rules under a topic drill', await ev(`return document.querySelectorAll('main .card')[1].querySelectorAll('details').length===2`)); await pic('topic', 760);
  await sw('EN');
  for (const w of [760, 320]) { await p.size(w, 800); for (const x of ['notes', 'drills-mine', 'errors', 'drills-spelling', 'drills']) { await at(x); await ev(`document.querySelectorAll('main details').forEach(d=>d.open=true);await z(100)`); const c = (await cyr()).filter(x => x !== 'RU'); chk(`${w} ${x} in English`, !c.length && !await p.wide(), c); } }
  await start(); await pic('phone', 320); await p.theme('dark'); await pic('phone-dark', 320);
} catch (e) { p.stop(e); }
await p.end();
