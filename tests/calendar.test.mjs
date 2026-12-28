// Periods of the activity calendar.
import { open, seed } from './lib.mjs';
import { shim } from './stub.mjs';

const p = await open('calendar', shim, ''), { cmd, ev, sleep, size, theme, go, chk, pic } = p;
try {
  await theme('light');
  await size(760,900);
  await go('tasks');await sleep(400);
  await ev(`LS.set('lang','en')`);await cmd('Page.reload');await sleep(500);
  await ev(seed);
  // English texts of saved rows stay in Russian, so give the seed English reasons for this check
  await ev(`for(const a of attempts)for(const e of a.errors||[])e.why='Because.';for(const a of attempts)a.p=Date.now();keep();await sync();await new Promise(r=>setTimeout(r,300))`);await cmd('Page.reload');await sleep(700);
  // calendar periods
  await go('tasks');
  for(const w of [760,375,320]){await size(w,900);await sleep(250);for(const [k,l,c] of [['week','Week',[7]],['month','Month',[30]],['quarter','3 mo',null],['half','6 mo',null],['year','Year',null]]){const r=await ev(`click('${l}');await z(350);const b=document.querySelectorAll('.cal button'),s=document.querySelector('.scroll'),seg=[...document.querySelectorAll('.card .seg')].pop();return {n:b.length,fit:s.scrollWidth<=s.clientWidth+1,end:s.scrollLeft+s.clientWidth>=s.scrollWidth-2,over:document.documentElement.scrollWidth>innerWidth,saved:LS.get('range'),text:(document.querySelector('.scroll+p')||document.querySelector('.totals')).innerText.replace(/\\s+/g,' '),last:[...b].at(-1).getAttribute('aria-label'),cell:b[0].getBoundingClientRect().width,seg:seg.scrollWidth<=seg.clientWidth+1}`);
  const n=c?c.includes(r.n):k==='quarter'?r.n>=85&&r.n<=91:k==='half'?r.n>175&&r.n<=182:r.n>364&&r.n<=371;
  chk(w+' '+k,n&&!r.over&&r.end&&r.saved===k&&r.seg&&(k==='year'||k==='half'||r.fit)&&!(w==760&&!r.fit),r);if(w<700&&k!='half'||w==760)await pic('cal-'+w+'-'+k,w)}}
  await size(760,900);await ev(`click('Week');await z(200)`);
  chk('arrows in week',await ev(`const b=[...document.querySelectorAll('.cal button')];b.at(-1).focus();document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));return document.activeElement===b.at(-2)`));
} catch (e) { p.stop(e); }
await p.end();
