// The history as a file: download, upload, joining two histories, damaged files.
import { open } from './lib.mjs';
import { init, TASKR } from './stub.mjs';

const p = await open('transfer', init), { ev, chk, txt, at, pic, sw, cyr } = p;
const day = 864e5, now = Date.now(), scores = { adequaatheid: 3, grammatica: 1, spelling: 2, woordgebruik: 1, coherentie: 1 };
const E = (o = {}) => ({ wrong: 'Op dit dag', right: 'Op deze dag', why: { ru: 'Правило', en: 'Rule' }, tag: 'местоимение', ...o });
const A = (id, d, o = {}) => ({ id, at: now - d * day, task: 'm8', title: 'x', text: 'Op dit dag.', scores, summary: '', missing: [], corrected: '', errors: [E()], tips: [], ...o });
const W = o => ({ id: 'w1', at: now - day, word: { nl: 'ziek', q: 'Milan is ___.', a: 'ziek', tr: { ru: 'болен', en: 'ill' }, info: '', ok: 0, due: 0, t: 1, ...o } });
const upload = data => ev(`const i=document.querySelector('.moved input'),d=new DataTransfer();d.items.add(new File([${JSON.stringify(typeof data === 'string' ? data : JSON.stringify(data))}],'h.json'));i.files=d.files;i.dispatchEvent(new Event('change'));await z(500);return document.querySelector('.moved').innerText.replace(/\\s+/g,' ')`);
const file = rows => ({ kind: 'schrijven-a2', version: 1, rows });
const server = () => ev(`for(let i=0;i<80&&(syncing||gone.length||attempts.some(a=>a.p));i++)await z(30);return Object.values(await (await fetch('api/attempts')).json())`);
const download = () => ev(`let blob;const c=URL.createObjectURL,k=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{blob=b;return c.call(URL,b)};let name;HTMLAnchorElement.prototype.click=function(){name=this.download};click('Скачать историю');await z(100);URL.createObjectURL=c;HTMLAnchorElement.prototype.click=k;return {name,data:JSON.parse(await blob.text())}`);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]); await at('history');
  let t = await txt(); chk('an empty history can only be uploaded', t.includes('Загрузить историю') && !t.includes('Скачать историю'), t); await pic('empty', 760);
  // a task by Claude and its answer come from the app itself
  await p.wipe([A('a1', 3), A('a2', 2, { task: 'm1', text: 'Tekst', errors: [E({ ok: 2, due: now + day, t: 500 })] }), { id: 'd20260101volgorde', at: now - 5 * day, drill: 'volgorde', n: 2, right: 4, total: 8 }, W()]);
  await ev(`setExamDay('${new Date(now + 30 * day).toISOString().slice(0, 10)}');const c=addTask(await newTask('briefje',[]));addAttempt({task:c.id,title:c.title,text:'Hoi'});await z(100)`);
  await server(); await at('tasks'); await at('history');
  const f = await download(); chk('file with everything', /^schrijven-a2-\d{4}-\d\d-\d\d\.json$/.test(f.name) && f.data.rows.length === 7 && f.data.rows.every(r => !('p' in r)), f);
  chk('every own row is accepted', await ev(`return ${JSON.stringify(f.data.rows)}.every(goodRow)`));
  let r = await upload(f.data); chk('the same file changes nothing', r.includes('здесь уже есть'), r); await pic('same', 760);
  await p.wipe([]); await ev(`gone=[]`); await at('tasks'); await at('history'); r = await upload(f.data);
  chk('all rows come back', r.includes('Новых записей: 7, обновлено: 0.'), r); const back = await server();
  const plain = x => JSON.stringify([...x].sort((a, b) => a.id < b.id ? -1 : 1).map(x => Object.fromEntries(Object.entries(x).sort())));
  chk('nothing is lost on the way', plain(back) === plain(f.data.rows), [back.length, f.data.rows.length]);
  t = await txt(); chk('answers are on the page at once', t.includes('Приглашение на праздник') && t.includes('Потерянные ключи'), t.slice(0, 500));
  chk('exam date and words too', await ev(`return daysLeft()>=29&&myWords().length===1`));
  // two histories with separate progress
  await p.wipe([A('a1', 3, { errors: [E({ ok: 1, due: now + day, t: 100 })] }), A('own', 1), { id: 'd20260101volgorde', at: now - 5 * day, drill: 'volgorde', n: 3, right: 6, total: 8 }, W({ ok: 3, due: now + 7 * day, t: 900 }), { id: 'plan', at: now, date: '2030-01-01', t: 50 }]);
  await at('tasks'); await at('history');
  r = await upload(file([A('a1', 3, { errors: [E({ ok: 0, due: 0, t: 200, say: { ru: 'с', en: 's' } })] }), A('other', 2), { id: 'd20260101volgorde', at: now - 5 * day, drill: 'volgorde', n: 2, right: 7, total: 8 }, W({ ok: 1, due: now + day, t: 300 }), { id: 'plan', at: now, date: '2031-02-02', t: 60 }]));
  chk('joined', r.includes('Новых записей: 1, обновлено: 3.'), r); const g = id => ev(`const {p,...r}=attempts.find(a=>a.id==='${id}');return r`);
  let x = (await g('a1')).errors[0]; chk('the later repetition counts', x.ok === 0 && x.t === 200 && x.say.ru === 'с', x);
  x = await g('d20260101volgorde'); chk('best drill result, larger count', x.n === 3 && x.right === 7, x);
  x = await g('w1'); chk('older progress of a word is ignored', x.word.ok === 3 && x.word.t === 900, x);
  chk('later exam date', (await g('plan')).date === '2031-02-02'); chk('own answers stay', !!(await g('own')) && !!(await g('other')));
  chk('order by time', await ev(`return attempts.every((a,i)=>!i||attempts[i-1].at>=a.at)`));
  // a deleted answer comes back from the backup, also when the deletion is not saved yet
  await ev(`dropAttempt('own')`); await upload(file([A('own', 1)])); chk('deleted answer restored', (await server()).some(a => a.id === 'own') && await ev(`return !gone.length`));
  // files that are damaged or not ours
  const before = await ev(`return attempts.length`);
  for (const [name, data] of [['text', 'hello'], ['another json', '{"rows":[]}'], ['no rows', '{"kind":"schrijven-a2"}']]) { r = await upload(data); chk('refused: ' + name, r.includes('Это не файл истории') && await ev(`return attempts.length`) === before, r); }
  const good = JSON.parse(await ev(`return JSON.stringify(attempts.find(a=>a.made)||{})`)), made = f.data.rows.find(a => a.made);
  const bad = [null, 5, { id: 'x' }, A('Bad-Id', 1), A('b1', 1, { at: 'x' }), A('b2', 1, { errors: [{ wrong: 5 }] }), A('b3', 1, { scores: { adequaatheid: 9 } }), A('b4', 1, { errors: 'x' }), A('b5', 1, { text: 7 }), A('b6', 1, { summary: { ru: {} } }), A('b7', 1, { tips: [{ from: 'x', right: 'y' }] }),
    { id: 'plan', at: 1, date: 'zzz' }, { id: 'd1', at: 1, drill: 'x', n: 1, right: 1, total: 0 }, { ...made, id: 'm1' }, { ...made, id: 'cbadbadbad', made: { ...made.made, tr: {} } }, { id: 'w2', at: 1, word: { nl: 'x' } }, A('b8', 1, { text: 'x'.repeat(95000) })];
  r = await upload(file([...bad, A('fine', 0.5)])); chk('damaged rows are left out, the good one is taken', r.includes('Новых записей: 1') && r.includes(`Повреждённых записей пропущено: ${bad.length}.`) && await ev(`return TASK.m1.title==='Больной ребёнок'`), r); await pic('bad', 760);
  r = await upload(file([A('html', 0.1, { text: '<img src=x onerror=__e.push(1)>' })])); chk('text stays text', await ev(`return !document.querySelector('main img')`));
  for (const x of ['tasks', 'history', 'errors', 'words', 'drills', 'exam']) { await at(x); chk('page works after the uploads: ' + x, (await txt()).length > 50); }
  await at('history'); chk('the message is gone after leaving', !(await txt()).includes('Готово.')); await upload(file([A('late', 0.2)]));
  await sw('EN'); t = await txt(); chk('English', t.includes('Move and back up') && t.includes('Done. New entries: 1, updated: 0.') && !(await ev(`return document.querySelector('.moved').innerText`)).match(/[а-яё]/i), t);
  await p.size(320, 800); chk('320 fits', !await p.wide()); await pic('phone', 320); await p.theme('dark'); await pic('phone-dark', 320);
} catch (e) { p.stop(e); }
await p.end();
