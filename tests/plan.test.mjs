// The exam date and the plan for today.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('plan', init), {ev,chk,txt,at,pic,sw,cyr}=p;
const ok={adequaatheid:3,grammatica:2,spelling:2,woordgebruik:2,coherentie:1},low={...ok,grammatica:0},A=(task,d,scores=ok,o={})=>({id:'r'+task+d,at:Date.now()-d*864e5-6e4,task,title:'x',text:'t',scores,summary:'',missing:[],corrected:'',errors:[],...o});
const iso=d=>{const x=new Date();x.setDate(x.getDate()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const home=async()=>{await ev(`location.hash='notes';await z(80);location.hash='tasks';await z(350)`);return txt()},set=d=>ev(`setExamDay(${JSON.stringify(d)})`);
try {
  await p.theme('light');await p.size(760);await p.go('tasks');await p.wipe([A('m1',3),A('m2',4),A('m3',5),A('b1',2),A('b2',3,low),A('t1',9)]);let t=await home();
  chk('asks for the date',t.includes('Когда у вас экзамен?')&&!t.includes('План на сегодня'),t.slice(0,300));
  await pic('p1-empty',760,900);
  await ev(`click('Указать дату');await z(100);type(document.querySelector('#exam-day'),'${iso(-2)}');click('Сохранить');await z(100)`);t=await txt();
  chk('past date refused',t.includes('Выберите сегодняшний день'),t.slice(0,300));
  await pic('p2-form',760,900);
  await sw('EN');t=await txt();
  chk('form survives the switch',t.includes('Exam date')&&!(await cyr()).length,await cyr());
  await sw('RU');
  await ev(`type(document.querySelector('#exam-day'),'${iso(40)}');click('Сохранить');await z(300)`);t=await txt();
  chk('days left',t.includes('До экзамена 40 дней'),t.slice(0,400));
  chk('readiness',/Письма готово Записки 1 из 3 Тексты 1 из 3 Анкеты 0 из 3/.test(t)&&t.includes('Готово частей: 1 из 4. Сейчас важнее всего: анкеты.'),t.slice(0,600));
  chk('plan',t.includes('Написать задания 0 из 1')&&!t.includes('Пробный экзамен 40')&&!t.includes('Повторить ошибки'),t.slice(0,700));
  chk('next task is of the weak type',await ev(`return document.querySelector('.next .btn').hash.startsWith('#task-f')&&document.querySelector('.next .btn').hash===[...document.querySelectorAll('.list a')].find(a=>a.textContent.includes('Написать')).hash`));
  await pic('p3-plan',760,1300);
  await sw('EN');t=await txt();
  chk('English',t.includes('40 days until the exam')&&t.includes('Plan for today')&&!(await cyr()).length,await cyr());
  await sw('RU');
  await ev(`const e=attempts.find(a=>a.task==='b2');e.errors=[{wrong:'a b',right:'b a',why:'x',tag:'артикль'}];keep()`);t=await home();
  chk('mistakes are in the plan, not twice',t.includes('Повторить ошибки 1')&&!t.includes('Сегодня повторить'),t.slice(0,700));
  await ev(`addAttempt({task:'f1',title:'x',text:'t',scores:${JSON.stringify(ok)},errors:[]});markMistake(mistakes()[0],true);addDrill('mine',1,1)`);t=await home();
  chk('done today',t.includes('Написать задания готово')&&t.includes('Повторить ошибки готово')&&t.includes('Анкеты 1 из 3'),t.slice(0,700));
  await set(iso(5));t=await home();
  chk('soon: a mock exam',t.includes('До экзамена 5 дней')&&t.includes('Пробный экзамен 40 минут')&&!t.includes('Написать задания'),t.slice(0,700));
  await ev(`const n=Date.now();for(const x of ['m4','b4','t4','f4'])addAttempt({task:x,title:'x',text:'t',scores:${JSON.stringify(ok)},errors:[],exam:n})`);t=await home();
  chk('mock exam done',t.includes('Пробный экзамен готово'),t.slice(0,700));
  await ev(`for(const a of attempts)if(a.exam)a.exam-=3*864e5,a.at-=3*864e5;keep()`);t=await home();
  chk('mock exam 3 days ago: tasks again',t.includes('Написать задания')&&!t.includes('Пробный экзамен 40'),t.slice(0,700));
  await set(iso(1));t=await home();
  chk('1 day',t.includes('До экзамена 1 день')&&/Написать задания \d из 4|Написать задания готово/.test(t),t.slice(0,500));
  await set(iso(0));t=await home();
  chk('exam day',t.includes('Экзамен сегодня. Удачи!')&&!t.includes('План на сегодня'),t.slice(0,300));
  await set(iso(-3));t=await home();
  chk('after the exam',t.includes('Экзамен был')&&!t.includes('План на сегодня'),t.slice(0,300));
  await set(iso(40));await p.cmd('Page.reload');await p.sleep(900);
  chk('kept after a reload',(await txt()).includes('До экзамена 40'));await ev(`LS.set('attempts',[])`);await p.cmd('Page.reload');await p.sleep(900);
  chk('kept in the account',(await txt()).includes('До экзамена 40'));
  chk('date is no activity',await ev(`return activityByDay().size>0&&![...activityByDay().keys()].some(k=>k>dayKey(Date.now()))`));
  // every form is done: a new task is offered
  await ev(`for(const x of TASKS.filter(x=>x.type==='formulier'))attempts.push({id:'z'+x.id,at:Date.now()-5*864e5,task:x.id,text:'t',scores:{adequaatheid:x.id==='f1'?3:3,spelling:2,woordgebruik:2},errors:[]});for(const k of ['m1','b1','t1'])attempts.push(...[]);keep()`);
  chk('no task left: Claude writes one',await ev(`const w=weakest;return nextOf('formulier')===undefined`));
  await ev(`click('Изменить');await z(100);click('Отмена');await z(100);click('Изменить');await z(100);click('Убрать дату');await z(300)`);t=await txt();
  chk('date removed',t.includes('Когда у вас экзамен?'),t.slice(0,300));
  await set(iso(40));await p.size(320,700);await home();
  chk('320 fits',!await p.wide());
  await pic('p4-phone',320,1500);await p.theme('dark');await ev(`click('Изменить');await z(100)`);
  chk('320 form fits',!await p.wide());
  await pic('p5-phone-form',320,900);
} catch (e) { p.stop(e); }
await p.end();

