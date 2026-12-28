// Closing the mock exam with unmarked answers, and marking them later from the history.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('exam', init), { ev, chk, txt, at, pic, sw, cyr } = p;
const press = (x, ms = 100) => ev(`click('${x}');await z(${ms})`);
const first = () => ev(`return document.querySelector('main .list>li>details').innerText.replace(/\\s+/g,' ')`);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]);
  await at('exam'); await press('Начать экзамен', 200);
  await ev(`setExam({...exam,ans:Object.fromEntries(exam.ids.map(id=>[id,TASK[id].fields?{f0:'Elena'}:{text:'Ik kwijt sleutels.'}]))})`);
  await press('Закончить раньше'); await press('Да, закончить', 200);
  await press('Завершить'); let t = await txt();
  chk('closing asks first', t.includes('Не проверено ответов: 4') && await ev(`return !!exam&&!attempts.length`), t); await pic('ask', 760);
  await press('Вернуться'); chk('going back keeps the exam', (await txt()).includes('Проверить ответы'));
  await press('Завершить'); await press('Да, завершить', 200);
  chk('answers are saved without marks', await ev(`return !exam&&attempts.length===4&&attempts.every(a=>!a.scores)`));

  await at('history'); await ev(`document.querySelectorAll('main .list>li>details')[0].open=true;await z(400)`);
  await pic('unmarked', 760);
  await ev(`window.__bad='usage_limit'`); await press('Проверить', 500); t = await first();
  chk('a failed check is explained', t.includes('Закончился лимит') && t.includes('Проверить'), t); await ev(`window.__bad='';window.__ms=900`);
  await press('Проверить'); chk('busy', (await first()).includes('Claude проверяет текст')); await press('Остановить', 150);
  chk('stopped', (await first()).includes('Проверить') && await ev(`return attempts.every(a=>!a.scores)`));
  await press('Проверить'); await sw('EN'); chk('a language switch keeps the check', (await first()).includes('Claude is checking') && !(await cyr()).length, await cyr()); await sw('RU');
  const was = await ev(`return [attempts[0].id,attempts[0].at,__q.length]`); await p.sleep(1200); t = await first();
  chk('marks are shown in the open row', /из \d+/.test(t) && t.includes('Что исправить') && !t.includes('без оценки'), t); await pic('marked', 760);
  chk('marks go to the same row', await ev(`const a=attempts[0];return attempts.length===4&&a.id==='${was[0]}'&&a.at===${was[1]}&&!!a.scores&&__q.length===${was[2]}`));
  chk('marks reach the server', await ev(`for(let i=0;i<40&&attempts.some(a=>a.p);i++)await z(50);return (await (await fetch('api/attempts')).json()).filter(a=>a.scores).length===1`));
  await ev(`document.querySelectorAll('main .list>li>details')[1].open=true;[...document.querySelectorAll('main button')].filter(b=>b.textContent==='Проверить')[0].click();await z(100);location.hash='tasks';await z(1100)`);
  chk('leaving the page stops the check', await ev(`return attempts.filter(a=>a.scores).length===1&&!late.size`));

  // Two tabs of one browser: a frame has its own page and the same storage.
  await at('task-m1'); await ev(`const f=window.__f=document.createElement('iframe');f.src='/#task-m2';f.width=800;document.body.append(f);await z(1500);type(document.querySelector('main textarea'),'Tekst een')`);
  await ev(`const w=__f.contentWindow,e=w.document.querySelector('main textarea');e.value='Tekst twee';e.dispatchEvent(new w.Event('input',{bubbles:true}));await z(100)`);
  chk('two tabs keep both drafts', await ev(`const d=LS.get('drafts');return d.m1?.text==='Tekst een'&&d.m2?.text==='Tekst twee'`), await ev(`return LS.get('drafts')`));
  await at('task-m2'); chk('a draft of the other tab opens here', await ev(`return document.querySelector('main textarea').value==='Tekst twee'`));
  await ev(`click('Очистить');await z(100)`); chk('clearing one leaves the other', await ev(`const d=LS.get('drafts');return !d.m2&&d.m1?.text==='Tekst een'`));

  // One exam in both tabs.
  const other = x => ev(`const w=__f.contentWindow,d=w.document,press=t=>[...d.querySelectorAll('main button')].find(b=>b.textContent===t).click(),put=(n,v)=>{const e=d.querySelectorAll('main input,main textarea')[n];e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))};${x}`);
  await p.wipe([]); await at('exam'); await ev(`__f.contentWindow.location.hash='exam';await z(300)`);
  await press('Начать экзамен', 300); chk('a started exam opens in the other tab', await other(`return !!d.querySelector('.clock')`));
  await other(`d.querySelectorAll('main .seg button')[1].click();await z(200)`);
  chk('each tab keeps its own task', await ev(`return exam.i===0&&__f.contentWindow.eval('exam.i')===1`));
  await ev(`type(document.querySelector('main textarea,main input'),'Een');await z(100)`); await other(`put(0,'Twee');await z(200)`);
  chk('answers of both tabs are saved', await ev(`const a=LS.get('exam').ans,v=exam.ids.slice(0,2).map(id=>JSON.stringify(a[id]||''));return v[0].includes('Een')&&v[1].includes('Twee')`), await ev(`return LS.get('exam').ans`));
  chk('the other tab marks the answered task', await ev(`return document.querySelectorAll('main .seg .ok').length===2`));
  await other(`d.querySelectorAll('main .seg button')[0].click();await z(200);put(0,'Een twee');await z(200)`);
  chk('a text changed in the other tab is shown', await ev(`return document.querySelector('main textarea,main input').value==='Een twee'`));
  await press('Закончить раньше'); await press('Да, закончить', 300); chk('the end reaches the other tab', await other(`return d.querySelector('main h1').textContent==='Экзамен закончен'`));
  await press('Проверить ответы', 2500); chk('marks reach the other tab', await other(`return [...d.querySelectorAll('main button')].every(b=>b.textContent!=='Проверить ответы'||b.hidden)&&!!d.querySelector('main .big')`), await other(`return d.querySelector('main').innerText.slice(0,300)`));
  await other(`press('Завершить');await z(300)`); chk('a closed exam closes here and is saved once', await ev(`return !exam&&!LS.get('exam',null)&&[...document.querySelectorAll('main button')].some(b=>b.textContent==='Начать экзамен')&&attempts.length===2`), await ev(`return [exam,attempts.length]`));

  // Saved answers in both tabs.
  const errs = [0, 1].map(i => ({ wrong: 'fout ' + i, right: 'goed ' + i, why: 'x', tag: 'артикль' })), row = { id: 'two', at: Date.now(), task: 'm1', text: 'fout 0. fout 1.', scores: { adequaatheid: 2, grammatica: 1, spelling: 1, woordgebruik: 1, coherentie: 1 }, errors: errs };
  await p.wipe([row]); await at('errors'); await ev(`__f.contentWindow.location.hash='tasks';await z(300)`);
  chk('the other tab shows a new answer', await ev(`return __f.contentWindow.eval('mistakes().length')===2`));
  await ev(`window.__m=mistakes().find(m=>m.wrong==='fout 1');const w=__f.contentWindow;w.eval("markMistake(mistakes().find(m=>m.wrong==='fout 0'),true)");await z(200);markMistake(__m,true);await z(300)`);
  chk('mistakes corrected in two tabs both count', await ev(`const ok=l=>l.find(a=>a.id==='two').errors.map(e=>e.ok).join();return ok(LS.get('attempts'))==='1,1'&&ok(await (await fetch('api/attempts')).json())==='1,1'`), await ev(`return LS.get('attempts')`));
  await ev(`const w=__f.contentWindow;w.eval("addDrill('brief',4,6)");await z(200);addDrill('brief',5,6);await z(200)`);
  chk('drill rounds of both tabs count', await ev(`const a=attempts.find(a=>a.drill==='brief');return a.n===2&&a.right===5`));
  await ev(`__f.contentWindow.location.hash='history';await z(200);dropAttempt('two');await z(300)`);
  chk('a deleted answer leaves the other tab', await ev(`const w=__f.contentWindow;return !w.eval("attempts.some(a=>a.id==='two')")&&!w.document.querySelector('#row-two')&&!LS.get('attempts').some(a=>a.id==='two')`));
  await ev(`__f.remove()`); await at('tasks');

  // More mistakes in one topic than fit at once.
  await p.wipe([1, 2].map(n => ({ id: 'x' + n, at: Date.now() - n, task: 'm' + n, text: 't', scores: { adequaatheid: 2, grammatica: 1, spelling: 1, woordgebruik: 1, coherentie: 1 }, errors: Array.from({ length: 10 }, (_, i) => ({ wrong: `fout ${n} ${i}`, right: `goed ${n} ${i}`, why: 'x', tag: 'артикль' })) })));
  await at('errors'); await ev(`document.querySelector('main .list details').open=true`);
  chk('all mistakes of a topic can be shown', await ev(`const n=()=>document.querySelectorAll('main .err').length,a=n();click('Показать ещё');return a===12&&n()===20&&![...document.querySelectorAll('main button')].some(b=>b.textContent==='Показать ещё')`));

  for (const l of ['RU', 'EN']) { await sw(l); for (const w of [561, 600, 640, 641, 700]) { await p.size(w); for (const x of ['tasks', 'drills', 'notes']) { await at(x); const [a, b] = await ev(`return [[...document.querySelectorAll('#nav a')].at(-1).getBoundingClientRect().right,document.querySelector('#lang').getBoundingClientRect().left]`); if (a > b || await p.wide()) chk(`menu is clear of the switch: ${l} ${w} ${x}`, false, [a, b]); } } }
  chk('menu checked at every width', true);
} catch (e) { p.stop(e); }
await p.end();
