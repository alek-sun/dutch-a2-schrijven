// Recorded speech: every line has a clip, and the buttons play the right ones.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { open } from './lib.mjs';
import { init } from './stub.mjs';

// Headless Chrome plays nothing without a real click, so playing is replaced by a note of what was asked for.
const p = await open('voice', init + `;window.__heard=[];HTMLMediaElement.prototype.play=function(){const el=this;return fetch(el.src).then(r=>r.arrayBuffer()).then(async b=>{__heard.push(await __name(b));if(!window.__hold)setTimeout(()=>el.dispatchEvent(new Event('ended')),10)})};HTMLMediaElement.prototype.pause=function(){this.dispatchEvent(new Event('pause'))};window.__want=[];window.__name=async b=>{const x=new Uint8Array(b);for(const k of new Set(__want)){const [f,a,n]=CLIPS[k]||[];if(n!==x.length)continue;const y=new Uint8Array(await (await fetch('audio/'+f+'.mp3')).arrayBuffer(),a,n);if(y.every((v,i)=>v===x[i]))return k}return x.length};`);
const { ev, chk, txt, at, pic, sw, cyr } = p;
const audio = new URL('../audio/', import.meta.url);
const press = (where, wait = 2500) => ev(`__heard.length=0;const b=document.querySelector(${JSON.stringify(where + ' .play')});if(!b)throw Error('no button in ${where}');b.click();for(let i=0;i<${wait / 50}&&b.matches('.on');i++)await z(50);return [__heard,b.matches('.on,.failed')]`);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]);
  // These dictionary forms were added later and have no recording yet, so their button is not shown.
  const silent = ['de appel', 'de boom', 'de brief', 'de foto', 'de plaats', 'de stoel', 'kennen', 'wachten', 'zullen'];
  const lost = await ev(`const all=[...TASKS.flatMap(t=>[t.sit,...t.points,t.model].flatMap(sentences)),...TOPICS.flatMap(questions).flatMap(d=>d.k==='g'?d.a.map(a=>d.q.replace(/ \\([^)]*\\)$/,'').replace('___',d.q.startsWith('___')?a[0].toUpperCase()+a.slice(1):a)):d.a),...bank().flatMap(d=>d.a),
    ...NOTES.filter(n=>n.rows).flatMap(n=>n.rows.split('\\n').map(r=>r.split('|')[0])),...WORDS.trim().split('\\n').map(r=>r.split('|')[1])];return [...new Set(all)].filter(x=>/\\p{L}/u.test(x)&&!CLIPS[x])`);
  chk('every line has a recording', JSON.stringify([...lost].sort()) === JSON.stringify(silent), lost);
  const clips = Object.entries(await ev(`return CLIPS`)), size = Object.fromEntries(readdirSync(audio).map(f => [f.replace('.mp3', ''), statSync(new URL(f, audio)).size]));
  chk('clips lie inside their files', clips.every(([, [f, from, n]]) => n > 1000 && from + n <= size[f]), clips.filter(([, [f, from, n]]) => !(from + n <= size[f])).slice(0, 3));
  chk('no file is left over', Object.keys(size).every(f => clips.some(([, c]) => c[0] === f)), Object.keys(size));
  // Clips start with an MP3 frame, so they were not cut in the wrong place.
  const data = Object.fromEntries(Object.keys(size).map(f => [f, readFileSync(new URL(f + '.mp3', audio))]));
  chk('clips start with a frame', clips.every(([, [f, from]]) => data[f][from] === 0xff && (data[f][from + 1] & 0xe0) === 0xe0));
  const long = await ev(`const c=new OfflineAudioContext(1,1,24000),out=[];for(const t of ['Hij is ziek.','het adres']){const [f,a,n]=CLIPS[t]||[];if(!f)continue;const b=await c.decodeAudioData((await (await fetch('audio/'+f+'.mp3')).arrayBuffer()).slice(a,a+n));out.push(b.duration)}return out`);
  chk('the browser can decode them', long.length > 0 && long.every(s => s > .3 && s < 6), long);

  await at('task-m1');
  await ev(`const t=TASK.m1;window.__want=[t.sit,...t.points,t.model].flatMap(sentences)`);
  let want = await ev(`const t=TASK.m1;return [t.sit,...t.points].flatMap(sentences)`), [heard, bad] = await press('.sit', 9000);
  chk('a task is read sentence by sentence', JSON.stringify(heard) === JSON.stringify(want) && !bad, [heard, want]);
  await pic('task', 760);
  await ev(`window.__hold=1;const b=document.querySelector('.sit .play');b.click();await z(200);window.__a=b.textContent;b.click();await z(100);window.__b=b.textContent;window.__hold=0`);
  chk('a second press stops it', await ev(`return __a==='Остановить'&&__b==='Послушать'&&__heard.length>0`), await ev(`return [__a,__b,__heard]`));
  await ev(`[...document.querySelectorAll('main .w')].find(w=>w.textContent==='ziek').click();window.__want=['ziek'];await z(80)`);
  [heard] = await press('.tip'); chk('a word is read in its pop-up', heard[0] === 'ziek', heard);
  await at('task-m1-again'); chk('no reading without help', await ev(`return !document.querySelector('main .play')`));
  await at('words'); await ev(`window.__want=['ziek']`); [heard] = await press('.word'); chk('the word list reads too', heard[0] === 'ziek', heard);
  await at('notes'); chk('the cheat sheet has a button in every row', await ev(`return [...document.querySelectorAll('.pairs dt')].every(d=>d.querySelector('.play'))`)); await pic('notes', 760);

  await ev(`Math.random=()=>.999`); await at('drills-werkwoord');
  chk('the answer cannot be heard in advance', await ev(`return !document.querySelector('main .play')`));
  const right = await ev(`const d=run.queue[0];type(document.querySelector('#drill'),d.a[0]);click('Проверить');await z(80);const s=d.k==='g'?d.q.replace(/ \\([^)]*\\)$/,'').replace('___',d.a[0]):d.a[0];window.__want=[s];return s`);
  [heard] = await press('.answer'); chk('the right sentence is read after the answer', heard[0] === right, [heard, right]); await pic('drill', 760);
  await ev(`click('Дальше');await z(80)`); chk('the next question is silent again', await ev(`return !document.querySelector('main .play')`));

  await at('exam'); await ev(`click('Начать экзамен');await z(200)`); chk('no reading in the mock exam', await ev(`return !document.querySelector('main .play')`)); await ev(`setExam(null)`);
  await at('task-m1'); await ev(`const f=window.fetch;window.fetch=(u,o)=>/audio/.test(u)?Promise.resolve(new Response('',{status:404})):f(u,o)`);
  await at('task-m3'); await ev(`document.querySelector('.sit .play').click();await z(200)`);
  chk('a missing file is explained', await ev(`const b=document.querySelector('.sit .play');return b.matches('.failed')&&b.nextElementSibling?.textContent.includes('server.py')&&b.nextElementSibling.getBoundingClientRect().height>0`)); await pic('failed', 760);
  await ev(`document.querySelector('.sit .play').click();await z(200)`); chk('the message is not repeated', await ev(`return document.querySelectorAll('.nosound').length===1`));
  await p.size(375); await at('task-m2'); chk('fits a phone', !await p.wide()); await pic('phone', 375);
  await sw('EN'); chk('English', (await txt()).includes('Listen') && !(await cyr()).length, await cyr());
} catch (e) { p.stop(e); }
await p.end();
