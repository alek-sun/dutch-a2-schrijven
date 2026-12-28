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
  const all = everyTask(), state = new Map(all.map(t => [t, taskState(t).kind])), step = (t, over, go) => ({ over, title: titleOf(t), sub: T(ONE[t.type]), href: '#task-' + t.id, go });
  const draft = Object.keys(drafts).reverse().map(id => TASK[id]).find(t => t && openDraft(t));
  if (draft) return step(draft, T('Есть черновик'), T('Продолжить'));
  if (planned()) {
    const type = weakest(), t = nextOf(type);
    return t ? step(t, T('Следующее задание'), T('Начать')) : { over: T('Все задания этого типа засчитаны'), title: T('Новое задание от Claude'), sub: T(ONE[type]), href: '#new-' + type, go: T('Открыть') };
  }
  const count = type => all.filter(t => t.type === type && state.get(t) !== 'new').length;
  const fresh = all.filter(t => state.get(t) === 'new').sort((a, b) => count(a.type) - count(b.type))[0];
  if (fresh) return step(fresh, attempts.some(a => a.task) ? T('Следующее задание') : T('Первое задание'), T('Начать'));
  const again = all.filter(t => state.get(t) === 'retry').sort((a, b) => lastOf(a.id).at - lastOf(b.id).at)[0];
  if (again) return step(again, T('Ещё не засчитано'), T('Попробовать снова'));
  return { over: T('Все задания засчитаны'), title: T('Пробный экзамен'), sub: T`4 задания, ${EXAM_MIN} минут`, href: '#exam', go: T('Открыть') };
}

/* ---------- plan for the exam ---------- */
const STEADY = 3; // the latest tasks of a type that must all be passed
const EXAM_SOON = 21, EXAM_EVERY = 7; // days: when mock exams start and how often they are suggested
const examDay = () => { const [y, m, d] = (attempts.find(a => a.id === 'plan')?.date || '').split('-').map(Number); return d ? new Date(y, m - 1, d) : null; };
const daysLeft = () => { const d = examDay(); return d && Math.round((d - shift(new Date(), 0)) / 864e5); };
const planned = () => daysLeft() > 0;
// The date is a saved row too. Its time keeps it among the newest rows.
function setExamDay(date) {
  const old = attempts.filter(a => a.id !== 'plan');
  attempts = [{ id: 'plan', at: Math.max(Date.now(), date ? new Date(date).getTime() : 0), date, t: Date.now(), p: stamp() }, ...old].sort((a, b) => b.at - a.at);
  keep(); sync();
}
// Results of the latest tasks of a type, one per task, the newest first.
function latest(type, before = Infinity) {
  const seen = new Set();
  return attempts.filter(a => a.scores && a.at < before && TASK[a.task]?.type === type && !seen.has(a.task) && seen.add(a.task)).slice(0, STEADY).map(a => passed(TASK[a.task], a));
}
const steady = (type, before) => latest(type, before).filter(Boolean).length;
const lastAt = type => attempts.find(a => TASK[a.task]?.type === type)?.at || 0;
const weakest = () => Object.keys(TYPE).sort((a, b) => steady(a) - steady(b) || lastAt(a) - lastAt(b))[0];
// The next task of a type: a new one, the learner's own first, then the one not passed for the longest time.
function nextOf(type) {
  const list = everyTask().filter(t => t.type === type).map(t => [t, taskState(t).kind]), of = kind => list.filter(x => x[1] === kind).map(x => x[0]);
  return of('new').sort((a, b) => !!b.made - !!a.made)[0] || of('retry').sort((a, b) => lastOf(a.id).at - lastOf(b.id).at)[0];
}
function todayList() {
  const start = shift(new Date(), 0).getTime(), now = attempts.filter(a => a.at >= start), written = now.filter(a => TASK[a.task]).length, due = dueMistakes().length, open = toFix().length, list = [];
  if (due) list.push([false, T('Повторить ошибки'), open ? String(open) : '', '#drills-mine']);
  else if (now.some(a => a.drill === 'mine' && a.at <= Date.now())) list.push([true, T('Повторить ошибки'), T('готово'), '#drills']);
  const learn = dueWords().length;
  if (learn) list.push([false, T('Повторить слова'), String(learn), '#drills-words']);
  else if (now.some(a => a.drill === 'words' && a.at <= Date.now())) list.push([true, T('Повторить слова'), T('готово'), '#words']);
  const mock = attempts.filter(a => a.exam && a.exam < start).reduce((m, a) => Math.max(m, a.exam), 0), mockToday = now.some(a => a.exam >= start);
  if (daysLeft() <= EXAM_SOON && start - mock > (EXAM_EVERY - 1) * 864e5) list.push([mockToday, T('Пробный экзамен'), mockToday ? T('готово') : T`${EXAM_MIN} минут`, '#exam']);
  else {
    // What was missing this morning, spread over the days that are left.
    const missing = Object.keys(TYPE).reduce((n, k) => n + STEADY - steady(k, start), 0), goal = Math.min(4, Math.max(1, Math.ceil(missing / daysLeft())));
    list.push([written >= goal, T('Написать задания'), written >= goal ? T('готово') : T`${written} из ${goal}`, nextStep().href]);
  }
  return list;
}
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let dating = false; // the date form is open
function planCard() {
  if (!switching) dating = false;
  const box = h('section', { class: 'card v m' }), left = daysLeft(), day = examDay();
  const form = () => {
    dating = true;
    const today = isoDay(new Date()), inp = h('input', { type: 'date', id: 'exam-day', min: today, value: left >= 0 && day ? isoDay(day) : '' }), msg = h('p', { class: 'low small', role: 'status' });
    const save = v => { setExamDay(v); route(); };
    box.replaceChildren(h('h2', {}, T('Дата экзамена')), h('label', { class: 'date' }, h('span', { class: 'dim small' }, T('День, когда вы сдаёте письмо')), inp), msg,
      h('div', { class: 'r' }, btn(T('Сохранить'), () => inp.value >= today && inp.value < '2100' ? save(inp.value) : msg.replaceChildren(T('Выберите сегодняшний день или более поздний.')), 'go'), btn(T('Отмена'), () => { dating = false; draw(); }), day && btn(T('Убрать дату'), () => save(''), 'link')));
    if (!switching) inp.focus();
  };
  const draw = () => {
    if (!day || left < 0) return box.replaceChildren(h('div', { class: 'r b' }, h('div', { class: 'grow' }, h('h2', {}, day ? T`Экзамен был ${when(day)}` : T('Когда у вас экзамен?')), h('p', { class: 'dim small' }, day ? T('Если будет ещё один, укажите новую дату.') : T('Здесь появятся оставшиеся дни, слабые места и план на сегодня.'))), btn(T('Указать дату'), form)));
    const head = h('div', { class: 'r b' }, h('h2', {}, left ? T`До экзамена ${plural(left, 'день', 'дня', 'дней')}` : T('Экзамен сегодня. Удачи!')), h('span', { class: 'dim small' }, when(day), ' ', btn(T('Изменить'), form, 'link')));
    if (!left) return box.replaceChildren(head);
    const types = Object.keys(TYPE), weak = weakest(), ready = types.filter(k => steady(k) === STEADY).length;
    const info = h('p', { class: 'dim small' }, T('Часть готова, когда засчитаны три последних задания этого типа. Это ориентир по оценкам Claude, а не прогноз результата.'));
    sampler.then(s => { if (!s) info.append(T(' Без проверки через Claude задания не засчитываются.')); });
    box.replaceChildren(head, h('div', { class: 'parts' }, types.map(k => h('div', {}, h('div', {}, T(TYPE[k])), h('div', { class: 'dim small' }, steady(k) === STEADY ? h('span', { class: 'ok' }, T('готово')) : T`${steady(k)} из ${STEADY}`), meter(T(TYPE[k]), steady(k), STEADY)))),
      h('p', {}, ready === types.length ? T('Все четыре части готовы. Пишите понемногу, чтобы не забыть.') : T`Готово частей: ${ready} из 4. Сейчас важнее всего: ${T(TYPE[weak]).toLowerCase()}.`),
      h('div', {}, h('h3', {}, T('План на сегодня')), h('ul', { class: 'list' }, todayList().map(([done, label, info, href]) => h('li', {}, h('a', { href }, dot(done ? 'done' : 'new'), h('b', {}, label), h('span', {}, info)))))),
      h('details', { class: 'quiet' }, h('summary', {}, T('Как это считается')), info));
  };
  dating ? form() : draw();
  return box;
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
  if (everyTask().length > TASKS.length) info.append(' ' + T('Задания, которые придумал Claude, в курс не входят.'));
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
