// The home page, progress, calendar and saved rows.
import { open, seed } from './lib.mjs';
import { shim } from './stub.mjs';

const p = await open('home', shim), { cmd, ev, sleep, size, theme, go, chk, pic, wide } = p;
try {
  await theme('light');
  await size(760,900);
  await go('tasks');await sleep(400);
  chk('empty start',await ev(`return document.querySelector('main').innerText.includes('Курс пройден на 0%')&&nextStep().go==='Начать'`),await ev(`return document.querySelector('main').innerText.slice(0,300)`));
  await pic('empty',760);
  await ev(seed);await cmd('Page.reload');await sleep(700);
  const txt=await ev(`return document.querySelector('main').innerText`);
  chk('14 of 58',txt.includes('Курс пройден на 24%')&&txt.includes('14 из 58'),txt.slice(0,500));
  chk('streak',/\d+ д\S+ подряд/.test(txt));
  for(const [w,n] of [[760,'d'],[375,'m'],[320,'s']]){await size(w,900);for(const p of ['tasks','task-m1','exam','drills','history','errors','notes']){await go(p);
  chk(w+' '+p+' no overflow',!await wide());if(n!='s'){await sleep(1300);
  await pic(n+'-'+p,w)}}
  await go('tasks');await ev('route();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,50))))/*two frames*/');
  chk(w+' nav rows',await ev(`return new Set([...document.querySelectorAll('#nav a')].map(a=>a.offsetTop)).size===1`));
  chk(w+' calendar fits',await ev(`const c=document.querySelector('.cal'),r=c.closest('.card').getBoundingClientRect();return [...c.querySelectorAll('button')].every(b=>b.getBoundingClientRect().right<=r.right-10)`),await ev(`const c=document.querySelector('.cal'),r=c.closest('.card').getBoundingClientRect(),b=[...c.querySelectorAll('button')].map(b=>b.getBoundingClientRect().right);return {inner:innerWidth,client:document.documentElement.clientWidth,card:r.right,max:Math.max(...b),n:b.length,css:c.style.cssText,cls:c.className,box:[c.parentNode.scrollLeft,c.parentNode.scrollWidth,c.parentNode.clientWidth]}`))}
  await size(760,900);
  await theme('dark');
  await go('tasks');await ev('route()');
  await pic('dark',760);
  await theme('light');await sleep(400);
  chk('DUO tag colour',await ev(`const t=document.querySelector('.list .tag');return getComputedStyle(t).color===getComputedStyle(document.querySelector('#nav [aria-current]')).color`));
  // calendar
  chk('day click',await ev(`const b=[...document.querySelectorAll('.cal button')].at(-1);b.click();return document.querySelector('.card [role=status]').textContent===b.getAttribute('aria-label')`));
  chk('arrows',await ev(`const b=[...document.querySelectorAll('.cal button')];b.at(-1).focus();document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));return document.activeElement===b.at(-8)`));
  chk('last cell is today',await ev(`return [...document.querySelectorAll('.cal button')].at(-1).getAttribute('aria-label').startsWith(when(Date.now()))`));
  // draft -> continue
  await go('task-m7');await ev(`type(document.querySelector('textarea'),'Beste Anna')`);
  await go('tasks');
  chk('draft offered',await ev(`return nextStep().go==='Продолжить'&&nextStep().href==='#task-m7'&&document.querySelector('.go').getAttribute('href')==='#task-m7'`));
  // marked answer
  await go('task-m7');const before=await ev(`return attempts.length`);
  const mark=ok=>`const f0=window.f0||(window.f0=fetch);const t=TASK.m7;window.fetch=(u,o)=>String(u).includes('check')?Promise.resolve(new Response(JSON.stringify({ok:1}))):f0(u,o);window.checkWriting=0;`;
  await ev(`const t=TASK.m7;record(t,'Beste Anna',{scores:Object.fromEntries(keysOf(t).map(k=>[k,BASE[k]])),errors:[],missing:[]});route()`);
  chk('draft equal to answer not offered',await ev(`return !openDraft(TASK.m7)&&taskState(TASK.m7).kind==='done'`));
  await ev(`record(TASK.m7,'x',{scores:Object.fromEntries(keysOf(TASK.m7).map(k=>[k,0])),errors:[],missing:[]})`);
  chk('later worse answer keeps it passed',await ev(`return taskState(TASK.m7).kind==='done'`));
  chk('unmarked not passed',await ev(`record(TASK.m8,'tekst');return taskState(TASK.m8).kind==='retry'&&taskState(TASK.m8).text==='без оценки'`));
  // drill to the end
  await ev(`addDrill('order',2,6);addDrill('order',5,6);addDrill('order',1,6)`).catch(()=>{});
  chk('drill row merged',await ev(`const r=attempts.filter(a=>a.drill==='order'&&dayKey(a.at)===dayKey(Date.now())&&a.id.startsWith('d2'));return r.length===1&&r[0].n===3&&r[0].right===5`));
  await sleep(500);
  chk('ids valid and synced',await ev(`return attempts.every(a=>/^[a-z0-9]{1,40}$/.test(a.id)&&!a.p)&&TOPICS.every(t=>/^[a-z0-9]+$/.test(t.id))`));
  // running exam
  await ev(`localStorage.setItem('schrijven.exam',JSON.stringify({ids:['m2','t1','f1','b1'],i:0,start:Date.now()-6e5,ans:{}}))`);await cmd('Page.reload');await sleep(500);
  chk('exam offered',await ev(`return nextStep().over==='Экзамен идёт'`));
  await go('exam');
  await pic('examrun',760);
  await ev(`setExam({...exam,done:Date.now()});location.hash='tasks'`);await sleep(300);
  chk('exam result offered',await ev(`return nextStep().over==='Экзамен закончен'`));await ev(`setExam(null)`);
  chk('tabs in answers',await ev(`location.hash='errors';await new Promise(r=>setTimeout(r,200));return document.querySelector('#nav [aria-current=page]').textContent==='Ответы'&&document.querySelector('.seg [aria-current=page]').textContent==='Ошибки'`));
} catch (e) { p.stop(e); }
await p.end();
