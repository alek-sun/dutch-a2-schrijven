// Runs the browser tests: node tests/run.mjs [suite ...]
// Every suite gets its own server.py and an empty data folder. Claude is replaced by fixed answers. SHOTS=folder saves pictures.
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = dirname(here), AT_ONCE = 8, LIMIT = 180e3;
const found = readdirSync(here).filter(f => f.endsWith('.test.mjs')).map(f => f.replace('.test.mjs', '')), asked = process.argv.slice(2);
const unknown = asked.filter(x => !found.includes(x));
if (unknown.length) { console.error(`No suite ${unknown.join(', ')}. There are: ${found.join(', ')}`); process.exit(2); }

const freePort = () => new Promise(done => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)); }); });
const started = child => new Promise((done, fail) => { child.stdout.once('data', done); child.once('error', fail); child.once('exit', () => fail(Error('server.py did not start'))); });

async function runSuite(name) {
  const port = await freePort(), dir = mkdtempSync(join(tmpdir(), 'schrijven-')), began = Date.now();
  const server = spawn('python3', ['-B', join(root, 'server.py')], { env: { ...process.env, SCHRIJVEN_PORT: port, SCHRIJVEN_DATA: join(dir, 'data') }, stdio: ['ignore', 'pipe', 'ignore'] });
  let out = '', code = 1;
  try {
    await started(server);
    code = await new Promise(done => {
      const test = spawn(process.execPath, [join(here, name + '.test.mjs')], { env: { ...process.env, TEST_PORT: port, TEST_DIR: dir } });
      const timer = setTimeout(() => { out += 'FAIL the suite took too long\n'; test.kill(); }, LIMIT);
      for (const s of [test.stdout, test.stderr]) s.on('data', d => { out += d; });
      test.on('exit', c => { clearTimeout(timer); done(c ?? 1); });
    });
  } catch (e) { out += `FAIL ${e.message}\n`; }
  server.kill();
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the system clears its temporary folder itself */ }
  const count = word => out.split('\n').filter(l => l.startsWith(word)).length, passed = count('ok'), failed = count('FAIL');
  const good = !code && !failed && passed > 0;
  console.log(`${good ? 'ok  ' : 'FAIL'} ${name.padEnd(12)} ${passed} passed${failed ? `, ${failed} failed` : ''}, ${Math.round((Date.now() - began) / 1000)} s`);
  if (!good) console.log(out.split('\n').filter(l => l && !l.startsWith('ok')).map(l => '     ' + l).join('\n') || '     no output');
  return good;
}
const SLOW = ['home', 'english', 'language']; // first, so that nothing long is left for the end
const queue = asked.length ? asked : [...SLOW, ...found.filter(x => !SLOW.includes(x))], results = [];
await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let name; (name = queue.shift());) results.push(await runSuite(name)); }));
console.log(results.every(Boolean) ? 'All tests passed' : 'Some tests failed');
process.exit(results.every(Boolean) ? 0 : 1);
