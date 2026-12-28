// How steady are Claude's marks? Marks the same texts several times with real Claude: node tests/marks.mjs [times]
// This uses your Claude plan: 6 texts, so 30 checks by default. The marks of one text should be the same every time.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const TEXTS = [
  ['weak', 'm8', 'Hallo Sanne,\nIk geef feest. Zaterdag. Jij kom ook? Ik wil eten maken en jij neem drinken mee.\nGroetjes, Anna'],
  ['short', 'm1', 'Milan is ziek. Hij komt niet naar school. Wat is het huiswerk?\nGroetjes, Elena'],
  ['middle', 'm8', 'Ik geef een feest omdat ik ben jarig. Het feest is op zaterdag om 15.00 uur bij mij thuis. Kun jij komen? Neem je een salade mee?\nGroetjes,\nAnna'],
  ['spelling', 'm3', 'Ik heb en probleem met de verwarmin. Hij is kapoot sins maandag. Het is heel kout in mijn huis en mijn kindren zijn zik. Kan u snel imand sturen?\nMet vrindelijke groet,\nAnna Petrova'],
  ['good', 'm1', 'Mijn zoon Milan kan vandaag niet naar school komen, want hij is ziek. Hij heeft koorts en hoofdpijn. Ik denk dat hij woensdag weer naar school kan. Kunt u het huiswerk naar mij sturen? Alvast bedankt.\n\nMet vriendelijke groet,\nElena'],
  ['form', 'f1', 'Voornaam: Anna\nAchternaam: Petrova\nGeboortedatum: 12-04-1990\nStraat en huisnummer: Kerkstraat 5\nPostcode en woonplaats: 3511 AB Utrecht\nE-mail: anna@voorbeeld.nl\nWat voor boeken leest u graag?: Ik lees graag boeken over koken en soms spanende boeken.\nWaarom wilt u lid worden?: Ik wil lid worden omdat ik wil beter Nederlands leren.']
];
const times = +process.argv[2] || 5, AT_ONCE = 8, port = 8790, root = fileURLToPath(new URL('..', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'schrijven-'));
const server = spawn('python3', ['-B', join(root, 'server.py')], { env: { ...process.env, SCHRIJVEN_PORT: port, SCHRIJVEN_DATA: dir }, stdio: ['ignore', 'pipe', 'inherit'] });
process.on('exit', () => { server.kill(); rmSync(dir, { recursive: true, force: true }); });
await new Promise((done, fail) => { server.stdout.once('data', done); server.once('exit', () => fail(Error('server.py did not start'))); });

// The checking code of the app, without a page.
const url = `http://localhost:${port}`, json = async prompt => { const r = await fetch(url + '/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: url }, body: JSON.stringify({ prompt }) }), data = await r.json(); if (!r.ok) throw data; return data; };
const page = vm.createContext({ setTimeout, localStorage: { getItem: () => null, setItem() {} }, document: { querySelector: () => null }, location: { hostname: '' }, claude: { use: async name => name === 'sample' ? { json } : null } });
page.window = page;
vm.runInContext(['tasks', 'en-ui', 'core'].map(f => readFileSync(join(root, 'js', f + '.js'), 'utf8')).join('\n') + '\nglobalThis.app = { checkWriting, TASK, keysOf };', page);
const { checkWriting, TASK, keysOf } = page.app;

const queue = TEXTS.flatMap(t => Array(times).fill(t)), marks = new Map(TEXTS.map(t => [t[0], []])), failed = [];
await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let t; (t = queue.shift());) await checkWriting(TASK[t[1]], t[2]).then(r => marks.get(t[0]).push(r.scores), e => failed.push(`${t[0]}: ${e?.code || e}`)); }));
let steady = true;
for (const [name, id] of TEXTS) {
  const got = marks.get(name), row = keysOf(TASK[id]).map(k => { const all = got.map(s => s[k]).sort(), same = new Set(all).size < 2; steady &&= same; return `${k} ${same ? all[0] : all.join('/') + ' !'}`; });
  console.log(name.padEnd(9), row.join(', '));
}
if (failed.length) console.log('No answer:', failed.join('; '));
console.log(steady ? 'All marks are steady' : 'Marks with ! are different from time to time');
process.exit(steady && !failed.length ? 0 : 1);
