// Correction drills: the learner edits the sentence, Claude judges answers outside the list.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('drills', init), {ev,chk,txt,at,pic,sw,cyr}=p;
const why={ru:'В вопросе нужен глагол.',en:'A question needs a verb.'};
const rows=[{id:'aa1',at:Date.now()-5e3,task:'m1',title:'x',text:'Mijn zoon is ziek. Wat voor het huiswerk? Ik hoop dat jij komt omdat ik wil jou zien.',scores:{adequaatheid:3,grammatica:1,spelling:2,woordgebruik:1,coherentie:1},summary:'',missing:[],corrected:'',errors:[{wrong:'Wat voor het huiswerk?',right:'Wat is het huiswerk voor Milan?',why,tag:'форма глагола'},{wrong:'omdat ik wil jou zien',right:'omdat ik jou wil zien',more:['want ik wil jou zien'],say:{ru:'потому что хочу тебя видеть',en:'because I want to see you'},why:{ru:'После omdat глагол в конце.',en:'After omdat the verb goes last.'},tag:'порядок слов'}]}];
const V=(verdict,o={})=>ev(`window.__v=${JSON.stringify({verdict,fix:'',means:{ru:'Что ты делаешь для домашней работы?',en:'What do you do for homework?'},why:{ru:'Пояснение.',en:'Explanation.'},...o})}`);
const typ=v=>ev(`type(document.querySelector('#drill'),${JSON.stringify(v)});click(isEn()?'Check':'Проверить');await z(80)`),next=()=>ev(`click(isEn()?'Next':'Дальше');await z(80)`),fresh=async()=>{await ev(`location.hash='drills';await z(100);mistakes().forEach(m=>{for(const[a,e]of m.refs){e.ok=0;e.due=0;a.p=1}});keep();await sync();location.hash='drills-mine';await z(350)`);await pull(Q0)};
const pull=q=>ev(`const i=run.queue.findIndex((d,k)=>k>=run.n&&d.q===${JSON.stringify(q)});if(i<0)throw Error('not in the round: '+run.queue.map(d=>d.q).join('; '));const [d]=run.queue.splice(i,1);run.queue.splice(run.n,0,d);run.now={};switching=true;route();switching=false;await z(120)`);
const Q0='Wat voor het huiswerk?',Q1='Ik hoop dat jij komt omdat ik wil jou zien.';
try {
  await p.theme('light');await p.size(760);await p.go('tasks');await p.wipe(rows);await ev(`window.__sim={items:[{n:0,say:{ru:'Какое домашнее задание у Милана?',en:'What is the homework for Milan?'},ex:[]},{n:1,say:{ru:'x',en:'x'},ex:[{wrong:'Ik blijf omdat ik ben ziek.',right:['Ik blijf omdat ik ziek ben.'],tr:{ru:'Я остаюсь',en:'I stay'},why:{ru:'П',en:'R'}}]}]};window.__ms=700`);
  await at('drills-mine');await pull(Q0);let t=await txt();
  chk('waiting for the meaning',t.includes('Claude переводит'),t);await p.sleep(700);t=await txt();
  chk('one sentence, no repeats',t.split('Wat voor het huiswerk?').length===2&&t.includes('Нужно сказать Какое домашнее задание у Милана?')&&!t.includes('Предложение с ошибкой'),t);
  await pic('d1-task',760);
  chk('meaning is saved',await ev(`return attempts.find(a=>a.id==='aa1').errors[0].mean.ru.startsWith('Какое')`));
  await ev(`window.__ms=300`);const n0=await ev(`return __q.length`);await ev(`click('Проверить');await z(80)`);t=await txt();
  chk('unchanged is not judged',t.includes('Вы ничего не изменили')&&await ev(`return __q.length`)===n0,t);
  await V('other');await typ('Wat doe je voor het huiswerk?');t=await txt();
  chk('judging shown',t.includes('Claude проверяет ответ'),t);await p.sleep(400);t=await txt();
  chk('correct with another meaning is not an error',t.includes('Без ошибок, но смысл другой')&&t.includes('Ваш ответ значит: Что ты делаешь')&&t.includes('Можно сказать так: Wat is het huiswerk voor Milan?')&&!t.includes('Неверно')&&!(await ev(`return !!document.querySelector('.answer>del,.answer>:not(details) del,.answer>.was,.answer>:not(details) .was')`))&&t.split('Wat doe je voor het huiswerk?').length===2,t);
  await pic('d2-other',760);
  chk('counted',await ev(`return attempts.find(a=>a.id==='aa1').errors[0].ok===1&&run.right===1`));
  chk('prompt',await ev(`const q=__q.at(-1);return q.includes('[[Wat voor het huiswerk?]]')&&q.includes('[[Wat doe je voor het huiswerk?]]')&&q.includes('<meaning>What is the homework')`));
  await sw('EN');t=await txt();
  chk('English result',t.includes('No mistakes, but another meaning')&&t.includes('Your answer means: What do you do')&&!(await cyr()).length,await cyr());
  await sw('RU');
  await next();await pull(Q1);t=await txt();
  chk('the whole sentence can be edited',t.split('wil jou zien').length===2&&await ev(`return document.querySelector('#drill').textContent`)===Q1,t);
  await pic('d3-part',760);
  await V('wrong',{fix:'Ik hoop dat jij komt omdat ik jou wil zien.'});await typ('Ik hoop dat jij komt omdat jou ik wil zien.');await p.sleep(400);t=await txt();
  chk('still wrong: own text corrected',t.includes('Ещё есть ошибка')&&t.includes('Пояснение.')&&t.includes('want ik wil jou zien')&&await ev(`return !!document.querySelector('.answer del')&&!!document.querySelector('.answer ins')`)&&await ev(`return attempts.find(a=>a.id==='aa1').errors[1].ok===0&&run.queue.at(-1).again`),t);
  await pic('d4-wrong',760);
  await next();await pull('Ik blijf omdat ik ben ziek.');
  t=await txt();
  chk('similar sentence',t.split('Ik blijf omdat ik ben ziek.').length===2,t);
  const q1=await ev(`return __q.length`);await typ('Ik blijf omdat ik ziek ben.');t=await txt();
  chk('known answer needs no request',t.includes('Верно')&&t.includes('Было')&&await ev(`return __q.length`)===q1&&await ev(`return document.querySelector('.answer .was').textContent.includes('ben ziek')`),t);
  await pic('d5-right',760);
  await next();await pull(Q1);
  await ev(`window.__bad='usage_limit'`);await typ('Ik hoop dat jij komt omdat ik jou graag wil zien.');await p.sleep(400);t=await txt();
  chk('no answer from Claude: the learner decides',t.includes('Он тоже может быть верным')&&t.includes('сравните сами')&&t.includes('Мой ответ верный'),t);
  await pic('d6-unsure',760);
  await ev(`click('Мой ответ верный');await z(200);run.queue.length=run.n;run.plan=0;switching=true;route();switching=false;await z(100)`);t=await txt();
  chk('round result',t.includes('Верно с первого раза'),t);await ev(`window.__bad=''`);
  await fresh();await ev(`window.__ms=1500`);await V('right');await typ('Welk huiswerk heeft Milan?');
  await sw('EN');t=await txt();
  chk('language switch while judging',t.includes('Claude is checking the answer'),t);await p.sleep(1600);t=await txt();
  chk('verdict after the switch',t.includes('Correct')&&t.includes('Before')&&!(await cyr()).length,t);
  await sw('RU');
  chk('counted once',await ev(`return attempts.find(a=>a.id==='aa1').errors[0].ok===1`));
  await next();await pull(Q1);
  await typ('Ik hoop dat jij komt omdat ik jou echt wil zien.');await ev(`click('Остановить');await z(200)`);t=await txt();
  chk('stop: back to editing',await ev(`return document.querySelector('#drill').textContent==='Ik hoop dat jij komt omdat ik jou echt wil zien.'&&document.querySelector('#drill').isContentEditable`)&&t.includes('Проверить'),t);
  await typ('Ik hoop dat jij komt omdat ik jou echt wil zien.');
  await at('tasks');await p.sleep(1600);
  chk('leaving: nothing counted',await ev(`return attempts.find(a=>a.id==='aa1').errors[1].ok===0`));
  await ev(`window.__ms=300`);
  // typing like a person: keys inside the sentence
  await fresh();await ev(`const e=document.querySelector('#drill');e.focus();getSelection().selectAllChildren(e)`);for(const c of 'Wat is het huiswerk voor Milan?')await p.cmd('Input.insertText',{text:c});await p.cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await p.cmd('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await p.sleep(150);t=await txt();
  chk('keyboard and Enter',t.includes('Верно')&&t.includes('Дальше'),t);
  chk('locked after the check',await ev(`return !document.querySelector('#drill').isContentEditable&&document.activeElement.textContent==='Дальше'`));
  // topic drill from the second screenshot
  await ev(`Math.random=()=>.999;location.hash='drills-volgorde';await z(300)`);for(let i=0;i<9;i++){if(await ev(`return document.querySelector('#drill')?.textContent.startsWith('Daarna wij')`))break;await ev(`const d=run.queue[run.n];run.queue=[...run.queue.slice(1),d];window.__k=1;switching=true;route();switching=false;await z(80)`)}
  t=await txt();
  chk('topic drill: the sentence once',t.split('Daarna wij gaan naar huis.').length===2&&!t.includes('Исправьте здесь'),t);
  await pic('d7-topic',760);
  await V('right');await typ('Wij gaan daarna samen naar huis.');await p.sleep(400);t=await txt();
  chk('another correct answer in a topic',t.includes('Верно')&&t.includes('Можно и так'),t);
  await p.size(320,700);await fresh();
  chk('320 fits',!await p.wide());
  await pic('d8-phone',320);await p.theme('dark');
  await pic('d9-phone-dark',320);
} catch (e) { p.stop(e); }
await p.end();

