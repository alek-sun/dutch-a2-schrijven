// Page layout, sources, pop-ups, motion and finishing a drill.
import { open } from './lib.mjs';
import { shim, init } from './stub.mjs';

const p = await open('pages', init + shim), { cmd, ev, sleep, size, theme, go, chk, pic } = p;
try {
  await theme('light');
  for(const w of [430,390,375,360,320]){await size(w,900);
  await go('tasks');await cmd('Page.reload');await sleep(400);
  chk(w+' nav one row',await ev(`return new Set([...document.querySelectorAll('#nav a')].map(a=>a.offsetTop)).size===1&&document.documentElement.scrollWidth<=innerWidth`))}
  await size(375,900);
  await go('drills');await ev('route()');
  await pic('m-drills2',375);
  await go('tasks');await ev('route()');
  await pic('m-tasks2',375);
  await size(760,900);
  // interface: sources, motion, pop-up
  for(const [id,x] of [['m9','по образцу задания 1 из Oefenexamen A2 Schrijven 1, DUO'],['b10','InburgeringPrep'],['m1','придумано для этого приложения']]){await go('task-'+id);
  chk('source '+id,await ev(`return document.querySelector('.source').textContent`).then(t=>t.includes(x)))}
  chk('every source resolves',await ev(`return TASKS.every(t=>!t.src||SOURCES[t.src[0]]?.url.startsWith('https://')&&(!SOURCES[t.src[0]].duo||t.src[1]>0))`));
  await go('exam');
  chk('sources card',await ev(`return document.querySelector('main').innerText`).then(t=>/49 заданий/.test(t)&&/По образцу официальных: 12/.test(t)&&/сайтов: 5/.test(t)&&/Остальные 32/.test(t)));
  await go('tasks');
  chk('DUO first',await ev(`return [...document.querySelectorAll('.list a')].findIndex(a=>!a.querySelector('.tag'))===document.querySelectorAll('.list .tag').length`));
  chk('switch moves',await ev(`click('Записки');await z(400);const i=document.querySelector('.seg i').getBoundingClientRect(),b=document.querySelector('.seg [aria-pressed=true]').getBoundingClientRect();return Math.abs(i.left-b.left)<2&&document.querySelectorAll('.list a').length===12`));
  await ev(`click('Письма')`);
  await go('task-m9');const hs=await ev(`const d=document.querySelector('details'),a=[];d.querySelector('summary').click();for(let i=0;i<8;i++){a.push(Math.round(d.getBoundingClientRect().height));await z(50)}return a`);
  chk('block opens gradually',new Set(hs).size>3,hs);
  chk('pop-up opens',await ev(`document.querySelector('.sit .w').click();await z(300);const t=document.querySelector('.tip');return !t.hidden&&getComputedStyle(t).opacity==='1'`));
  chk('pop-up closes',await ev(`document.body.click();await z(400);return getComputedStyle(document.querySelector('.tip')).display==='none'`));
  await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await go('tasks');
  chk('no motion when reduced',await ev(`location.hash='exam';await new Promise(r=>setTimeout(r,30));return document.getAnimations().length===0`));
  await theme('light');
  await size(375,800);
  await go('exam');await sleep(1300);
  chk('phone bar at the bottom',await ev(`const r=document.querySelector('header').getBoundingClientRect();return Math.abs(r.bottom-innerHeight)<1&&r.height<80`));
  chk('last block above the bar',await ev(`scrollTo(0,1e6);await new Promise(r=>setTimeout(r,700));return document.querySelector('main>.v').getBoundingClientRect().bottom<=document.querySelector('header').getBoundingClientRect().top`));
  await size(760,900);
  const play=async(id,bad)=>{await go('drills-'+id);await ev('route()');return ev(`let miss=${bad};for(let i=0;i<40;i++){if(document.querySelector('main .big'))break;
   const q=document.querySelector('main .q')?.textContent;const all=TOPICS.flatMap(t=>t.rows.split('\\n')).map(parse);const inp=document.querySelector('#drill');
   if(inp){const d=inp.value?all.find(x=>x.k==='f'&&x.q===inp.value):all.find(x=>x.k==='g'&&x.q===q);inp.value=miss-->0?'zzz':d.a[0];inp.dispatchEvent(new Event('input',{bubbles:true}))}
   else{const d=all.find(x=>x.k==='o'&&x.ru===q);const ws=d.a[0].replace(/[.?!]$/,'').split(' ').slice(1);if(miss-->0)ws.reverse();for(const w of ws){[...document.querySelectorAll('.tiles')[1].children].find(b=>b.textContent===w).click()}}
   const c=[...document.querySelectorAll('main button')].find(b=>b.textContent==='Проверить');if(c)c.click();await z(10);const g=[...document.querySelectorAll('main button')].find(b=>b.textContent==='Дальше');if(!g)throw Error('stuck '+q);g.click();await z(10)}
   return document.querySelector('main').innerText.replace(/\\s+/g,' ')`)};
  const odd=await ev(`const all=TOPICS.flatMap(t=>questions(t)),ask=all.map(d=>d.q||d.a[0]),seen={};all.forEach((d,i)=>{const k=d.k+(d.k==='o'?d.ru:d.q);(seen[k]??=[]).push(i)});return [...TOPICS.filter(t=>questions(t).length!==12).map(t=>t.id),...Object.entries(seen).filter(x=>x[1].length>1).map(x=>x[0]),...all.filter(d=>!d.a.every(Boolean)||d.k==='g'&&d.q.split('___').length!==2||d.k==='f'&&(d.a.includes(d.q)||!d.why)||d.k!=='f'&&!d.ru).map(d=>d.q||d.a[0])]`);
  chk('twelve sound questions in a topic',!odd.length,odd);
  const twice=await ev(`const seen={},fill=(d,a)=>d.q.replace(/ \\([^)]*\\)$/,'').replace('___',a);TOPICS.flatMap(t=>questions(t)).forEach(d=>d.a.forEach(a=>{const s=norm(d.k==='g'?fill(d,a):a);(seen[s]??=new Set()).add(d.key)}));return Object.entries(seen).filter(x=>x[1].size>1).map(x=>x[0])`);
  chk('no sentence belongs to two questions',!twice.length,twice);
  await go('drills-volgorde');chk('a round takes six of them',await ev(`const seen=new Set();for(let i=0;i<30;i++){route();if(run.queue.length!==6||new Set(run.queue.map(d=>d.key)).size!==6)return false;run.queue.forEach(d=>seen.add(d.key))}return seen.size===12`));
  const T=await ev(`return TOPICS[5].id`);
  let r=await play(T,2);
  chk('drill with 2 slips not passed',r.includes('4 из 6')&&r.includes('Пока не засчитано')&&!await ev(`return topicDone('${T}')`),r);
  r=await play(T,1);
  chk('drill with 1 slip passed',r.includes('5 из 6')&&r.includes('Тема засчитана')&&await ev(`return topicDone('${T}')&&drillBest('${T}').n===2`),r);await sleep(1100);
  await pic('drillend',760);
  r=await play('mix',0);
  chk('mix result',r.includes('8 из 8')&&!r.includes('undefined')&&!r.includes('засчитан'),r);
  // a check through the local server
  await go('task-m8');const n=await ev(`return attempts.length`);
  r=await ev(`click('Проверить');await z(100);const e=document.querySelector('main').innerText;return e`);
  chk('empty answer message',r.includes('Сначала напишите ответ'));
  await ev(`type(document.querySelector('textarea'),'Ik geef een feest omdat ik ben jarig. Het feest is op zaterdag om 15.00 uur bij mij thuis. Kun jij komen? Neem je een salade mee?\\nGroetjes,\\nAnna');click('Проверить')`);
  for(let i=0;i<120&&!await ev(`return !!document.querySelector('main .big')||!!document.querySelector('main p.low')`);i++)await sleep(500);
  r=(await ev(`return document.querySelector('main').innerText`)).replace(/\s+/g,' ');
  chk('verdict shown',/\d+ из 10/.test(r)&&/асчитано/.test(r)&&r.indexOf('Следующее задание')<r.indexOf('Что исправить'),r.slice(-900));
  chk('saved once',await ev(`return attempts.length`)===n+1);
  chk('draft no longer open',await ev(`return !openDraft(TASK.m8)`));await sleep(1100);
  await pic('feedback',760);
  await ev(`click('Следующее задание')`);await sleep(200);
  chk('next task opens',await ev(`return /^#task-m/.test(location.hash)&&location.hash!=='#task-m8'`));
} catch (e) { p.stop(e); }
await p.end();
