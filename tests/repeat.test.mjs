// The repetition schedule and writing a task again.
import { open } from './lib.mjs';
import { shim } from './stub.mjs';

const E=(w,r,more,ru,en,tag)=>({wrong:w,right:r,more,why:ru&&{ru,en},tag});
const text='Hoi Lisa, mijn verjaardag is op 5 mei. Op dit dag geef ik een feest. Kom jij ook? Ik hoop dat jij kan komen omdat ik wil jou zien.';
const rows=[{id:'aa1',at:Date.now()-5e3,task:'m8',title:'x',text,scores:{adequaatheid:3,grammatica:1,spelling:2,woordgebruik:1,coherentie:1},summary:'',missing:[],corrected:'',errors:[E('Op dit dag','Op deze dag',['Die dag'],'Слово dag употребляется с de, поэтому нужно deze.','Dag is a de word, so use deze.','местоимение'),E('omdat ik wil jou zien','omdat ik jou wil zien',[],'После omdat глаголы стоят в конце.','After omdat the verbs go to the end.','порядок слов')]},
 {id:'aa2',at:Date.now()-9e7,task:'m1',title:'x',text:'Ik koop een nieuwe huis.',scores:{adequaatheid:2,grammatica:1,spelling:1,woordgebruik:1,coherentie:1},summary:'s',missing:[],corrected:'',errors:[{wrong:'Ik koop een nieuwe huis.',right:'Ik koop een nieuw huis.',why:'Старое объяснение.',tag:'прилагательное'}]}];
const X=(w,r,ru,en)=>({wrong:w,right:r,tr:{ru,en},why:{ru:'Правило: '+w,en:'Rule: '+w}});
const gen={items:[0,1,2].map(n=>({n,say:{ru:'Смысл '+n,en:'Meaning '+n},ex:[X('Ik lees dit krant '+n+'.',['Ik lees deze krant '+n+'.','Ik lees die krant '+n+'.'],'Я читаю эту газету.','I read this newspaper.'),X('Wij kopen dit tafel '+n+'.',['Wij kopen deze tafel '+n+'.'],'Мы покупаем этот стол.','We buy this table.'),X('goed '+n,['goed '+n],'x','x')]}))};
const p = await open('repeat', shim + `window.__p=[];window.__ms=1200;window.__bad=false;const f0=fetch;window.fetch=(u,o)=>String(u).includes('api/check')?(__p.push(JSON.parse(o.body).prompt),new Promise((r,j)=>{const t=setTimeout(()=>r(new Response(__bad?'{"code":"usage_limit"}':${JSON.stringify(JSON.stringify(gen))},{status:__bad?502:200})),__ms);o.signal?.addEventListener('abort',()=>{clearTimeout(t);j(Error('abort'))})})):f0(u,o)`), { cmd, ev, sleep, size, theme, go, chk, pic, txt, cyr } = p;
const pics=async(n,w)=>{await sleep(350);await pic(n,w)};
const ans=v=>ev(`type(document.querySelector('#drill'),${JSON.stringify(v)});click(isEn()?'Check':'Проверить');await z(60)`),next=()=>ev(`click(isEn()?'Next':'Дальше');await z(60)`),sw=l=>ev(`click('${l}');await z(120)`);
try {
  await theme('dark');
  await size(760,900);
  await go('tasks');for(let i=0;i<50&&!await ev(`return typeof boot!=='undefined'&&!!document.querySelector('main>.v')`).catch(()=>0);i++)await sleep(100);await ev(`for(const a of [...attempts])gone.push(a.id);attempts=${JSON.stringify(rows)}.map(a=>({...a,p:1}));keep();await sync();LS.set('lang','ru')`);

  const first=()=>ev(`const e=attempts.find(a=>a.id==='aa1').errors[0];return [e.ok||0,e.due||0]`),W="m.wrong==='Op dit dag'",mark=(right,hint=false)=>ev(`markMistake(mistakes().find(m=>${W}),${right},${hint})`);
  await ev(`window.similarTo=async()=>new Map();route()`);let t=await txt();
  chk('home shows the count',t.includes('Повторение')&&t.includes('Ошибки: 3')&&t.includes('Ошибки из ваших текстов'),t.slice(0,300));
  await pics('rep-home',760);
  await mark(true,true);chk('right with a hint: still to correct',(await first()).join()==='0,0'&&await ev(`return toFix().length===3`));
  for(const k of [1,2,3]){await mark(true);const [ok,due]=await first(),days=Math.round((due-Date.now())/864e5);
    chk('right '+k+': left alone for some days',ok===k&&days>=3&&days<=4&&await ev(`return !toFix().some(m=>${W})&&!dueMistakes().some(m=>${W})`),[ok,days]);
    await mark(true);chk('another right answer the same day proves nothing',(await first())[0]===k);
    await ev(`for(const a of attempts)for(const e of a.errors||[])if(e.wrong==='Op dit dag')e.due=1`);
    chk('then it may turn up again',await ev(`return dueMistakes().some(m=>${W})&&mineRound().list.some(d=>d.m&&d.q==='Op dit dag geef ik een feest.')`))}
  await mark(true);chk('fourth right: never again',await ev(`return !openMistakes().some(m=>${W})`));
  await mark(false);chk('a slip starts again',(await first()).join()==='0,0');
  // rows of the earlier version keep working
  await ev(`const e=attempts.find(a=>a.id==='aa1').errors[0];e.ok=2;delete e.due`);
  chk('old row without a date',await ev(`return dueMistakes().some(m=>${W})`));
  await ev(`mistakes().forEach(m=>markMistake(m,true));location.hash='tasks';route()`);await sleep(300);t=await txt();
  chk('all corrected: no card',!t.includes('Повторение'),t.slice(0,300));
  const noDates=x=>!/завтра|возвращается|Следующее|Повторить: |через \d|tomorrow|Next review|comes back/.test(x);
  await ev(`location.hash='drills'`);await sleep(300);t=await txt();
  chk('no intervals, practice stays open',t.includes('Все ошибки исправлены. Старые иногда попадаются снова')&&noDates(t)&&await ev(`return !!document.querySelector('a[href="#drills-mine"]')`),t.slice(0,500));
  await pics('rep-drills',760);
  await ev(`location.hash='errors'`);await sleep(300);await ev(`document.querySelectorAll('main details').forEach(d=>d.open=true)`);await sleep(300);t=await txt();
  chk('no dates in the list',t.includes('✓ исправлено')&&noDates(t),t);
  await pics('rep-errors',760);
  await sw('EN');t=await txt();
  chk('English list',t.includes('✓ corrected')&&noDates(t)&&!(await cyr()).filter(x=>!/RU|Старое/.test(x)).length,await cyr());
  await sw('RU');
  await cmd('Page.reload');await sleep(700);
  chk('progress is saved',await ev(`return openMistakes().length===3&&!dueMistakes().length&&!attempts.some(a=>a.p)`),await ev(`return {open:openMistakes().length,due:dueMistakes().length,p:attempts.filter(a=>a.p).length,n:attempts.length,ready:document.readyState}`));
  // rewrite
  const reply=o=>JSON.stringify(o),R2={scores:{adequaatheid:3,grammatica:2,spelling:1,woordgebruik:2,coherentie:1},summary:{ru:'Итог',en:'Sum'},missing:[],errors:[{wrong:'omdat ik wil jou zien',options:['omdat ik jou wil zien'],why:{ru:'Правило',en:'Rule'},tag:'порядок слов'}],tips:[],corrected:'x',earlier:[{n:0,state:'fixed'},{n:1,state:'same'}]};
  const stub=o=>ev(`const f=window.__f??=fetch;window.__q=[];window.fetch=(u,x)=>String(u).includes('api/check')?(__q.push(JSON.parse(x.body).prompt),new Promise(r=>setTimeout(()=>r(new Response(${JSON.stringify(reply(o))})),400))):f(u,x)`);
  await stub(R2);await ev(`location.hash='task-m8-again'`);await sleep(300);const put=v=>ev(`type(document.querySelector('#a-m8'),${JSON.stringify(v)});click(isEn()?'Check':'Проверить');await z(900)`);
  await put(text);t=await txt();
  chk('same text: no comparison',!t.includes('Было и стало')&&await ev(`return !__q[0].includes('<earlier>')&&!attempts[0].prev`),t);
  chk('mistake made again starts again',await ev(`return dueMistakes().some(m=>m.wrong==='omdat ik wil jou zien'&&m.ok===0)`));
  await ev(`dropAttempt(attempts[0].id)`);await ev(`click('Написать заново');await z(500)`);t=await txt();
  chk('no help, empty field',await ev(`return location.hash==='#task-m8-again'&&!document.querySelector('main .w,main .p,main details')&&document.querySelector('#a-m8').value===''&&!drafts.m8`)&&t.includes('Пишите по памяти'),t);
  await pics('rep-again',760);
  await ev(`type(document.querySelector('#a-m8'),'Hoi Lisa')`);
  await sw('EN');
  chk('switch keeps the mode',await ev(`return document.querySelector('#a-m8').value==='Hoi Lisa'&&!document.querySelector('main .w')`)&&!(await cyr()).length,await cyr());
  await sw('RU');
  await put('Hoi Lisa, op deze dag geef ik een feest. Kom je ook, omdat ik wil jou zien?');t=await txt();
  chk('comparison',t.includes('Было и стало')&&t.includes('Всего 8 из 10 9 из 10')&&t.includes('Грамматика 1 2')&&t.includes('Орфография 2 1')&&t.includes('Исправлено: 1 Op deze dag')&&t.includes('Осталось: 1 omdat ik wil jou zien')&&!t.includes('Нет в новом'),t);
  await pics('rep-cmp',760);
  chk('prompt',await ev(`const q=__q.at(-1);return q.includes('<earlier>')&&q.includes('"wrong":"Op dit dag"')&&q.includes('"earlier": [one per')`));
  await sw('EN');t=await txt();
  chk('comparison in English',t.includes('Before and now')&&t.includes('Corrected: 1')&&t.includes('Still there: 1')&&!(await cyr()).length,await cyr());
  await sw('RU');
  await ev(`location.hash='history'`);await sleep(300);await ev(`document.querySelector('main details').open=true`);await sleep(300);t=await txt();
  chk('history shows it',t.includes('Было и стало'),t.slice(0,400));
  const R3={...R2,errors:[]};delete R3.earlier;R3.scores={...R2.scores,grammatica:0};await stub(R3);await ev(`location.hash='task-m8'`);await sleep(300);
  await put('Hoi Lisa, kom je?');t=await txt();
  chk('no states from Claude: judged by the text',t.includes('Нет в новом тексте: 1')&&t.includes('неясно')&&await ev(`return attempts[0].states.join()==='gone'`),t);
  await pics('rep-gone',760);
  const p=await ev(`return attempts[0].prev`);await ev(`dropAttempt('${p}');location.hash='history'`);await sleep(300);await ev(`document.querySelector('main details').open=true`);t=await txt();
  chk('earlier answer deleted: no comparison, no error',!t.includes('Было и стало')&&t.includes('Что исправить')===false,t.slice(0,300));
  await size(320,800);await ev(`location.hash='task-m8'`);await sleep(300);
  await put('Hoi Lisa, tot dan.');
  chk('320 fits',await ev(`return document.documentElement.scrollWidth<=innerWidth&&document.querySelector('main').innerText.includes('Было и стало')`));
  await pics('rep-phone',320);
  await theme('light');
  await pics('rep-phone-light',320);
} catch (e) { p.stop(e); }
await p.end();
