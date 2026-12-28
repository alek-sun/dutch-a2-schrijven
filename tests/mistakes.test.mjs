// Practising own mistakes until they are learned.
import { open, seed } from './lib.mjs';
import { shim, init } from './stub.mjs';

const p = await open('mistakes', init + shim, ''), { cmd, ev, sleep, size, theme, go, chk, pic, cyr } = p;
try {
  await theme('light');
  await size(760,900);
  await go('tasks');await sleep(400);
  await ev(`LS.set('lang','en')`);await cmd('Page.reload');await sleep(500);
  await ev(seed);
  // English texts of saved rows stay in Russian, so give the seed English reasons for this check
  await ev(`for(const a of attempts)for(const e of a.errors||[])e.why='Because.';for(const a of attempts)a.p=Date.now();keep();await sync();await new Promise(r=>setTimeout(r,300))`);await cmd('Page.reload');await sleep(700);
  // own mistakes
  const open=()=>ev(`return openMistakes().length`),total=await open();
  const run=(wrong)=>ev(`window.similarTo=async()=>new Map();attempts.forEach(a=>a.errors?.forEach(e=>e.due=0));location.hash='drills';await z(150);location.hash='drills-mine';await z(250);let miss=${wrong},seen=0;for(let i=0;i<40;i++){if(document.querySelector('main .big'))break;const inp=document.querySelector('#drill'),m=mistakes().find(x=>x.wrong===inp.value);if(!m)throw Error('no mistake '+inp.value);seen++;inp.value=miss-->0?'zzz':m.right;inp.dispatchEvent(new Event('input',{bubbles:true}));click('Check');await z(10);click('Next');await z(10)}return seen+'|'+document.querySelector('main').innerText.replace(/\\s+/g,' ')`);
  let r=await run(1);
  chk('slip is asked again',+r.split('|')[0]===Math.min(4,total)+1,r);
  chk('nothing gone after one',await open()===total);
  let rounds=1;while(await open()&&rounds<40){await run(0);rounds++}
  chk('all mistakes gone after five right answers',await open()===0,[total,rounds]);
  await go('drills');
  chk('empty state',await ev(`return document.querySelector('main').innerText.includes('All mistakes are corrected')&&!document.querySelector('a[href="#drills-mine"]')`));
  await go('drills-mine');
  chk('direct link with nothing left',await ev(`return document.querySelector('h1').textContent==='Drills'`));
  await go('errors');await ev(`document.querySelector('main details').open=true;await new Promise(r=>setTimeout(r,500))`);
  await pic('fixed',760);
  chk('corrected marks',await ev(`return document.querySelector('main').innerText.includes('✓ corrected')`),await ev(`return document.querySelector('main').innerText.slice(0,500)`));
  await sleep(700);await cmd('Page.reload');await sleep(600);
  chk('saved on the server',await ev(`return (await (await fetch('api/attempts').catch(()=>new Response('[]'))).text()).length>0&&openMistakes().length===0&&attempts.every(a=>!a.p)`));
  await ev(`attempts.unshift({id:'zz1',at:Date.now(),task:'m1',title:'x',text:'x',scores:{},errors:[{wrong:'Ik kom Morgen.',right:'Ik kom morgen.',why:'y',tag:'орфография'}],p:1});keep()`);
  chk('capital letters matter',await ev(`window.similarTo=async()=>new Map();location.hash='tasks';await z(150);location.hash='drills-mine';await z(250);const e=document.querySelector('#drill');e.textContent='Ik kom MORGEN.';e.dispatchEvent(new Event('input',{bubbles:true}));click('Check');await z(50);return /still a mistake/i.test(document.querySelector('main').innerText)`));
  // marking in English
  await ev(`__mark={...__mark,tips:[{from:'Kun jij komen?',options:['Kom je ook?'],why:{ru:'Так проще.',en:'This is simpler.'}}]}`);
  await go('task-m8');await ev(`type(document.querySelector('textarea'),'Ik geef een feest omdat ik ben jarig. Het feest is op zaterdag om 15.00 uur bij mij thuis. Kun jij komen?\\nGroetjes,\\nAnna');click('Check')`);
  for(let i=0;i<120&&!await ev(`return !!document.querySelector('main .big')||!!document.querySelector('main p.low')`);i++)await sleep(500);
    chk('English marking',await ev(`const a=attempts.find(x=>x.task==='m8'&&x.tips);return a&&a.errors.length>0&&a.errors.every(e=>TAGS.includes(e.tag)&&e.why.en&&!/[а-яё]/i.test(e.why.en)&&/[а-яё]/i.test(e.why.ru))&&a.tips.length>0&&a.tips.every(e=>e.why.en&&/[а-яё]/i.test(e.why.ru))&&!/[а-яё]/i.test(say(a.summary)+a.missing.map(say))`)&&!(await cyr()).length,await cyr());
  await ev(`location.hash='tasks';await z(200);click('RU');await z(300)`);
  chk('back to RU',await ev(`return document.title==='Письмо А2'&&document.querySelector('#nav').innerText.includes('Главная')`));
} catch (e) { p.stop(e); }
await p.end();
