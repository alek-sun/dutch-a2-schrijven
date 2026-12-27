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
  if (openDraft(t)) return { kind: 'draft', text: T('черновик') };
  if (best) return { kind: 'retry', text: T('не засчитано, ') + points };
  return mine.length ? { kind: 'retry', text: T('без оценки') } : { kind: 'new', text: '' };
}
const dot = kind => h('i', { class: 'dot ' + kind, 'aria-hidden': 'true' }, kind === 'done' ? '✓' : '');

/* ---------- what to do next ---------- */
function nextStep() {
  if (exam) {
    const left = exam.start + EXAM_MIN * 6e4 - Date.now();
    return !exam.done && left > 0 ? { over: T('Экзамен идёт'), title: T('Пробный экзамен'), sub: T('Осталось ') + mmss(left / 1000), href: '#exam', go: T('Вернуться') }
      : { over: T('Экзамен закончен'), title: T('Пробный экзамен'), sub: T('Посмотрите разбор ответов'), href: '#exam', go: T('Открыть') };
  }
  const state = new Map(TASKS.map(t => [t, taskState(t).kind])), step = (t, over, go) => ({ over, title: titleOf(t), sub: T(ONE[t.type]), href: '#task-' + t.id, go });
  const draft = Object.keys(drafts).reverse().map(id => TASK[id]).find(t => t && openDraft(t));
  if (draft) return step(draft, T('Есть черновик'), T('Продолжить'));
  const count = type => TASKS.filter(t => t.type === type && state.get(t) !== 'new').length;
  const fresh = TASKS.filter(t => state.get(t) === 'new').sort((a, b) => count(a.type) - count(b.type))[0];
  if (fresh) return step(fresh, attempts.some(a => a.task) ? T('Следующее задание') : T('Первое задание'), T('Начать'));
  const again = TASKS.filter(t => state.get(t) === 'retry').sort((a, b) => lastOf(a.id).at - lastOf(b.id).at)[0];
  if (again) return step(again, T('Ещё не засчитано'), T('Попробовать снова'));
  return { over: T('Все задания засчитаны'), title: T('Пробный экзамен'), sub: T`4 задания, ${EXAM_MIN} минут`, href: '#exam', go: T('Открыть') };
}

/* ---------- progress ---------- */
function meter(label, n, of) {
  const fill = h('i');
  fill.style.width = n / of * 100 + '%';
  return h('div', { class: 'meter', role: 'progressbar', 'aria-label': label, 'aria-valuenow': n, 'aria-valuemin': 0, 'aria-valuemax': of, 'aria-valuetext': T`${n} из ${of}` }, fill);
}
function progressCard() {
  const parts = [...Object.entries(TYPE).map(([k, label]) => { const all = TASKS.filter(t => t.type === k); return [T(label), all.filter(t => taskState(t).kind === 'done').length, all.length]; }),
    [T('Упражнения'), TOPICS.filter(t => topicDone(t.id)).length, TOPICS.length]];
  const n = parts.reduce((s, p) => s + p[1], 0), of = parts.reduce((s, p) => s + p[2], 0);
  const info = h('p', { class: 'dim small' }, T('Задание засчитано, если все критерии не ниже уровня из модели DUO. Тема упражнений засчитана, если в ней не больше одной ошибки.'));
  sampler.then(s => { if (!s) info.append(T(' Без проверки через Claude задания не засчитываются.')); });
  return h('section', { class: 'card v m' }, h('div', { class: 'r b' }, h('h2', {}, T`Курс пройден на ${Math.round(n / of * 100)}%`), h('span', { class: 'dim small' }, T`${n} из ${of}`)), meter(T('Курс'), n, of),
    h('div', { class: 'parts' }, parts.map(([label, k, all]) => h('div', {}, h('div', {}, label), h('div', { class: 'dim small' }, T`${k} из ${all}`), meter(label, k, all)))), h('details', { class: 'quiet' }, h('summary', {}, T('Как это считается')), info));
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
const dayText = d => total(d) ? [d.answers && plural(d.answers, 'ответ', 'ответа', 'ответов'), d.drills && plural(d.drills, 'упражнение', 'упражнения', 'упражнений')].filter(Boolean).join(', ') : T('занятий не было');
function streak(days, today) {
  let n = 0, d = total(days.get(dayKey(today))) ? today : shift(today, -1); // today still can be done
  while (total(days.get(dayKey(d)))) { n++; d = shift(d, -1); }
  return n;
}
const RANGES = { week: 'Неделя', month: 'Месяц', quarter: '3 мес', half: 'Полгода', year: 'Год' }, WEEKS = { quarter: 13, half: 26, year: 53 };
function activityCard() {
  const days = activityByDay(), today = shift(new Date(), 0), row = d => (d.getDay() + 6) % 7, body = h('div', { class: 'v m' });
  let range = RANGES[LS.get('range')] ? LS.get('range') : 'half';
  const tabs = segmented(T('Срок'), Object.entries(RANGES).map(([k, l]) => [k, T(l)]), range, k => { range = k; LS.set('range', k); draw(); });
  const run = streak(days, today), now = days.get(dayKey(today));
  function draw() {
    const first = shift(today, WEEKS[range] ? -row(today) - (WEEKS[range] - 1) * 7 : range === 'month' ? -29 : -6), lead = row(first); // the month is the last 30 days
    const weeks = range === 'month' ? Math.ceil((30 + lead) / 7) : WEEKS[range], hint = T('Нажмите на день, чтобы увидеть, что вы делали.'), say = h('span', { class: 'dim small', role: 'status' }, hint);
    const at = (e, r, c, span) => { e.style.gridArea = `${r} / ${c} / auto / ${span ? 'span ' + span : 'auto'}`; return e; };
    const short = (d, x) => d.toLocaleDateString(locale(), x).replace('.', '');
    const grid = h('div', { class: weeks ? 'cal' : 'cal days', role: 'group', 'aria-label': T('Активность по дням') }), cells = [], seen = { answers: 0, drills: 0 };
    let active = 0, inRow = 0, best = 0; // inRow: practice days in a row up to the day being drawn
    if (weeks) {
      const wide = document.documentElement.clientWidth, room = Math.min(712, wide) - (wide > 560 ? 86 : 66) - 28; // page and card padding, weekday names
      const fit = Math.floor(room / weeks), step = fit < 11 ? 15 : Math.min(fit, 23), gap = step < 14 ? 2 : 3; // a narrow screen scrolls
      grid.style.setProperty('--cell', step - gap + 'px'); grid.style.setProperty('--gap', gap + 'px');
      if (step > 10) ['Пн', 'Ср', 'Пт'].forEach((x, i) => grid.append(at(h('span', { 'aria-hidden': 'true' }, T(x)), i * 2 + 2, 1)));
      for (let c = 0; c < (range === 'month' ? weeks : weeks - 2); c++) { const monday = shift(first, c * 7 - lead); if (monday.getDate() <= 7) grid.append(at(h('span', { 'aria-hidden': 'true' }, short(monday, { month: 'short' })), 1, c + 2, 3)); else if (range === 'month' && !c && shift(monday, 7).getDate() > 7) grid.append(at(h('span', { 'aria-hidden': 'true' }, short(first, { month: 'short' })), 1, 2, 2)); }
    } else for (let i = 0; i < 7; i++) grid.append(h('span', { 'aria-hidden': 'true' }, short(shift(first, i), { weekday: 'short' })));
    for (let d = first; d <= today; d = shift(d, 1)) {
      const info = days.get(dayKey(d)), text = `${when(d)}: ${dayText(info)}`, c = Math.floor((cells.length + (weeks ? lead : 0)) / 7);
      const e = h('button', { type: 'button', class: 'l' + level(total(info)), tabindex: -1, 'aria-label': text, onclick: () => { say.textContent = text; } }, !weeks && String(d.getDate()));
      if (weeks) at(e, row(d) + 2, 2 + c);
      e.style.setProperty('--c', c);
      inRow = total(info) ? inRow + 1 : 0; best = Math.max(best, inRow);
      if (total(info)) { active++; seen.answers += info.answers; seen.drills += info.drills; }
      cells.push(e);
    }
    cells.at(-1).tabIndex = 0;
    grid.append(...cells);
    grid.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.matches('button')) say.textContent = e.target.getAttribute('aria-label'); });
    const [side, up] = weeks ? [7, 1] : [1, 7];
    grid.addEventListener('keydown', e => {
      const move = { ArrowLeft: -side, ArrowRight: side, ArrowUp: -up, ArrowDown: up }[e.key], i = cells.indexOf(document.activeElement), next = cells[i + move];
      if (!move) return;
      e.preventDefault();
      if (next) { cells[i].tabIndex = -1; next.tabIndex = 0; next.focus(); }
    });
    const scroll = h('div', { class: 'scroll fade' }, grid), compact = range === 'month' || range === 'quarter';
    // A short period leaves room next to the squares: its totals stand there.
    const totals = compact && h('dl', { class: 'totals' }, [[T('Дни с занятиями'), T`${active} из ${cells.length}`], [T('Лучшая серия'), plural(best, 'день', 'дня', 'дней')], [T('Ответы'), seen.answers], [T('Упражнения'), seen.drills]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v)))));
    body.replaceChildren(compact ? h('div', { class: 'beside' }, scroll, h('div', { class: 'side' }, totals)) : scroll, ...(compact ? [] : [h('p', {}, active ? T`${dayText(seen)}, занятия в ${active} из ${cells.length} дней` : T('занятий не было'))]),
      h('div', { class: 'r b' }, say, h('span', { class: 'key dim small', 'aria-hidden': 'true' }, T('меньше'), [0, 1, 2, 3, 4].map(l => h('i', { class: 'l' + l })), T('больше'))));
    requestAnimationFrame(() => { scroll.scrollLeft = scroll.scrollWidth; }); // the newest days are at the right
  }
  draw();
  return h('section', { class: 'card v m' }, h('div', { class: 'r b' }, h('h2', {}, T('Активность')), h('span', { class: 'dim small' }, [run > 0 && plural(run, 'день', 'дня', 'дней') + T(' подряд'), total(now) ? T('сегодня: ') + dayText(now) : T('сегодня занятий ещё не было')].filter(Boolean).join(', '))), tabs.box, body);
}
