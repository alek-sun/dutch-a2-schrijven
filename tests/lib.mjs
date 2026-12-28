// Headless Chrome for the tests, driven through the DevTools protocol without any packages.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { TEST_PORT: PORT, TEST_DIR: DIR, SHOTS } = process.env;
if (!PORT) { console.error('Start the tests with: node tests/run.mjs'); process.exit(2); }
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(x => x && existsSync(x));
if (!CHROME) { console.error('FAIL Chrome is not found. Give its path in the variable CHROME.'); process.exit(2); }

export const seed = readFileSync(new URL('seed.js', import.meta.url), 'utf8');
// Helpers inside the page: `click` finds a button by the start of its text.
const PAGE = `const click=t=>{const b=[...document.querySelectorAll('button,a.btn')].find(b=>b.textContent.startsWith(t)&&!b.disabled);if(!b)throw Error('no '+t);b.click()};
const type=(e,v)=>{if('value' in e)e.value=v;else e.textContent=v;e.dispatchEvent(new Event('input',{bubbles:true}))};const z=ms=>new Promise(r=>setTimeout(r,ms));`;
const ERRORS = `window.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push(String(e.reason?.message||JSON.stringify(e.reason))));`;

// `init`: code that runs before the page. `lang`: the first language, '' leaves the choice to the app.
export async function open(name, init = '', lang = 'ru') {
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + join(DIR, 'chrome'), '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  process.on('exit', () => chrome.kill());
  const url = await new Promise(done => { let text = ''; chrome.stderr.on('data', d => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) done(m[0]); }); });
  const ws = new WebSocket(url), waiting = new Map();
  await new Promise(done => { ws.onopen = done; });
  let last = 0, sessionId, bad = 0;
  ws.onmessage = e => { const m = JSON.parse(e.data), w = waiting.get(m.id); if (!w) return; waiting.delete(m.id); m.error ? w[1](Error(JSON.stringify(m.error))) : w[0](m.result); };
  const cmd = (method, params = {}) => new Promise((...w) => { waiting.set(++last, w); ws.send(JSON.stringify({ id: last, method, params, sessionId })); });
  const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' });
  sessionId = (await cmd('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await cmd('Page.enable');
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: (lang ? `localStorage.getItem('schrijven.lang')||localStorage.setItem('schrijven.lang','"${lang}"');` : '') + ERRORS + init });

  const sleep = ms => new Promise(done => setTimeout(done, ms));
  // Runs code in the page and returns its value.
  const ev = async code => {
    const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${PAGE}${code}})()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw Error((r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails)).slice(0, 600));
    return r.result.value;
  };
  const chk = (title, ok, x = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', title, ok ? '' : JSON.stringify(x)); };
  const size = (width, height = 900) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
  const theme = value => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] });
  // Loads the page anew at an address; `at` only changes the address.
  const go = async hash => {
    await cmd('Page.navigate', { url: `http://localhost:${PORT}/#${hash}` });
    await sleep(200);
    for (let i = 0; i < 80 && !await ev(`return document.readyState==='complete'&&typeof boot!=='undefined'&&!!document.querySelector('main>.v')`).catch(() => 0); i++) await sleep(100);
    await ev(`await local;if(location.hash!=='#${hash}')location.hash='${hash}';await z(350)`);
  };
  const at = hash => ev(`location.hash='${hash}';await z(300)`);
  const pic = async (file, width, max = 1800) => {
    if (!SHOTS) return;
    mkdirSync(SHOTS, { recursive: true });
    await sleep(450);
    const height = await ev(`scrollTo({top:0,behavior:'instant'});return document.documentElement.scrollHeight`);
    const { data } = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: height > 900, clip: { x: 0, y: 0, width, height: Math.min(height, max), scale: 1 } });
    writeFileSync(join(SHOTS, `${name}-${file}.png`), Buffer.from(data, 'base64'));
  };
  const txt = () => ev(`return document.querySelector('main').innerText.replace(/\\s+/g,' ')`);
  // Russian text that is left on an English page.
  const cyr = () => ev(`const ru=/[а-яё]/i,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode()){const n=w.currentNode;if(ru.test(n.data)&&!n.parentElement.closest('script,style,[hidden]'))a.push(n.data.trim().slice(0,80))}
    for(const e of document.querySelectorAll('[aria-label],[title],[placeholder]'))for(const k of ['aria-label','title','placeholder']){const v=e.getAttribute(k)||'';if(ru.test(v)&&!/Language/.test(v))a.push(k+':'+v)}return a.concat(ru.test(document.title)?[document.title]:[])`);
  const wide = () => ev(`return document.documentElement.scrollWidth>innerWidth`);
  const sw = label => ev(`click('${label}');await z(150)`); // switches the language
  // Replaces the whole history.
  const wipe = rows => ev(`await local;await z(200);for(const a of [...attempts])gone.push(a.id);attempts=${JSON.stringify(rows)}.map(a=>({...a,p:1}));learnTasks();keep();await sync();for(let i=0;i<30&&(syncing||attempts.some(a=>a.p));i++)await z(50);drafts={};LS.set('drafts',{});setExam(null)`);
  const end = async () => {
    const errors = await ev(`return __e`).catch(() => ['the page does not answer']);
    chk('no page errors', !errors.length, errors);
    process.exit(bad ? 1 : 0);
  };
  const stop = e => { bad++; console.log('FAIL stopped:', e.message); };
  return { cmd, ev, sleep, size, theme, go, at, chk, pic, txt, cyr, wide, wipe, sw, end, stop };
}
