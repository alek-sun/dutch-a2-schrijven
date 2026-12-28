// Returning to a list, page titles, focus after a check, marks of an unchanged text, long histories, dates, tiles and recordings by parts.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('comfort', init), { ev, chk, txt, at, pic, sw } = p;
const near = (a, b) => Math.abs(a - b) < 3;
const answer = (id, n, year) => ({ id, at: new Date(year, 5, 1, 12, n).getTime(), task: 'm1', text: 'Tekst ' + id, scores: { adequaatheid: 2, grammatica: 1, spelling: 1, woordgebruik: 1, coherentie: 1 }, errors: [{ wrong: 'fout', right: 'goed', why: 'Правило', tag: 'артикль' }] });
try {
  await p.theme('light'); await p.size(375); await p.go('tasks'); await p.wipe([]);
  const y = await ev(`scrollTo({top:1500,behavior:'instant'});await z(50);const y=scrollY;[...document.querySelectorAll('.list a')].at(-3).click();await z(300);return y`);
  chk('a task opens at the top', await ev(`return scrollY`) === 0);
  await ev(`document.querySelector('.back').click();await z(400)`); let now = await ev(`return scrollY`); chk('the link back returns to the same place', y > 1000 && near(now, y), [y, now]);
  await ev(`[...document.querySelectorAll('.list a')].at(-3).click();await z(300);history.back();await z(500)`); now = await ev(`return scrollY`); chk('the Back button too', near(now, y), [y, now]);
  await ev(`[...document.querySelectorAll('.list a')].at(-3).click();await z(300);document.querySelector('#nav a').click();await z(300)`); chk('the menu opens the top', await ev(`return scrollY`) === 0);

  const titles = []; for (const x of ['tasks', 'task-m1', 'exam', 'drills-volgorde']) { await at(x); titles.push(await ev(`return document.title`)); }
  chk('pages have their own titles', titles[0] === 'Письмо А2' && titles[1] === 'Больной ребёнок · Письмо А2' && new Set(titles).size === 4, titles);
  await at('task-m1'); await sw('EN'); chk('the title follows the language', await ev(`return document.title.endsWith(' · Schrijven A2')`)); await sw('RU');

  await ev(`type(document.querySelector('main textarea'),'Ik kwijt sleutels.');const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Проверить');b.focus();b.click();await z(700)`);
  chk('focus goes to the verdict', await ev(`return document.activeElement.closest('.verdict')&&/асчитано/.test(document.activeElement.textContent)`));
  await ev(`window.__n=__q.length;click('Исправить текст');await z(100);click('Проверить');await z(300)`);
  chk('an unchanged text is not marked again', await ev(`return __q.length===__n&&attempts.length===1`) && (await txt()).includes('Текст не изменился') && (await txt()).includes('8 из 10'));
  await ev(`type(document.querySelector('main textarea'),'Ik ben mijn sleutels kwijt.');click('Проверить');await z(700)`);
  chk('a changed text is marked', await ev(`return __q.length===__n+1&&attempts.length===2`) && !(await txt()).includes('Текст не изменился'));
  await at('task-m1-again'); await ev(`type(document.querySelector('main textarea'),'Ik ben mijn sleutels kwijt.');click('Проверить');await z(700)`);
  chk('the same text from memory is a new answer', await ev(`return attempts.length===3`));
  await ev(`click('Исправить текст');await z(100);click('Проверить');await z(300)`); chk('but only once', await ev(`return attempts.length===3`));
  await ev(`window.__bad='usage_limit';type(document.querySelector('main textarea'),'Iets anders.');const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Проверить');b.focus();b.click();await z(700);window.__bad=''`);
  chk('after a failure the focus is on the button', await ev(`return document.activeElement.textContent==='Проверить'`));

  chk('words are buttons', await ev(`location.hash='task-m1';await z(300);return [...document.querySelectorAll('main .w')].every(w=>w.getAttribute('role')==='button')`));
  await at('notes'); const names = await ev(`return [...document.querySelectorAll('.play')].map(b=>b.getAttribute('aria-label'))`);
  chk('every sound button has its own name', new Set(names).size === names.length && names[0] === 'Послушать: Geachte heer, mevrouw,', names.slice(0, 3));
  chk('sound buttons are easy to hit', await ev(`const b=document.querySelector('.play.bare'),r=b.getBoundingClientRect(),hit=(x,y)=>document.elementFromPoint(x,y)===b;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;return hit(x-20,y)&&hit(x+20,y)&&hit(x,y-20)&&hit(x,y+20)`));
  const lum = `const L=c=>{const f=c.match(/[\\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};`;
  for (const t of ['light', 'dark']) { await p.theme(t); await at('task-f1'); const r = await ev(`await z(300);${lum}const a=L(getComputedStyle(document.querySelector('main input')).borderBottomColor),b=L(getComputedStyle(document.querySelector('.card')).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)`); chk('fields are visible: ' + t, r >= 3, r); await pic('form-' + t, 375); }
  await p.theme('light');
  for (const l of ['RU', 'EN']) { await sw(l); for (const w of [375, 320]) { await p.size(w); for (const x of ['tasks', 'drills', 'notes']) { await at(x); const r = await ev(`const a=[...document.querySelectorAll('#nav a')].map(a=>{const r=document.createRange();r.selectNodeContents(a);return r.getBoundingClientRect()});return {size:getComputedStyle(document.querySelector('#nav a')).fontSize,ok:a.every((r,i)=>r.left>=0&&r.right<=innerWidth&&(!i||r.left>a[i-1].right))}`); if (r.size !== '12px' || !r.ok || await p.wide()) chk(`menu labels ${l} ${w} ${x}`, false, r); } } }
  chk('menu labels checked', true); await sw('RU');

  const year = new Date().getFullYear(); await p.wipe([answer('new1', 2, year), answer('old1', 1, year - 2)]); await at('history');
  const rows = await ev(`return [...document.querySelectorAll('main .list summary')].map(s=>s.innerText)`); chk('another year is named', !rows[0].includes(year) && rows[1].includes(year - 2), rows);
  chk('marks are built on opening', await ev(`const d=document.querySelector('main .list details'),n=d.querySelectorAll('.verdict').length;d.querySelector('summary').click();return n===0&&d.querySelectorAll('.verdict').length===1&&d.querySelectorAll('.err').length===1`));
  await sw('EN'); chk('an open row stays open in the other language', await ev(`const d=document.querySelector('main .list details');return d.open&&d.querySelectorAll('.verdict').length===1&&d.textContent.includes('What to correct')||[d.open,d.textContent]`) === true); await sw('RU');

  await p.size(760); await at('drills-volgorde'); await ev(`run.queue=questions(TOPICS.find(t=>t.id==='volgorde')).slice(0,6);run.now={};switching=true;route();switching=false;await z(100)`);
  chk('tiles do not give the last word away', await ev(`const t=[...document.querySelectorAll('.tiles button')].map(b=>b.textContent);return t.length>3&&t.every(x=>!/[.?!]$/.test(x))&&document.querySelector('.slot .end').textContent==='.'`)); await pic('tiles', 760);
  await ev(`const w=run.queue[run.n].a[0].replace(/[.?!]$/,'').split(' ').slice(1);for(const x of w)[...document.querySelectorAll('.tiles')[1].children].find(b=>b.textContent===x).click();click('Проверить');await z(100)`);
  chk('a built sentence is right', (await txt()).includes('Верно'));

  const part = await ev(`const [f,a,n]=CLIPS['Hij is ziek.'],u='audio/'+f+'.mp3',all=new Uint8Array(await (await fetch(u)).arrayBuffer()),r=await fetch(u,{headers:{Range:'bytes='+a+'-'+(a+n-1)}}),b=new Uint8Array(await r.arrayBuffer());const odd=[];for(const x of ['bytes=5-1','bytes=99999999-999999999','bytes=x']){const q=await fetch(u,{headers:{Range:x}});odd.push(q.status,(await q.arrayBuffer()).byteLength===all.length)}return {status:r.status,range:r.headers.get('Content-Range'),same:b.length===n&&b.every((v,i)=>v===all[a+i]),odd}`);
  chk('the server sends one recording', part.status === 206 && part.same && /^bytes \d+-\d+\/\d+$/.test(part.range), part); chk('a strange range gives the whole file', part.odd.every(x => x === 200 || x === true), part.odd);
} catch (e) { p.stop(e); }
await p.end();
