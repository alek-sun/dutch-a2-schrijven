// The version on claude.ai: reading a long history, saving, moving the history by file.
import { open } from './lib.mjs';
import { cloud } from './cloud.mjs';

const p = await open('cloud', cloud), { cmd, ev, sleep, chk, txt, at } = p, now = Date.now();
const fill = n => ev(`__db.clear();for(let i=0;i<${n};i++){const id='r'+i;__db.set(id,{id,at:${now}-Math.floor(i/7)*1000,task:'m'+(1+i%5),title:'x',text:'t'+i,errors:[]})}sessionStorage.setItem('db',JSON.stringify([...__db]));localStorage.removeItem('schrijven.attempts')`);
const load = async () => { await cmd('Page.reload'); await sleep(900); };
try {
  await p.size(760); await p.go('history'); await sleep(400);
  chk('empty account, no warning', await ev(`return !!log&&!attempts.length&&document.querySelector('#note').hidden`));
  // 700 rows with equal times at the border of a reading
  for (const n of [299, 300, 301, 700]) { await fill(n); await load(); const r = await ev(`return {n:attempts.length,unique:new Set(attempts.map(a=>a.id)).size,reads:__reads}`); chk(`${n} rows are all read`, r.n === n && r.unique === n && r.reads <= 4, r); }
  await ev(`click('Скачать историю');await z(100)`); chk('file through claude.ai', await ev(`const f=__saved[0];return f.filename.endsWith('.json')&&JSON.parse(f.data).rows.length===700`));
  await ev(`window.__refuse='declined';click('Скачать историю');await z(100)`); chk('declined: silence', !(await txt()).includes('не получилось'));
  await ev(`window.__refuse='unavailable';click('Скачать историю');await z(100)`); chk('impossible: told', (await txt()).includes('Здесь файл сохранить не получилось'));
  // a row that was deleted on another device disappears here
  await ev(`__db.delete('r5');sessionStorage.setItem('db',JSON.stringify([...__db]))`); await load(); chk('deleted elsewhere, gone here', await ev(`return attempts.length===699&&!attempts.some(a=>a.id==='r5')`));
  await at('task-m1'); await ev(`document.querySelector('.sit .w').click();await z(200)`); chk('a word is saved in the account', await ev(`return [...__db.values()].filter(r=>r.word).length===1`));
  await ev(`dropAttempt(myWords()[0].id);await z(100)`); chk('and removed from it', await ev(`return ![...__db.values()].some(r=>r.word)`));
  await ev(`const w={nl:'x',q:'',a:'x',tr:{ru:'х',en:'x'},info:''};addWord(w);dropAttempt(wordId('x'));addWord(w);await z(300)`); chk('added, removed, added quickly', await ev(`return !!__db.get(wordId('x'))&&!gone.length&&!attempts.some(a=>a.p)`));
} catch (e) { p.stop(e); }
await p.end();
