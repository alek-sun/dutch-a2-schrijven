// History as a file: moves it between the local server and claude.ai, and serves as a backup.
const FILE_KIND = 'schrijven-a2', ROW_BYTES = 9e4; // the local server takes rows up to 100 KB
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const isStr = x => typeof x === 'string';
const opt = check => x => x == null || check(x);
const all = check => x => Array.isArray(x) && x.every(check);
const isExpl = opt(x => isStr(x) || isObj(x) && Object.values(x).every(isStr)); // plain text or { ru, en }
const isLine = x => isObj(x) && isStr(x.nl) && isExpl(x.tr) && isExpl(x.note);
const hasSchedule = x => [x.ok, x.due, x.t].every(opt(Number.isFinite));
const isMistake = x => isObj(x) && [x.wrong, x.right, x.tag].every(isStr) && opt(all(isStr))(x.more) && isExpl(x.say) && isExpl(x.mean) && isExpl(x.why) && hasSchedule(x);
const isTip = x => isObj(x) && isStr(x.from) && isStr(x.right) && all(isStr)(x.more) && isExpl(x.why);
const isTask = t => isObj(t) && !!TYPE[t.type] && isExpl(t.title) && isStr(t.sit) && isStr(t.model) && all(isStr)(t.points) && all(isStr)(t.starts) && opt(isStr)(t.open)
  && opt(all(isStr))(t.focus) && (t.type === 'formulier' ? all(f => isObj(f) && isStr(f.l))(t.fields) : !t.fields) && isObj(t.tr) && ['sit', 'points', 'fields', 'model'].every(k => all(isLine)(t.tr[k])) && all(w => isLine(w) && isStr(w.base))(t.words);
const isWord = w => isObj(w) && [w.nl, w.q, w.a].every(isStr) && isExpl(w.tr) && isExpl(w.info || null) && hasSchedule(w);
// The file can be damaged or edited by hand: a row that the pages could not show is left out.
function goodRow(r) {
  if (!isObj(r) || !/^[a-z0-9]{1,40}$/.test(r.id) || !Number.isFinite(r.at) || new Blob([JSON.stringify(r)]).size > ROW_BYTES) return false;
  if (r.id === 'plan') return /^(\d{4}-\d\d-\d\d)?$/.test(r.date);
  if (r.made) return r.id.length > 8 && r.id[0] === 'c' && isTask(r.made);
  if (r.word) return isWord(r.word);
  if (r.drill) return isStr(r.drill) && [r.n, r.right, r.total].every(Number.isFinite) && r.total > 0;
  const t = TASK[r.task];
  return isStr(r.task) && isStr(r.text) && (!r.scores || !t || keysOf(t).every(k => r.scores[k] >= 0 && r.scores[k] <= MAX[k]))
    && isExpl(r.summary) && opt(isStr)(r.corrected) && opt(all(isExpl))(r.missing) && opt(all(isMistake))(r.errors) && opt(all(isTip))(r.tips) && opt(all(isStr))(r.states);
}
const kindOf = r => r.id === 'plan' ? 'plan' : ['made', 'word', 'drill'].find(k => r[k]) || 'task';
// The later repetition counts; rows without its time are compared by the next date.
const later = (a, b) => (b.t || 0) - (a.t || 0) || (b.due || 0) - (a.due || 0);
const copySchedule = (a, b) => { if (later(a, b) > 0) Object.assign(a, { ok: b.ok || 0, due: b.due || 0, t: b.t || 0 }); };
// Adds to the saved row `a` what only its copy `b` has. Returns whether something changed.
function joinRows(a, b) {
  if (kindOf(a) !== kindOf(b)) return false;
  const was = JSON.stringify(a);
  if (a.word) copySchedule(a.word, b.word);
  else if (a.drill) { a.n = Math.max(a.n, b.n); if (a.total === b.total) a.right = Math.max(a.right, b.right); }
  else if (a.id === 'plan') { if ((b.t || 0) > (a.t || 0)) Object.assign(a, { date: b.date, at: b.at, t: b.t }); }
  else if (!a.scores && b.scores && a.text === b.text) Object.assign(a, b);
  else for (const e of a.errors || []) { const x = b.errors?.find(x => x.wrong === e.wrong && x.right === e.right); if (x) { copySchedule(e, x); if (x.say && !e.say) e.say = x.say; if (x.mean && !e.mean) e.mean = x.mean; } }
  return JSON.stringify(a) !== was;
}
// Joins the rows of a file with the saved ones: { added, changed, bad }.
function takeRows(rows) {
  const count = { added: 0, changed: 0, bad: 0 }, byId = new Map(attempts.map(a => [a.id, a]));
  // Tasks by Claude go first: answers are checked against their task.
  for (const r of [...rows].sort((a, b) => !!b?.made - !!a?.made)) {
    if (!goodRow(r)) { count.bad++; continue; }
    const mine = byId.get(r.id), { p, ...row } = r;
    if (mine) { if (joinRows(mine, row)) { mine.p = stamp(); count.changed++; } continue; }
    const added = { ...row, p: stamp() };
    attempts.push(added); byId.set(r.id, added); count.added++;
    if (row.made) TASK[row.id] = { ...row.made, id: row.id, made: true };
  }
  gone = gone.filter(id => !byId.has(id));
  attempts.sort((a, b) => b.at - a.at);
  learnTasks(); keep(); sync();
  return count;
}

const saver = window.claude ? use('downloads') : null;
async function saveFile() {
  const filename = `schrijven-a2-${isoDay(new Date())}.json`, data = JSON.stringify({ kind: FILE_KIND, version: 1, saved: Date.now(), rows: attempts.map(({ p, ...row }) => row) });
  if (saver) return (await saver).save({ filename, data });
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  h('a', { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1e4);
}
async function readFile(file) {
  const data = await file.text().then(JSON.parse).catch(() => null);
  return data?.kind === FILE_KIND && Array.isArray(data.rows) ? data.rows : null;
}
let moved = null; // the result of the last import, shown until the page is left
const movedText = m => m.fail ? T('Это не файл истории из этого приложения. Ничего не изменилось.')
  : [m.added || m.changed ? T`Готово. Новых записей: ${m.added}, обновлено: ${m.changed}.` : T('Всё из этого файла здесь уже есть.'), m.bad > 0 && T`Повреждённых записей пропущено: ${m.bad}.`].filter(Boolean).join(' ');
function transferCard() {
  const say = h('p', { role: 'status', class: moved?.fail && 'low' }, moved && movedText(moved));
  const input = h('input', { type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': T('Файл истории'), onchange: async () => {
    const file = input.files[0]; if (!file) return;
    const rows = await readFile(file);
    if (!input.isConnected) return;
    moved = rows ? takeRows(rows) : { fail: true };
    historyPage();
    $('.moved')?.scrollIntoView({ block: 'nearest' });
  } });
  const save = btn(T('Скачать историю'), () => saveFile().catch(e => { if (e?.code !== 'declined') say.replaceChildren(T('Здесь файл сохранить не получилось. Откройте страницу в браузере на компьютере.')); }));
  save.hidden = !attempts.length;
  saver?.then(d => { if (!d) save.hidden = true; });
  return h('section', { class: 'card v m moved' }, h('div', {}, h('h2', {}, T('Перенос и копия')), h('p', { class: 'dim small' }, T('В файле ответы, ошибки, слова, упражнения, задания от Claude и дата экзамена. Загрузите его в приложение на другом устройстве, и две истории объединятся. Черновики не переносятся.'))),
    h('div', { class: 'r' }, save, btn(T('Загрузить историю'), () => input.click()), input), say);
}
