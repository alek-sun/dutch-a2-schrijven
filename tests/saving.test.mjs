// Quick changes one after another all reach the server.
import { open } from './lib.mjs';
import { init } from './stub.mjs';

const p = await open('saving', init), { ev, chk } = p;
const rows=[{id:'aa1',at:Date.now()-5e3,task:'m8',title:'x',text:'Op dit dag. omdat ik wil jou zien',scores:{},errors:[{wrong:'Op dit dag',right:'Op deze dag',why:'x',tag:'местоимение'},{wrong:'omdat ik wil jou zien',right:'omdat ik jou wil zien',why:'x',tag:'порядок слов'}]}];
try {
  await p.go('tasks');await p.wipe(rows);
for(let i=0;i<12;i++){const r=await ev(`window.__log=[];const f=window.__f1??=fetch;window.fetch=async(u,o)=>{const t=performance.now();if(o?.method!=='PUT')return f(u,o);const b=JSON.parse(o.body).errors?.map(e=>e.ok||0).join();const r=await f(u,o);__log.push([b,Math.round(t),Math.round(performance.now()),r.status]);return r};
const set=ok=>{for(const a of attempts)for(const e of a.errors||[]){e.ok=ok;delete e.due}};set(0);
for(let k=0;k<6;k++){markMistake(mistakes()[k%2],k%3!==2);await z([0,1,5,20,60,2][(k+${i})%6])}
mistakes().forEach(m=>markMistake(m,true));for(let k=0;k<100&&(syncing||attempts.some(a=>a.p));k++)await z(20);
const srv=(await (await f('api/attempts')).json()).find(a=>a.id==='aa1').errors.map(e=>[e.ok,e.due]),loc=attempts.find(a=>a.id==='aa1').errors.map(e=>[e.ok,e.due]);return {same:JSON.stringify(srv)===JSON.stringify(loc),srv,loc,log:__log}`);chk('round '+i,r.same,r)}
} catch (e) { p.stop(e); }
await p.end();

