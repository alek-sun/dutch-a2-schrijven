// A letter step by step.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const reply = { done: 'yes', note: { ru: '', en: '' }, errors: [], better: '' };
const p = await open('steps', init + `{const f=window.fetch;window.__step=${JSON.stringify(reply)};window.fetch=(u,o)=>{if(!String(u).includes('api/check')||!JSON.parse(o.body).prompt.startsWith('You help a learner'))return f(u,o);const keep=__mark;window.__mark=__step;const r=f(u,o);window.__mark=keep;return r}}`), { ev, chk, txt, at, pic, sw, cyr } = p;
const write = v => ev(`type(document.querySelector('#step'),${JSON.stringify(v)})`), press = (t, ms = 150) => ev(`click('${t}');await z(${ms})`), gives = o => ev(`window.__step=${JSON.stringify({ ...reply, ...o })}`);
const main = () => ev(`return document.querySelector('main .go').textContent`);
try {
  await p.theme('light'); await p.size(760); await p.go('tasks'); await p.wipe([]); await ev(`window.__ms=250`);
  await at('task-f1'); chk('not offered for a form', !(await txt()).includes('по шагам')); await at('task-f1-steps'); chk('a form opens as usual', await ev(`return !!document.querySelector('.fields')`));
  await at('task-m1'); await ev(`document.querySelector('a[href="#task-m1-steps"]').click();await z(400)`); let t = await txt();
  chk('first step', t.includes('Шаг 1 из 5') && t.includes('Приветствие') && !t.includes('Уже написано'), t); await pic('first', 760);
  await press('Дальше'); chk('an empty part is not skipped', (await txt()).includes('Сначала напишите эту часть') && (await txt()).includes('Шаг 1 из 5'));
  await gives({ done: 'yes', errors: [{ wrong: 'beste', options: ['Beste'], why: { ru: 'С большой буквы.', en: 'With a capital.' } }] });
  await write('beste mevrouw Bakker,'); await press('Проверить', 80); chk('busy', (await txt()).includes('Claude проверяет эту часть') && await ev(`return document.querySelector('#step').readOnly`));
  await sw('EN'); await p.sleep(400); t = await txt(); chk('the check survives a switch', t.includes('The content is right, but there are mistakes') && t.includes('With a capital.') && await ev(`return __q.length===1`) && !(await cyr()).length, [t, await cyr()]); await sw('RU');
  chk('correcting comes first', await main() === 'Проверить'); await pic('errors', 760);
  const q = await ev(`return __q[0]`); chk('prompt', q.includes('the salutation that suits the reader') && q.includes('<part>\nbeste mevrouw Bakker,\n</part>') && q.includes('- Vraag iets over het huiswerk.') && !/undefined|\[object/.test(q), q);
  await gives({}); await write('Beste mevrouw Bakker,'); await press('Проверить', 450); t = await txt(); chk('good', t.includes('Хорошо') && await main() === 'Дальше', t);
  await write('Beste mevrouw Bakker'); chk('a changed text needs a new check', await main() === 'Проверить'); await write('Beste mevrouw Bakker,'); await press('Дальше'); t = await txt();
  chk('second step shows the text so far', t.includes('Шаг 2 из 5') && t.includes('Schrijf waarom u schrijft.') && t.includes('Уже написано Beste mevrouw Bakker,') && await ev(`return document.activeElement.id==='step'`), t);
  await gives({ done: 'partly', note: { ru: 'Напишите причину.', en: 'Give the reason.' } }); await write('Ik schrijf u.'); await press('Проверить', 450); t = await txt(); chk('something missing', t.includes('Сказано не всё') && t.includes('Напишите причину.'), t);
  await gives({ better: 'Ik schrijf u, omdat Milan ziek is.' }); await write('Ik schrijf u omdat Milan ziek is.'); await press('Проверить', 450); chk('a better version', (await txt()).includes('Можно и так: Ik schrijf u, omdat Milan ziek is.')); await pic('good', 760); await press('Дальше');
  await gives({ done: 'no', note: { ru: 'Это про другое.', en: 'Other.' } }); await write('Het regent.'); await press('Проверить', 450); chk('about something else', (await txt()).includes('Это не то, что просят'));
  await ev(`window.__bad='usage_limit'`); await press('Проверить', 450); chk('limit', (await txt()).includes('Закончился лимит')); await ev(`window.__bad='invalid_json'`); await press('Проверить', 450); chk('broken reply', (await txt()).includes('Claude сейчас не ответил')); await ev(`window.__bad=''`);
  await ev(`window.__ms=1500`); await press('Проверить', 100); await press('Остановить'); t = await txt(); chk('stop', !t.includes('Claude проверяет') && await ev(`return !document.querySelector('#step').readOnly`), t); await ev(`window.__ms=200`);
  await write('Hij heeft koorts.'); await at('tasks'); await at('task-m1'); chk('offers to go on', (await txt()).includes('Продолжить по шагам')); await p.go('task-m1-steps'); t = await txt();
  chk('the parts survive a reload', t.includes('Шаг 3 из 5') && t.includes('Ik schrijf u omdat Milan ziek is.') && await ev(`return document.querySelector('#step').value==='Hij heeft koorts.'`), t);
  await press('Назад'); chk('back', (await txt()).includes('Шаг 2 из 5') && await ev(`return document.querySelector('#step').value.startsWith('Ik schrijf')`)); await press('Дальше'); await press('Дальше'); await write('Kunt u het huiswerk sturen?'); await press('Дальше');
  await ev(`setDraft('m1',{text:'Oud.'})`); await write('Met vriendelijke groet,\nElena'); t = await txt(); chk('last step', t.includes('Шаг 5 из 5') && t.includes('Прощание и имя') && t.includes('Собрать текст'), t);
  await ev(`document.querySelector('#step').dispatchEvent(new Event('input'))`); await sw('EN'); await sw('RU'); chk('warns about the draft', (await txt()).includes('уже есть черновик')); await pic('last', 760);
  await press('Собрать текст', 500); const whole = await ev(`return document.querySelector('#a-m1').value`);
  chk('the whole text, without the printed salutation', whole === 'Ik schrijf u omdat Milan ziek is. Hij heeft koorts. Kunt u het huiswerk sturen?\n\nMet vriendelijke groet,\nElena', whole);
  chk('the field is in view, the parts are gone', await ev(`const r=document.querySelector('#a-m1').getBoundingClientRect();return r.top<innerHeight&&r.top>0&&!drafts['steps-m1']&&location.hash==='#task-m1-ready'`) && (await txt()).includes('Текст собран')); await pic('ready', 760);
  await press('Проверить', 700); chk('the whole text is marked as usual', await ev(`return attempts.length===1&&attempts[0].task==='m1'&&attempts[0].scores.adequaatheid===3`));
  // other types
  await at('task-t1-steps'); t = await txt(); chk('a text has only its points', t.includes('Шаг 1 из 3') && t.includes('Wat is uw favoriete dag?'), t); for (const x of ['A.', 'B.', 'C.']) { await write(x); await press(x === 'C.' ? 'Собрать' : 'Дальше', 400); } chk('text put together', await ev(`return drafts.t1.text==='A. B. C.'`), await ev(`return drafts`));
  await at('task-b2-steps'); chk('a notice has no salutation', (await txt()).includes('Шаг 1 из 3'));
  chk('every task has steps', await ev(`return TASKS.filter(t=>!t.fields).every(t=>{const s=stepsOf(t);return s.length===t.points.length+(t.open?2:0)&&s.every(x=>x.goal&&x.starts.length&&x.starts.every(Boolean))})`));
  await sw('EN'); for (const w of [760, 375, 320]) { await p.size(w, 800); for (const x of ['task-m2-steps', 'task-m2']) { await at(x); await ev('route()'); chk(`${w} ${x} in English`, !(await cyr()).length && !await p.wide(), await cyr()); } }
  await at('task-m2-steps'); await write('Geachte heer,'); await press('Check', 400); await pic('phone', 320); await p.theme('dark'); await pic('phone-dark', 320);
} catch (e) { p.stop(e); }
await p.end();
