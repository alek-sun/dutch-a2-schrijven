// Pages and routing.
const NAV = [['tasks', 'Главная'], ['exam', 'Экзамен'], ['drills', 'Упражнения'], ['history', 'Ответы'], ['notes', 'Шпаргалка']];
const EXAM_MIN = 40;
const leave = [];
const onLeave = f => leave.push(f);
const cleanUp = () => leave.splice(0).forEach(f => f());
const page = (...kids) => $('#app').replaceChildren(h('div', { class: 'v' }, kids));
const lastOf = id => attempts.find(a => a.task === id);
// Tasks never done come first, then the ones done longest ago.
const byNeed = list => shuffle(list).sort((a, b) => (lastOf(a.id)?.at || 0) - (lastOf(b.id)?.at || 0));
const scoreText = a => a.scores ? T`${sum(a.scores)} из ${maxOf(TASK[a.task])}` : T('без оценки');
const when = at => new Date(at).toLocaleDateString(locale(), { day: 'numeric', month: 'long' });

/* ---------- home ---------- */
const card = (...kids) => h('section', { class: 'card v' }, kids);
function tasksPage() {
  let type = LS.get('type', 'mail');
  const next = nextStep(), list = h('div'), tabs = segmented(T('Тип задания'), Object.entries(TYPE).map(([k, l]) => [k, T(l)]), type, k => { type = k; LS.set('type', k); draw(); });
  // A new list element replays its fade-in.
  const draw = () => list.replaceChildren(h('ul', { class: 'list fade' }, TASKS.filter(t => t.type === type).sort((a, b) => !!sourceOf(b)?.duo - !!sourceOf(a)?.duo).map(t => { const s = taskState(t); return h('li', {}, h('a', { href: '#task-' + t.id }, dot(s.kind), h('b', {}, titleOf(t), ' ', tagOf(t)), h('span', {}, s.text))); })));
  draw();
  page(h('h1', {}, T('Письмо на экзамене А2')),
    h('section', { class: 'card next r b' }, h('div', {}, h('p', { class: 'dim small' }, next.over), h('h2', {}, next.title), h('p', { class: 'dim small' }, next.sub)), h('a', { class: 'btn go', href: next.href }, next.go)),
    progressCard(), activityCard(), h('section', { class: 'card v m' }, h('h2', {}, T('Задания')), tabs.box, list));
}
// `help` makes the words clickable; it stays off while the mock exam is running.
const situation = (t, help) => h('div', { class: 'sit' }, h('p', { lang: 'nl' }, help ? live(t.sit) : t.sit), h('ul', { lang: 'nl' }, t.points.map(p => h('li', {}, help ? live(p) : p))),
  help && h('p', { class: 'dim small' }, T('Нажмите на слово или подчёркнутую фразу, чтобы увидеть объяснение.')));
const lines = list => h('div', {}, list.map(s => h('div', { class: 'tr' }, h('p', { lang: 'nl' }, h('b', {}, s.nl)), h('p', {}, s.ru), s.info && h('p', { class: 'dim small' }, s.info))));
function translation(t) {
  const x = translationOf(t);
  return h('details', {}, h('summary', {}, T('Перевод и объяснения')), h('div', { class: 'v' }, lines(x.sit), h('div', {}, h('h3', {}, T('Что нужно написать')), lines(x.points)),
    x.fields.length > 0 && h('div', {}, h('h3', {}, T('Поля анкеты')), lines(x.fields))));
}
function answerFields(t, val, onChange, help) {
  const v = { ...val }, set = (k, x) => { v[k] = x; onChange({ ...v }); };
  const common = { lang: 'nl', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', autocomplete: 'off' };
  if (t.fields) return h('div', { class: 'fields' },
    t.fields.map((f, i) => h('label', { class: f.open && 'wide' }, h('span', { lang: 'nl' }, help ? live(f.l) : f.l),
      h(f.open ? 'textarea' : 'input', { ...common, id: `a-${t.id}-${i}`, class: f.open && 'few', value: v['f' + i] || '', oninput: e => set('f' + i, e.target.value) }))),
    h('p', { class: 'dim small wide' }, T('Личные данные можно придумать.')));
  const words = h('span', { class: 'dim small', 'aria-live': 'off' });
  const count = () => { const n = (v.text || '').trim().split(/\s+/).filter(Boolean).length; words.textContent = n ? plural(n, 'слово', 'слова', 'слов') : '\u00a0'; };
  count();
  return h('label', {}, h('span', { lang: t.open && 'nl' }, t.open ? help ? live(t.open) : t.open : T('Ваш текст')), h('textarea', { ...common, id: 'a-' + t.id, value: v.text || '', oninput: e => { set('text', e.target.value); count(); } }), words);
}
const modelOf = t => h('details', {}, h('summary', {}, T('Образец ответа')), h('div', { class: 'v s' }, h('p', { class: 'pre', lang: 'nl' }, live(t.model)), h('details', {}, h('summary', {}, T('Перевод образца')), lines(translationOf(t).model))));
// Blocks of a marked answer: the verdict, the mistakes, better ways to say it, the corrected text.
function feedbackParts(t, r) {
  const low = keysOf(t).filter(k => r.scores[k] < BASE[k]);
  return [[
    h('div', { class: 'verdict' }, ring(sum(r.scores), maxOf(t), !low.length),
      h('p', { class: low.length ? 'low' : 'ok' }, low.length ? T('Пока не засчитано. Ниже нужного уровня: ') + low.map(k => T(LABEL[k]).toLowerCase()).join(', ') + '.' : T('Засчитано: все критерии не ниже уровня из модели DUO.'))),
    h('div', { class: 'score' }, keysOf(t).flatMap(k => [h('span', { class: low.includes(k) && 'low' }, T(LABEL[k])), pips(r.scores[k], MAX[k]), h('span', { class: low.includes(k) && 'low' }, T`${r.scores[k]} из ${MAX[k]}`)])),
    r.summary && h('p', {}, say(r.summary)),
    r.missing?.length ? h('div', {}, h('h3', {}, T('Не хватает')), h('ul', { class: 'rules' }, r.missing.map(m => h('li', {}, say(m))))) : null],
    r.errors?.length ? h('div', {}, h('h3', {}, T('Что исправить')), r.errors.map(errorRow)) : null,
    r.tips?.length ? h('div', {}, h('h3', {}, T('Как сказать лучше')), r.tips.map(tipRow)) : null,
    r.corrected ? h('div', { class: 'v s' }, h('h3', {}, T('Ваш текст без ошибок')), h('p', { class: 'pre', lang: 'nl' }, r.corrected)) : null];
}
const feedback = (t, r) => h('div', { class: 'v' }, feedbackParts(t, r));
// One version stays on the line of the fragment, several become a list.
const fixRow = (from, e) => h('div', { class: 'err' }, e.more?.length
  ? [h('p', { lang: 'nl' }, from), h('ul', { class: 'opts', lang: 'nl' }, [e.right, ...e.more].map(x => h('li', {}, h('ins', {}, x))))]
  : h('p', { lang: 'nl' }, from, ' → ', h('ins', {}, e.right)), h('p', { class: 'dim small' }, say(e.why)));
const errorRow = e => fixRow(h('del', {}, e.wrong), e), tipRow = e => fixRow(h('span', {}, e.from), e);
const selfCheck = () => h('div', { class: 'v s' }, h('h3', {}, T('Проверьте себя')), h('ul', { class: 'rules' }, notes().at(-1).text.split('\n').map(x => h('li', {}, x))));
function busy(text, ctl, since = Date.now()) {
  const time = () => mmss(Math.floor((Date.now() - since) / 1000)), s = h('span', { class: 'dim', 'aria-hidden': 'true' }, time()), iv = setInterval(() => { s.textContent = time(); }, 1000);
  onLeave(() => clearInterval(iv));
  return h('div', { class: 'r', role: 'status' }, h('span', {}, text), s, btn(T('Остановить'), () => ctl.abort(), 'link'));
}
const record = (t, text, r, extra) => addAttempt({ task: t.id, title: t.title, text: text.slice(0, 4000), ...(r || {}), ...extra });

// The check of the open task. It outlives a language switch, but not leaving the page.
let marking = null;
function startMarking(t, text) {
  const c = marking = { id: t.id, ctl: new AbortController(), since: Date.now() };
  c.done = sampler.then(s => s ? checkWriting(t, text, c.ctl.signal) : null).then(r => { c.r = r; record(t, text, r); }, e => { c.error = e; }).then(() => { c.over = true; });
  return c;
}
function taskPage(id) {
  const t = TASK[id];
  if (!t) return tasksPage();
  const out = h('div', { class: 'v' }), box = h('div');
  let v = drafts[id] || {}, old = null;
  const erase = btn(T('Очистить'), () => { const back = old; old = back ? null : v; v = back || {}; setDraft(id, back); marking = null; out.replaceChildren(); draw(); }, 'link');
  const show = () => { erase.textContent = old ? T('Вернуть текст') : T('Очистить'); erase.hidden = !old && !hasText(t, v); };
  const draw = () => { box.replaceChildren(answerFields(t, v, x => { v = x; old = null; setDraft(id, hasText(t, x) ? x : null); show(); }, true)); show(); };
  const next = () => h('div', { class: 'r' }, btn(T('Следующее задание'), () => { location.hash = 'task-' + byNeed(TASKS.filter(x => x.type === t.type && x.id !== id))[0].id; }, 'go'), btn(T('Исправить текст'), () => { marking = null; out.replaceChildren(); $('textarea,input', box).focus(); }));
  const result = c => {
    if (c.error) { const m = failText(c.error); return out.replaceChildren(...(m ? [h('p', { class: 'low', role: 'status' }, m), modelOf(t)] : [])); }
    if (!c.r) return out.replaceChildren(card(h('p', { class: 'dim' }, T('Проверка через Claude работает через server.py или на странице claude.ai. Здесь сверьте ответ сами.')), selfCheck(), modelOf(t), next()));
    const [verdict, errors, tips, corrected] = feedbackParts(t, c.r);
    out.replaceChildren(card(verdict, next()), ...[errors, tips].filter(Boolean).map(x => card(x)), card(corrected, modelOf(t)));
  };
  const follow = async c => {
    if (c.over) return result(c);
    let left = false; onLeave(() => { left = true; if (!switching) c.ctl.abort(); });
    go.disabled = true; out.replaceChildren(card(busy(T('Claude проверяет текст'), c.ctl, c.since)), skeleton());
    await c.done;
    if (left) return;
    go.disabled = false; result(c);
    if (c.r) out.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  const go = btn(T('Проверить'), () => hasText(t, v) ? follow(startMarking(t, textOf(t, v))) : out.replaceChildren(h('p', { role: 'status' }, T('Сначала напишите ответ.'))), 'go');
  draw();
  page(h('div', { class: 'v s' }, h('a', { class: 'back', href: '#tasks' }, T('Все задания')), h('h1', {}, titleOf(t)), h('p', { class: 'dim' }, T(ONE[t.type]), ' ', tagOf(t))), card(situation(t, true), h('div', {}, translation(t),
    h('details', {}, h('summary', {}, T('Подсказка: как начать предложения')), h('ul', { class: 'rules', lang: 'nl' }, t.starts.map(s => h('li', {}, live(s)))))), sourceNote(t)),
    card(box, h('div', { class: 'r' }, go, erase)), out);
  if (switching && marking?.id === id) follow(marking); else marking = null;
}

/* ---------- mock exam ---------- */
function examPage() {
  if (exam) return exam.done ? examResult() : examRun();
  page(h('h1', {}, T('Пробный экзамен')), card(
    h('ul', { class: 'facts' }, [['4', T('задания')], [EXAM_MIN, T('минут')], ['0', T('подсказок')]].map(([n, l]) => h('li', {}, h('b', {}, n), l))),
    h('p', {}, T('К прошлым заданиям можно возвращаться. Если закрыть страницу, время продолжит идти.')),
    h('div', {}, btn(T('Начать экзамен'), () => { setExam({ ids: shuffle(Object.keys(TYPE)).map(k => byNeed(TASKS.filter(t => t.type === k))[0].id), i: 0, start: Date.now(), ans: {} }); route(); }, 'go')),
    h('p', { class: 'dim small' }, T('На настоящем экзамене пишут ручкой на бумаге. Попробуйте хотя бы раз написать ответы от руки.'))), sourcesCard());
}
function examRun() {
  const x = exam, end = x.start + EXAM_MIN * 6e4, clock = h('span', { class: 'clock', role: 'timer' }), tabs = segmented(T('Задания'), x.ids.map((_, n) => [n, String(n + 1)]), x.i, n => show(n)), box = h('div', { class: 'v' });
  const finish = () => { cleanUp(); setExam({ ...exam, done: Date.now() }); route(); };
  const tick = () => { const s = (end - Date.now()) / 1000; clock.textContent = mmss(s); clock.classList.toggle('low', s < 300); if (s <= 0) finish(); };
  const isDone = id => hasText(TASK[id], exam.ans[id]);
  const drawTabs = () => { tabs.set(exam.i); x.ids.forEach((id, n) => tabs.buttons[n].replaceChildren(h('span', { class: 'wide-only' }, T('Задание ')), String(n + 1), isDone(id) ? h('span', { class: 'ok' }, ' ✓') : '')); };
  const show = i => {
    setExam({ ...exam, i }); drawTabs();
    const t = TASK[x.ids[i]], nav = h('div', { class: 'r' });
    const ask = () => { const n = x.ids.filter(id => !isDone(id)).length; nav.replaceChildren(h('span', {}, n ? T`Без ответа: ${n}. Закончить?` : T('Закончить экзамен?')), btn(T('Да, закончить'), finish, 'go'), btn(T('Вернуться'), drawNav)); };
    const drawNav = () => nav.replaceChildren(i < 3 ? btn(T('Следующее задание'), () => show(i + 1), 'go') : btn(T('Закончить экзамен'), ask, 'go'), ...(i < 3 ? [btn(T('Закончить раньше'), ask, 'link')] : []));
    drawNav();
    box.replaceChildren(h('div', { class: 'v fade' }, h('p', { class: 'dim' }, T(ONE[t.type])), situation(t), answerFields(t, exam.ans[t.id], v => { const was = isDone(t.id); setExam({ ...exam, ans: { ...exam.ans, [t.id]: v } }); if (was !== isDone(t.id)) drawTabs(); }), nav));
    scrollTo(0, 0);
  };
  if (Date.now() >= end) return finish();
  page(h('div', { class: 'r b stick' }, h('h1', {}, T('Экзамен')), clock), h('section', { class: 'card v' }, tabs.box, box));
  const iv = setInterval(tick, 500); onLeave(() => clearInterval(iv));
  show(x.i); tick();
}
let examBusy = false;
function examResult() {
  const x = exam, out = h('div'), body = h('div', { class: 'v' }), res = () => exam.res || {};
  const answered = x.ids.filter(id => hasText(TASK[id], x.ans[id])), todo = () => answered.filter(id => !res()[id]);
  const total = x.ids.reduce((a, id) => a + maxOf(TASK[id]), 0), base = x.ids.reduce((a, id) => a + keysOf(TASK[id]).reduce((b, k) => b + BASE[k], 0), 0);
  const draw = () => {
    const got = Object.values(res()).reduce((a, r) => a + sum(r.scores), 0);
    body.replaceChildren(
      answered.length && !todo().length ? h('div', { class: 'verdict' }, ring(got, total, got >= base), h('p', { class: 'dim small' }, T`Уровень, выделенный в модели DUO по всем критериям, даёт ${base}. Это ориентир, а не проходной балл.`))
        : h('p', {}, answered.length ? T`Ответов: ${answered.length} из 4. Проверено: ${Object.keys(res()).length}.` : T('Ответов нет.')),
      h('ul', { class: 'list' }, x.ids.map((id, n) => { const t = TASK[id], r = res()[id], a = answered.includes(id); return h('li', {}, h('details', {}, h('summary', { class: 'row' }, h('b', {}, `${n + 1}. ${titleOf(t)}`), h('span', {}, r ? T`${sum(r.scores)} из ${maxOf(t)}` : a ? T('не проверено') : T('нет ответа'))),
        h('div', { class: 'v' }, situation(t, true), h('div', {}, translation(t)), sourceNote(t), a && h('div', { class: 'say' }, h('h3', {}, T('Ваш ответ')), h('p', { class: 'pre', lang: 'nl' }, textOf(t, x.ans[id]))), r && feedback(t, r), modelOf(t)))); })));
  };
  const check = btn(T('Проверить ответы'), async () => {
    const ctl = new AbortController(); let left = false; onLeave(() => { left = true; ctl.abort(); if (!switching) examBusy = false; });
    check.disabled = examBusy = true;
    try {
      for (const id of todo()) {
        const t = TASK[id], text = textOf(t, x.ans[id]);
        out.replaceChildren(busy(T('Claude проверяет: ') + titleOf(t).toLowerCase(), ctl));
        const r = await checkWriting(t, text, ctl.signal);
        record(t, text, r, { exam: x.start });
        setExam({ ...exam, res: { ...res(), [id]: r } });
        if (left) return;
        draw();
      }
      out.replaceChildren(); check.hidden = true;
    } catch (e) { if (left) return; const m = failText(e); out.replaceChildren(m ? h('p', { class: 'low', role: 'status' }, m) : ''); }
    check.disabled = examBusy = false;
  }, 'go');
  check.hidden = !todo().length;
  const close = btn(T('Завершить'), () => { for (const id of todo()) record(TASK[id], textOf(TASK[id], x.ans[id]), null, { exam: x.start }); setExam(null); route(); });
  draw();
  page(h('h1', {}, T('Экзамен закончен')), card(body, out, h('div', { class: 'r' }, check, close)));
  if (switching && examBusy) check.click(); // the interrupted text is checked again
  sampler.then(s => { if (!s && check.isConnected && todo().length) { check.hidden = true; out.replaceChildren(h('p', { class: 'dim' }, T('Проверка через Claude работает через server.py или на странице claude.ai. Здесь сверьте ответы с образцами.'))); } });
}

/* ---------- drills ---------- */
const parse = l => { const [k, a, b, c] = l.split('|'); return k === 'o' ? { k, a: a.split('/'), ru: b } : k === 'g' ? { k, q: a, a: b.split('/'), ru: c } : { k, q: a, a: b.split('/'), why: c }; };
// Questions of a topic with the translation or rule in the current language.
function questions(t) {
  const list = t.rows.split('\n').map((l, i) => ({ ...parse(l), key: t.id + i }));
  if (!isEn()) return list;
  const en = EN.DRILLS[t.id][1].split('\n');
  return list.map((d, i) => ({ ...d, [d.k === 'f' ? 'why' : 'ru']: en[i], q: d.q?.replace(/\(([^)]+)\)$/, (m, x) => EN.HINTS[x] ? `(${EN.HINTS[x]})` : m) }));
}
function drillsPage(id) {
  const topic = TOPICS.find(t => t.id === id), open = openMistakes();
  if (topic) return drillRun({ id, title: topicName(topic), topic, list: questions(topic) });
  if (id === 'mix') return drillRun({ id, title: T('Упражнения по всем темам'), list: TOPICS.flatMap(questions) });
  // The least corrected and oldest mistakes come first.
  if (id === 'mine' && (open.length || switching && run?.id === id)) return drillRun({ id, title: T('Мои ошибки'), list: open.reverse().sort((a, b) => a.ok - b.ok).slice(0, 8).map(m => ({ k: 'f', q: m.wrong, a: [m.right, ...(m.more || [])], why: m.why, tag: m.tag, done: ok => markMistake(m, ok) })) });
  page(h('h1', {}, T('Упражнения')), h('p', {}, T('Короткая разминка: собрать предложение, вставить слово, исправить ошибку.')),
    h('section', { class: 'card next r b' }, h('div', {}, h('h2', {}, T('Тренировка своих ошибок')), h('p', { class: 'dim small' }, open.length ? T`Осталось исправить: ${open.length}. Ошибка уходит, когда вы дважды исправили её с первой попытки.` : mistakes().length ? T('Все ошибки исправлены.') : T('Здесь появятся фразы из ваших текстов, когда Claude найдёт в них ошибки.'))),
      open.length > 0 && h('a', { class: 'btn go', href: '#drills-mine' }, T('Начать'))),
    h('section', { class: 'card v m' }, h('div', {}, h('a', { class: 'btn', href: '#drills-mix' }, T('Восемь вопросов по всем темам'))),
      h('ul', { class: 'list' }, TOPICS.map(t => { const b = drillBest(t.id); return h('li', {}, h('a', { href: '#drills-' + t.id }, dot(topicDone(t.id) ? 'done' : b ? 'retry' : 'new'), h('b', {}, topicName(t)), h('span', {}, b ? T`${b.right} из ${b.total}` : plural(questions(t).length, 'вопрос', 'вопроса', 'вопросов')))); }))),
    h('p', { class: 'dim small' }, h('b', {}, T('Источник: ')), T('упражнения придуманы для этого приложения. На экзамене такого формата нет.')));
}
let run = null; // the drill on the screen: a language switch continues it
function drillRun({ id, title, topic, list }) {
  if (switching && run?.id === id) { const now = d => list.find(x => x.key && x.key === d.key) || d; run.queue = run.queue.map(now); }
  else { const start = shuffle(list).slice(0, 8); run = { id, total: start.length, queue: start, n: 0, right: 0, now: {} }; }
  const s = run, bar = h('i'), box = h('div', { class: 'v' });
  // A mistake in capitals or punctuation only is compared letter by letter.
  const same = (a, b, q) => q && norm(a) === norm(q) ? a.trim().replace(/[’‘`]/g, "'") === b.trim().replace(/[’‘`]/g, "'") : norm(a) === norm(b);
  const show = () => {
    bar.style.width = s.n / s.queue.length * 100 + '%';
    if (s.n === s.queue.length) {
      if (!s.saved) { s.saved = true; addDrill(id, s.right, s.total); }
      const good = s.total - s.right <= DRILL_SLIPS, left = openMistakes().length;
      box.replaceChildren(h('div', { class: 'verdict' }, ring(s.right, s.total, good), h('div', {}, topic && h('h2', { class: good ? 'ok' : 'low' }, good ? T('Тема засчитана') : T('Пока не засчитано')), h('p', { class: 'dim' }, T('Верно с первого раза.'), topic && !good && T(' Можно ошибиться не больше одного раза.')),
        id === 'mine' && h('p', {}, left ? T`Осталось исправить: ${left}.` : T('Все ошибки исправлены.')))),
      h('div', { class: 'r' }, (id !== 'mine' || left > 0) && btn(T('Ещё раз'), route, 'go'), h('a', { class: 'btn', href: '#drills' }, T('Все темы'))));
      return;
    }
    const d = s.queue[s.n], now = s.now, out = h('div', { class: 'v s', role: 'status' }), nav = h('div', { class: 'r' });
    let read, field;
    const fill = a => d.k === 'g' ? d.q.replace(/ \([^)]*\)$/, '').replace('___', d.q.startsWith('___') ? a[0].toUpperCase() + a.slice(1) : a) : a;
    const reveal = () => {
      const more = d.a.slice(1).map(fill);
      box.querySelectorAll('.work button,.work input').forEach(b => { b.disabled = true; });
      out.className = 'v s answer ' + (now.ok ? 'yes' : 'no');
      out.replaceChildren(h('h3', { class: now.ok ? 'ok' : 'low' }, now.ok ? T('Верно') : T('Неверно')), h('p', { lang: 'nl' }, fill(d.a[0])),
        ...(more.length ? [h('div', {}, h('p', { class: 'dim small' }, T('Можно и так:')), h('ul', { class: 'opts', lang: 'nl' }, more.map(x => h('li', {}, x))))] : []), h('p', { class: 'dim' }, say(d.ru || d.why)));
      const go = btn(T('Дальше'), () => { s.n++; s.now = {}; show(); }, 'go'); nav.replaceChildren(go); if (!switching) go.focus();
    };
    const check = () => {
      const val = read(); if (!val) return;
      now.ok = d.a.some(a => same(a, val, d.done && d.q));
      if (s.n < s.total) { if (now.ok) s.right++; else s.queue.push(d); d.done?.(now.ok); }
      reveal();
    };
    if (d.k === 'o') {
      const words = d.a[0].split(' '), slot = h('div', { class: 'tiles slot', lang: 'nl' }), rest = h('div', { class: 'tiles', lang: 'nl' });
      const picked = now.picked ??= [words[0]], pool = now.pool ??= shuffle(words.slice(1));
      const draw = () => {
        slot.replaceChildren(...picked.map((w, i) => i ? btn(w, () => { pool.push(...picked.splice(i, 1)); draw(); }) : h('button', { type: 'button', disabled: true }, w)));
        rest.replaceChildren(...pool.map((w, i) => btn(w, () => { picked.push(...pool.splice(i, 1)); draw(); })));
      };
      draw(); read = () => pool.length ? '' : picked.join(' ');
      field = h('div', { class: 'v' }, h('p', { class: 'dim' }, T('Соберите предложение')), h('p', { class: 'q' }, d.ru), slot, rest);
    } else {
      const inp = h('input', { id: 'drill', lang: 'nl', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', class: 'q', 'aria-label': d.k === 'g' ? T('Пропущенное слово') : T('Исправленное предложение'), value: now.val ?? (d.k === 'f' ? d.q : ''), oninput: () => { now.val = inp.value; }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); check(); } } });
      read = () => inp.value.trim();
      field = h('div', { class: 'v' }, h('p', { class: 'dim' }, d.k === 'g' ? T('Вставьте слово') : T('Исправьте ошибку') + (d.tag ? ': ' + T(d.tag) : '')), d.k === 'g' && h('p', { class: 'q', lang: 'nl' }, d.q), inp);
    }
    field.classList.add('work');
    nav.append(btn(T('Проверить'), check, 'go'));
    box.replaceChildren(h('div', { class: 'v fade' }, field, out, nav));
    if (now.ok !== undefined) reveal(); else if (!switching) $('input', field)?.focus();
  };
  page(h('div', { class: 'v s' }, h('a', { class: 'back', href: '#drills' }, T('Все темы')), h('h1', {}, title)), card(h('div', { class: 'bar', 'aria-hidden': 'true' }, bar), box));
  show();
}

/* ---------- errors, history, cheat sheet ---------- */
const answersHead = cur => [h('h1', {}, T('Мои ответы')), segmented(T('Мои ответы'), [['history', T('История')], ['errors', T('Ошибки')]], cur).box];
const fixedRow = m => { const row = errorRow(m); if (m.ok >= FIXED) row.append(h('p', { class: 'ok small' }, '✓ ' + T('исправлено'))); return row; };
function errorsPage() {
  const groups = {}, left = es => es.filter(m => m.ok < FIXED).length, name = tag => { const x = T(tag); return x[0].toUpperCase() + x.slice(1); };
  for (const m of mistakes()) (groups[m.tag] ??= []).push(m);
  const list = Object.entries(groups).sort((a, b) => left(b[1]) - left(a[1]) || b[1].length - a[1].length);
  page(answersHead('errors'), card(list.length
    ? [h('div', { class: 'r b' }, h('p', {}, T('Сверху темы, где ошибок больше всего.')), openMistakes().length > 0 && h('a', { class: 'btn go', href: '#drills-mine' }, T('Тренировать ошибки'))),
      h('ul', { class: 'list' }, list.map(([tag, es]) => { const t = TOPICS.find(x => x.tags.includes(tag)), k = left(es); return h('li', {}, h('details', {}, h('summary', { class: 'row' }, h('b', {}, name(tag)), h('span', {}, k ? plural(k, 'ошибка', 'ошибки', 'ошибок') : T('исправлено'))), h('div', { class: 'v' }, h('div', {}, [...es].sort((a, b) => a.ok - b.ok).slice(0, 12).map(fixedRow)), t && h('div', {}, h('a', { class: 'btn', href: '#drills-' + t.id }, T('Потренировать')))))); }))]
    : [h('p', {}, T('Здесь соберутся ошибки из проверенных текстов. Пока их нет.')), h('div', {}, h('a', { class: 'btn go', href: nextStep().href }, T('Начать задание')))]));
}
function historyPage() {
  const marked = attempts.filter(a => a.scores && TASK[a.task]), pct = l => Math.round(l.reduce((s, a) => s + sum(a.scores) / maxOf(TASK[a.task]), 0) / l.length * 100);
  page(answersHead('history'), card(attempts.some(a => TASK[a.task])
    ? [marked.length > 0 && h('p', {}, T`Последние ответы (${Math.min(5, marked.length)}): в среднем ${pct(marked.slice(0, 5))}% баллов.` + (marked.length > 5 ? T` До этого: ${pct(marked.slice(5))}%.` : '')),
      h('ul', { class: 'list' }, attempts.filter(a => TASK[a.task]).map(a => {
        const t = TASK[a.task], del = h('div', { class: 'r' }), ask = () => del.replaceChildren(btn(T('Удалить'), () => { del.replaceChildren(h('span', {}, T('Удалить без возможности вернуть?')), btn(T('Да, удалить'), () => { dropAttempt(a.id); historyPage(); }), btn(T('Оставить'), ask)); }, 'link'));
        ask();
        return h('li', {}, h('details', {}, h('summary', { class: 'row' }, h('b', {}, titleOf(t)), h('span', {}, `${when(a.at)}${a.exam ? T(', экзамен') : ''}, ${scoreText(a)}`)),
          h('div', { class: 'v' }, h('p', { class: 'pre', lang: 'nl' }, a.text), a.scores && feedback(t, a), h('div', { class: 'r' }, h('a', { class: 'btn', href: '#task-' + t.id }, T('Открыть задание')), del))));
      }))]
    : [h('p', {}, T('Здесь будут ваши ответы с баллами и исправлениями.')), h('div', {}, h('a', { class: 'btn go', href: nextStep().href }, T('Начать задание')))]));
}
function notesPage() {
  page(h('h1', {}, T('Шпаргалка')), notes().map(n => h('section', { class: 'card v s' }, h('h2', {}, n.t), n.rows
    ? h('dl', { class: 'pairs' }, n.rows.split('\n').flatMap(l => { const [nl, ru] = l.split('|'); return [h('dt', { lang: 'nl' }, nl), h('dd', { class: 'dim' }, ru)]; }))
    : h('ul', { class: 'rules' }, n.text.split('\n').map(l => h('li', {}, rich(l)))))));
}

/* ---------- routing ---------- */
const PAGES = { tasks: tasksPage, task: taskPage, exam: examPage, drills: drillsPage, errors: errorsPage, history: historyPage, notes: notesPage };
function route() {
  cleanUp(); closeTip();
  const [name, arg] = location.hash.slice(1).split('-'), cur = PAGES[name] ? name : 'tasks';
  $('#nav').replaceChildren(...NAV.map(([k, l]) => h('a', { href: '#' + k, 'aria-current': ({ task: 'tasks', errors: 'history' }[cur] || cur) === k && 'page' }, icon(k), T(l))));
  PAGES[cur](arg);
}
// The calendar is drawn for one width.
let width = innerWidth;
addEventListener('resize', () => { if (width !== innerWidth) { width = innerWidth; $('.cal')?.closest('.card').replaceWith(activityCard()); } });
// Entry animations run on navigation only, not when a page is redrawn in place.
let settle;
function enter() {
  const app = $('#app'); clearTimeout(settle); app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  settle = setTimeout(() => app.classList.remove('enter'), 1200);
}
showLang();
const langs = segmented('Язык / Language', Object.entries(LANGS), lang, setLang);
$('#lang').append(langs.box);
addEventListener('hashchange', () => { route(); enter(); scrollTo(0, 0); $('#app').focus({ preventScroll: true }); });
function boot(data) {
  if (data?.drafts) drafts = { ...data.drafts, ...drafts };
  if (data?.exam && !exam) exam = data.exam;
  route(); enter();
  // Redraw only pages that show saved answers and hold no typing.
  const before = JSON.stringify(attempts);
  connect(() => { if (JSON.stringify(attempts) !== before && /^#?(tasks|errors|history|drills)?$/.test(location.hash)) route(); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
