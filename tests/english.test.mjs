// The whole interface in English.
import { open, seed } from './lib.mjs';
import { shim } from './stub.mjs';

const p = await open('english', shim + `Object.defineProperty(navigator,'languages',{get:()=>window.name==='ru'?['ru-RU']:['nl-NL','en-US']});`, ''), { cmd, ev, sleep, size, theme, go, chk, pic, cyr } = p;
try {
  await theme('light');
  await size(760,900);
  await go('tasks');await sleep(400);
  chk('first visit, non-Russian browser: en',await ev(`return lang==='en'&&document.documentElement.lang==='en'&&document.title==='Schrijven A2'`),await ev(`return __e`));
  chk('no Russian on empty home',!(await cyr()).length,await cyr());
  await ev(`window.name='ru';localStorage.removeItem('schrijven.lang')`);await cmd('Page.reload');await sleep(500);
  chk('first visit, Russian browser: ru',await ev(`return lang==='ru'`));await ev(`window.name=''`);
  await ev(`LS.set('lang','ru')`);await cmd('Page.reload');await sleep(500);
  chk('switch to EN',await ev(`click('EN');await z(300);return lang==='en'&&LS.get('lang')==='en'&&document.querySelector('#nav').innerText.includes('Home')`));
  await cmd('Page.reload');await sleep(500);
  chk('choice kept',await ev(`return lang==='en'`));
  await ev(seed);
  // English texts of saved rows stay in Russian, so give the seed English reasons for this check
  await ev(`for(const a of attempts)for(const e of a.errors||[])e.why='Because.';for(const a of attempts)a.p=Date.now();keep();await sync();await new Promise(r=>setTimeout(r,300))`);await cmd('Page.reload');await sleep(700);
  for(const [w] of [[760],[375],[320]]){await size(w,900);for(const p of ['tasks','task-m1','task-f1','exam','drills','drills-mix','drills-mine','history','errors','notes']){await go(p);await ev(`route()`);const c=await cyr();
  chk(w+' en '+p,!c.length&&!await ev(`return document.documentElement.scrollWidth>innerWidth||/undefined|null|\\{\\}/.test(document.querySelector('main').innerText)`),c);if(w==760||w==375)if(['tasks','task-m1','drills','errors'].includes(p)){await sleep(1200);
  await pic('e'+w+'-'+p,w)}}}
  await size(760,900);
  let bad=[];for(const id of await ev(`return TASKS.map(t=>t.id)`)){const c=await ev(`location.hash='task-${id}';await new Promise(r=>setTimeout(r,20));for(const d of document.querySelectorAll('details'))d.open=true;return [...document.querySelectorAll('main *')].filter(e=>!e.children.length&&/[а-яё]|undefined/i.test(e.textContent)).map(e=>e.textContent)`);if(c.length)bad.push([id,c[0]])}
  chk('all 49 tasks in English',!bad.length,bad);
  bad=await ev(`location.hash='task-m9';await z(200);const out=[];for(const id of TASKS.map(t=>t.id)){location.hash='task-'+id;await z(15);for(const w of document.querySelectorAll('main .w')){w.click();const t=document.querySelector('.tip');if(!t||t.hidden||/[а-яё]|undefined/i.test(t.innerText)||t.innerText.split('\\n').filter(Boolean).length<2)out.push(id+':'+w.textContent);}document.body.click()}return out`);
  chk('every pop-up in English',!bad.length,bad.slice(0,10));
  bad=await ev(`return TOPICS.flatMap(t=>questions(t)).filter(d=>/[а-яё]|undefined/i.test(JSON.stringify(d))||!(d.ru||d.why)).map(d=>JSON.stringify(d))`);
  chk('drill questions',!bad.length,bad);
} catch (e) { p.stop(e); }
await p.end();
