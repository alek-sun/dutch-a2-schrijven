// The page without server.py, as on GitHub Pages: what works alone and what is said instead of marking.
import { open } from './lib.mjs';

const p = await open('static', `const real=fetch;window.fetch=(u,o)=>String(u).startsWith('api/')?Promise.reject(Error('no server')):real(u,o);`), { ev, chk, txt, at } = p;
const linked = () => ev(`return [...document.querySelectorAll('main a')].some(a=>a.href.endsWith('dutch-a2-schrijven#start')&&a.textContent==='Как установить')`);
const LOCAL = 'доступна в локальной версии';
try {
  await p.size(900); await p.go('task-m1');
  await ev(`type(document.querySelector('main textarea'),'Beste mevrouw Bakker, Milan is ziek.');click('Проверить');await z(300)`);
  chk('marking: told where it works', (await txt()).includes(LOCAL) && await linked(), await txt());
  chk('a model answer to compare with', (await txt()).includes('Образец'), await txt());
  await at('exam'); await ev(`click('Начать экзамен');await z(200);type(document.querySelector('main textarea,main input'),'Hallo');await z(100);editExam({done:1});route();await z(300)`);
  chk('exam: told where marking works', (await txt()).includes(LOCAL) && await linked(), await txt());
  await at('new'); chk('new task: told where it works', (await txt()).includes('доступны в локальной версии') && await linked(), await txt());
  await p.sw('EN'); chk('the same in English', (await txt()).includes('available in the local version'), await txt()); chk('no Russian left', !(await p.cyr()).length, await p.cyr());
  // An English visitor, with no saved choice, writes a draft and comes back.
  await ev(`localStorage.clear();Object.defineProperty(navigator,'languages',{get:()=>['en-GB']})`);
  await p.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(navigator,'languages',{get:()=>['en-GB']});if(!sessionStorage.fresh){sessionStorage.fresh=1;localStorage.clear()}` });
  await p.go('task-m2'); await p.cmd('Page.reload'); await p.sleep(700);
  await ev(`type(document.querySelector('main textarea'),'Hallo');await z(700)`); await p.cmd('Page.reload'); await p.sleep(700);
  chk('a draft does not change the language', await ev(`return isEn()&&document.querySelector('main textarea').value==='Hallo'`), await txt());
} catch (e) { p.stop(e); }
await p.end();
