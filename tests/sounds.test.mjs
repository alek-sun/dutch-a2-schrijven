// Sounds of a result: rising notes for a success, falling ones for a failure, once per result.
import { open } from './lib.mjs';
import { init, MARK } from './stub.mjs';

// Headless Chrome keeps sound off without a real click, so the notes are only written down.
const p = await open('sounds', init + `;window.__hz=[];AudioContext.prototype.resume=async()=>{};OscillatorNode.prototype.start=function(){__hz.push(this.frequency.value)};OscillatorNode.prototype.stop=()=>{};`), { ev, chk, at, sw } = p;
// What was heard since the last call: '+' for a success, '-' for a failure. A sound is two notes of two tones each.
const heard = () => ev(`await z(60);const s=[];for(let i=0;i<__hz.length;i+=4)s.push(__hz[i]<__hz[i+2]?'+':'-');__hz.length=0;return s.join('')`);
const is = async (title, want) => { const got = await heard(); chk(title, got === want, [got, want]); };
const press = (x, ms = 100) => ev(`click('${x}');await z(${ms})`);
const good = on => ev(`window.__mark={...__mark,scores:${on ? '{...MAX}' : '{adequaatheid:0,grammatica:0,spelling:0,woordgebruik:0,coherentie:0}'}}`);
const answer = right => ev(`const d=run.queue[run.n];type(document.querySelector('#drill'),${right ? 'd.a[0]' : `'xxx'`});click('Проверить');await z(80)`);
try {
  await p.size(760); await p.go('tasks'); await p.wipe([]); await ev(`window.__ms=100`);

  await at('task-m1'); await is('opening a task is silent', '');
  await press('Проверить'); await is('an empty answer is silent', '');
  await good(true); await ev(`type(document.querySelector('#a-m1'),'Een.')`); await press('Проверить', 400); await is('a passed task', '+');
  await sw('EN'); await sw('RU'); await is('a language switch is silent', '');
  await good(false); await ev(`type(document.querySelector('#a-m1'),'Twee.')`); await press('Проверить', 400); await is('a task that is not passed', '-');
  await press('Проверить', 200); await is('the same text again', '-');
  await ev(`window.__bad='usage_limit';type(document.querySelector('#a-m1'),'Drie.')`); await press('Проверить', 400); await is('no marks, no sound', ''); await ev(`window.__bad=''`);
  await ev(`window.__ms=500`); await press('Проверить'); await at('tasks'); await ev(`await z(500)`); await is('leaving the page is silent', ''); await ev(`window.__ms=100`);

  await ev(`Math.random=()=>.999`); await at('drills-werkwoord'); await is('opening a drill is silent', '');
  await answer(true); await is('a right answer', '+'); await sw('EN'); await sw('RU'); await is('a language switch in a drill is silent', ''); await press('Дальше');
  await answer(false); await is('a wrong answer', '-'); await press('Дальше'); await is('the next question is silent', '');
  for (let i = 0; i < 20 && await ev(`return run.n<run.queue.length`); i++) { await answer(true); await heard(); await press('Дальше'); }
  await is('a passed topic', '+'); await sw('EN'); await sw('RU'); await is('the end of a round sounds once', '');

  await ev(`window.judge=async()=>({state:'unsure'});run=null`); await at('tasks'); await at('drills-mix');
  await ev(`run.queue=[{k:'f',q:'Ik zoek een goed school.',a:['Ik zoek een goede school.'],why:'x'}];run.total=1;run.n=0;run.now={}`); await sw('EN'); await sw('RU'); await heard();
  await answer(false); await is('an answer nobody could judge is silent', '');

  await at('task-m1-steps');
  for (const [done, want] of [['yes', '+'], ['partly', '-']]) {
    await ev(`window.__mark={done:'${done}',note:{ru:'',en:''},errors:[],better:''};type(document.querySelector('#step'),'Beste ${done},')`);
    await press('Проверить', 300); await is(`a step: ${done}`, want);
  }
  await ev(`window.__mark={...${JSON.stringify(MARK)},scores:{...MAX}};addAttempt({task:'m1',title:'x',text:'Later.'})`); await at('history');
  await ev(`document.querySelector('main .list>li>details').open=true;await z(200)`); await press('Проверить', 400); await is('an answer marked from the history', '+');

  for (const [on, want] of [[true, '+'], [false, '-']]) {
    await good(on); await at('tasks'); await at('exam'); await press('Начать экзамен', 200);
    await ev(`setExam({...exam,ans:Object.fromEntries(exam.ids.map(id=>[id,TASK[id].fields?{f0:'Elena'}:{text:'Hallo ${want}'}]))})`);
    await press('Закончить раньше'); await press('Да, закончить', 200); await press('Проверить ответы', 1500);
    await is(`an exam sounds once: ${want}`, want); await ev(`setExam(null)`);
  }
} catch (e) { p.stop(e); }
await p.end();
