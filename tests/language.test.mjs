// Switching the language in the middle of any work.
import { open } from './lib.mjs';
import { shim } from './stub.mjs';

const canned={scores:{adequaatheid:2,grammatica:1,spelling:1,woordgebruik:1,coherentie:1},summary:{ru:'Письмо понятное.',en:'The email is clear.'},missing:[{ru:'Спросите о домашнем задании.',en:'Ask about the homework.'}],
 errors:[{wrong:'omdat hij is ziek',options:['omdat hij ziek is','want hij is ziek','hij is namelijk ziek'],why:{ru:'После omdat глагол в конце.',en:'After omdat the verb goes last.'},tag:'порядок слов'},{wrong:'de huiswerk',options:['het huiswerk','de huiswerk'],why:{ru:'Huiswerk среднего рода.',en:'Huiswerk takes het.'},tag:'артикль'}],
 tips:[{from:'Stuur het',options:['Kunt u het sturen?','Wilt u het sturen?'],why:{ru:'Так вежливее.',en:'This is more polite.'}}],corrected:'Beste juf'};
const p = await open('language', shim + `window.__n=0;const f0=fetch;window.fetch=(u,o)=>String(u).includes('api/check')?(__n++,new Promise((r,j)=>{const t=setTimeout(()=>r(new Response(${JSON.stringify(JSON.stringify(canned))})),1500);o.signal?.addEventListener('abort',()=>{clearTimeout(t);j(Error('abort'))})})):f0(u,o)`), { ev, sleep, size, theme, go, chk, pic, txt } = p;
const sw=l=>ev(`click('${l}');await z(120)`);
try {
  await theme('light');
  await size(760,900);
  await go('task-m1');
  await ev(`type(document.querySelector('textarea'),'Milan komt niet omdat hij is ziek. Stuur het.');document.querySelector('main details').open=true;click('Проверить');await z(300)`);
  await sw('EN');let t=await txt();
  chk('check goes on after a switch',t.includes('Claude is checking')&&await ev(`return __n===1&&document.querySelector('textarea').value.startsWith('Milan komt')&&document.querySelector('main details').open`),t.slice(0,900));
  await sleep(1700);t=await txt();
  chk('result in English',t.includes('The email is clear.')&&t.includes('After omdat the verb goes last.')&&t.includes('Better ways to say it')&&t.includes('This is more polite.')&&t.includes('Ask about the homework.'),t.slice(-900));
  chk('three variants, wrong one dropped',await ev(`const l=[...document.querySelectorAll('.err')].map(e=>e.querySelectorAll('.opts li').length);return JSON.stringify(l)==='[3,1,2]'`),await ev(`return [...document.querySelectorAll('.err')].map(e=>e.innerText)`));
  await sleep(700);await ev(`scrollTo({top:500,behavior:'instant'})`);const y=await ev(`return scrollY`);
  await pic('sw-en',760);await ev(`scrollTo(0,${y})`);
  await sw('RU');t=await txt();
  chk('result in Russian, same place',t.includes('Письмо понятное.')&&t.includes('Как сказать лучше')&&!t.includes('The email')&&await ev(`return scrollY`)===y&&await ev(`return attempts.length===1&&__n===1`),[t.slice(-500),y,await ev(`return scrollY`)]);
  await go('history');await ev(`document.querySelector('main details').open=true`);
  await sw('EN');t=await txt();
  chk('history switches',t.includes('After omdat')&&t.includes('This is more polite'),t);
  await go('task-m2');
  chk('no old result on another task',await ev(`return !document.querySelector('.big')`));
  await go('task-m1');
  chk('left page forgets the result',await ev(`return !document.querySelector('.big')`));
  // leaving stops the check
  await ev(`click('Check');await z(200);location.hash='tasks';await z(1800)`);
  chk('leaving stops the check',await ev(`return attempts.length`)===1);
  // drill
  await go('drills-voegwoorden');await ev(`route();run.queue=questions(TOPICS.find(t=>t.id==='voegwoorden')).slice(0,6);run.now={};switching=true;route();switching=false`);
  await ev(`for(let i=0;i<9&&!(document.querySelector('#drill')?.value);i++){const x=run.queue[run.n];if(x.k==='g'){type(document.querySelector('#drill'),'zzz')}else for(const b of [...document.querySelectorAll('.tiles')[1].children])[...document.querySelectorAll('.tiles')[1].children][0].click();if(run.now.ok===undefined)click('Check');await z(20);click('Next');await z(20)}type(document.querySelector('#drill'),'half done')`);
  const n=await ev(`return run.n`);
  await sw('RU');
  chk('drill keeps question and typing',await ev(`return run.n===${n}&&document.querySelector('#drill').value==='half done'&&document.querySelector('h1').textContent.startsWith('Союзы')`));
  await ev(`type(document.querySelector('#drill'),run.queue[run.n].a[1]);click('Проверить');await z(50)`);t=await txt();
  chk('second variant accepted, others shown',t.includes('Верно')&&t.includes('Можно и так:'),t);
  const rr=await ev(`return run.right`);
  await sw('EN');t=await txt();
  chk('answer stays after a switch',t.includes('Correct')&&t.includes('You can also say:')&&t.includes('verb goes')&&await ev(`return run.right`)===rr,t);await sleep(300);
  await pic('sw-drill',760);
  await ev(`for(let i=0;i<30&&!document.querySelector('main .big');i++){const g=[...document.querySelectorAll('main button')].find(b=>b.textContent==='Next');if(g){g.click();await z(20);continue}const d=run.queue[run.n];if(d.k==='o'){for(const w of d.a[0].replace(/[.?!]$/,'').split(' ').slice(1))[...document.querySelectorAll('.tiles')[1].children].find(b=>b.textContent===w).click()}else type(document.querySelector('#drill'),d.a[0]);if(run.now.ok===undefined)click('Check');await z(20)}`);
  const cnt=()=>ev(`return attempts.find(a=>a.drill==='voegwoorden').n`),c1=await cnt();
  await sw('RU');
  chk('finished drill counted once',await cnt()===c1&&(await txt()).includes('Верно с первого раза'));
  // own mistakes accept every variant
  await go('drills-mine');await ev(`const k=run.queue.findIndex(d=>d.m);run.queue.unshift(...run.queue.splice(k,1));switching=true;route();switching=false;await z(100);const q=run.queue[0];type(document.querySelector('#drill'),q.a.at(-1));click('Проверить')`);
  chk('own mistake: any variant is right',(await txt()).includes('Верно'));
  await sw('EN');
  chk('own mistakes survive a switch',(await txt()).includes('My mistakes'));
  // exam check
  await ev(`setExam({ids:['m2','t1','f1','b1'],i:0,start:Date.now()-6e5,done:Date.now(),ans:{m2:{text:'Ik kan niet.'},t1:{text:'Mijn dag.'}}});location.hash='exam'`);await sleep(300);
  await ev(`click('Check the answers');await z(300)`);
  await sw('RU');await sleep(4200);
  chk('exam check goes on',await ev(`return Object.keys(exam.res||{}).length===2`));await ev(`setExam(null)`);
  for(const w of [375,320]){await size(w,800);for(const p of ['tasks','task-m1','exam','drills','drills-brief','history','errors','notes']){await go(p);await ev('route()');
  chk(w+' '+p+' switch visible',await ev(`const r=document.querySelector('#lang').getBoundingClientRect(),m=document.querySelector('main').firstChild.getBoundingClientRect();return r.width>90&&r.right<=innerWidth&&r.bottom<=m.top+1&&document.documentElement.scrollWidth<=innerWidth`))}if(w==375){await go('task-m1');await sleep(500);
  await pic('sw-phone',375)}}
} catch (e) { p.stop(e); }
await p.end();
