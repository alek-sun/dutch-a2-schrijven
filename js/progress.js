// Course progress and the activity calendar. Both are computed from the saved answers.
const passed = (t, a) => !!a.scores && keysOf(t).every(k => a.scores[k] >= BASE[k]);
const DRILL_SLIPS = 1; // mistakes allowed in a drill topic that counts as passed
const drillBest = id => attempts.filter(a => a.drill === id).sort((a, b) => b.right - a.right)[0];
const topicDone = id => { const b = drillBest(id); return !!b && b.total - b.right <= DRILL_SLIPS; };
// A draft counts only while it differs from the last saved answer.
const openDraft = t => hasText(t, drafts[t.id]) && textOf(t, drafts[t.id]).slice(0, 4000) !== lastOf(t.id)?.text;
function taskState(t) {
  const mine = attempts.filter(a => a.task === t.id), good = mine.filter(a => passed(t, a));
  const best = (good.length ? good : mine.filter(a => a.scores)).sort((a, b) => sum(b.scores) - sum(a.scores))[0], points = best ? scoreText(best) : '';
  if (good.length) return { kind: 'done', text: points };
  if (openDraft(t)) return { kind: 'draft', text: 'черновик' };
  if (best) return { kind: 'retry', text: 'не засчитано, ' + points };
  return mine.length ? { kind: 'retry', text: 'без оценки' } : { kind: 'new', text: '' };
}
const dot = kind => h('i', { class: 'dot ' + kind, 'aria-hidden': 'true' }, kind === 'done' ? '✓' : '');

/* ---------- what to do next ---------- */
function nextStep() {
  if (exam) {
    const left = exam.start + EXAM_MIN * 6e4 - Date.now();
    return !exam.done && left > 0 ? { over: 'Экзамен идёт', title: 'Пробный экзамен', sub: 'Осталось ' + mmss(left / 1000), href: '#exam', go: 'Вернуться' }
      : { over: 'Экзамен закончен', title: 'Пробный экзамен', sub: 'Посмотрите разбор ответов', href: '#exam', go: 'Открыть' };
  }
  const state = new Map(TASKS.map(t => [t, taskState(t).kind])), step = (t, over, go) => ({ over, title: t.title, sub: ONE[t.type], href: '#task-' + t.id, go });
  const draft = Object.keys(drafts).reverse().map(id => TASK[id]).find(t => t && openDraft(t));
  if (draft) return step(draft, 'Есть черновик', 'Продолжить');
  const count = type => TASKS.filter(t => t.type === type && state.get(t) !== 'new').length;
  const fresh = TASKS.filter(t => state.get(t) === 'new').sort((a, b) => count(a.type) - count(b.type))[0];
  if (fresh) return step(fresh, attempts.some(a => a.task) ? 'Следующее задание' : 'Первое задание', 'Начать');
  const again = TASKS.filter(t => state.get(t) === 'retry').sort((a, b) => lastOf(a.id).at - lastOf(b.id).at)[0];
  if (again) return step(again, 'Ещё не засчитано', 'Попробовать снова');
  return { over: 'Все задания засчитаны', title: 'Пробный экзамен', sub: `4 задания, ${EXAM_MIN} минут`, href: '#exam', go: 'Открыть' };
}

/* ---------- progress ---------- */
function meter(label, n, of) {
  const fill = h('i');
  fill.style.width = n / of * 100 + '%';
  return h('div', { class: 'meter', role: 'progressbar', 'aria-label': label, 'aria-valuenow': n, 'aria-valuemin': 0, 'aria-valuemax': of, 'aria-valuetext': `${n} из ${of}` }, fill);
}
function progressCard() {
  const parts = [...Object.entries(TYPE).map(([k, label]) => { const all = TASKS.filter(t => t.type === k); return [label, all.filter(t => taskState(t).kind === 'done').length, all.length]; }),
    ['Упражнения', TOPICS.filter(t => topicDone(t.id)).length, TOPICS.length]];
  const n = parts.reduce((s, p) => s + p[1], 0), of = parts.reduce((s, p) => s + p[2], 0);
  const info = h('p', { class: 'dim small' }, 'Задание засчитано, если все критерии не ниже уровня из модели DUO. Тема упражнений засчитана, если в ней не больше одной ошибки.');
  sampler.then(s => { if (!s) info.append(' Без проверки через Claude задания не засчитываются.'); });
  return h('section', { class: 'card v m' }, h('div', { class: 'r b' }, h('h2', {}, `Курс пройден на ${Math.round(n / of * 100)}%`), h('span', { class: 'dim small' }, `${n} из ${of}`)), meter('Курс', n, of),
    h('div', { class: 'parts' }, parts.map(([label, k, all]) => h('div', {}, h('div', {}, label), h('div', { class: 'dim small' }, `${k} из ${all}`), meter(label, k, all)))), h('details', { class: 'quiet' }, h('summary', {}, 'Как это считается'), info));
}

/* ---------- activity ---------- */
const dayKey = at => { const d = new Date(at); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function activityByDay() {
  const days = new Map();
  for (const a of attempts) {
    if (!a.drill && !TASK[a.task]) continue;
    const k = dayKey(a.at), d = days.get(k) || { answers: 0, drills: 0 };
    if (a.drill) d.drills += a.n; else d.answers++;
    days.set(k, d);
  }
  return days;
}
const total = d => d ? d.answers + d.drills : 0;
const level = n => n > 5 ? 4 : n > 3 ? 3 : n > 1 ? 2 : n;
const dayText = d => total(d) ? [d.answers && plural(d.answers, 'ответ', 'ответа', 'ответов'), d.drills && plural(d.drills, 'упражнение', 'упражнения', 'упражнений')].filter(Boolean).join(', ') : 'занятий не было';
function streak(days, today) {
  let n = 0, d = total(days.get(dayKey(today))) ? today : shift(today, -1); // today still can be done
  while (total(days.get(dayKey(d)))) { n++; d = shift(d, -1); }
  return n;
}
function activityCard() {
  const days = activityByDay(), now = new Date(), today = shift(now, 0), row = d => (d.getDay() + 6) % 7;
  const step = 18, room = Math.min(712, document.documentElement.clientWidth) - 40 - 42 - 28; // page padding, card padding, weekday names
  const weeks = Math.max(8, Math.floor((room + 3) / step)), first = shift(today, -row(today) - (weeks - 1) * 7);
  const say = h('span', { class: 'dim small', role: 'status' }, 'Нажмите на день, чтобы увидеть, что вы делали.');
  const at = (e, r, c, span) => { e.style.gridArea = `${r} / ${c} / auto / ${span ? 'span ' + span : 'auto'}`; return e; };
  const cells = [], grid = h('div', { class: 'cal', role: 'group', 'aria-label': 'Активность по дням' }, ['Пн', 'Ср', 'Пт'].map((x, i) => at(h('span', { 'aria-hidden': 'true' }, x), i * 2 + 2, 1)));
  for (let c = 0; c < weeks; c++) {
    const monday = shift(first, c * 7);
    if (monday.getDate() <= 7 && c < weeks - 2) grid.append(at(h('span', { 'aria-hidden': 'true' }, monday.toLocaleDateString('ru', { month: 'short' }).replace('.', '')), 1, c + 2, 3));
  }
  for (let d = first; d <= today; d = shift(d, 1)) {
    const day = d, info = days.get(dayKey(d)), text = `${when(day)}: ${dayText(info)}`;
    const e = at(h('button', { type: 'button', class: 'l' + level(total(info)), tabindex: -1, 'aria-label': text, onclick: () => { say.textContent = text; } }), row(day) + 2, 2 + Math.floor(cells.length / 7));
    e.style.setProperty('--c', Math.floor(cells.length / 7));
    cells.push(e);
  }
  cells.at(-1).tabIndex = 0;
  grid.append(...cells);
  grid.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.matches('button')) say.textContent = e.target.getAttribute('aria-label'); });
  grid.addEventListener('keydown', e => {
    const move = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key], i = cells.indexOf(document.activeElement), next = cells[i + move];
    if (!move) return;
    e.preventDefault();
    if (next) { cells[i].tabIndex = -1; next.tabIndex = 0; next.focus(); }
  });
  const run = streak(days, today), n = total(days.get(dayKey(today)));
  return h('section', { class: 'card v m' }, h('div', { class: 'r b' }, h('h2', {}, 'Активность'), h('span', { class: 'dim small' }, [run > 0 && plural(run, 'день', 'дня', 'дней') + ' подряд', n ? 'сегодня: ' + dayText(days.get(dayKey(today))) : 'сегодня занятий ещё не было'].filter(Boolean).join(', '))),
    grid, h('div', { class: 'r b' }, say, h('span', { class: 'cal key dim small', 'aria-hidden': 'true' }, 'меньше', [0, 1, 2, 3, 4].map(l => h('i', { class: 'l' + l })), 'больше')));
}
