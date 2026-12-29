// Pages and routing.
const NAV = [['tasks', 'Главная'], ['exam', 'Экзамен'], ['drills', 'Упражнения'], ['history', 'Ответы'], ['notes', 'Шпаргалка']];
const EXAM_MIN = 40;
const leave = [];
const onLeave = f => leave.push(f);
const cleanUp = () => leave.splice(0).forEach(f => f());
const page = (...kids) => $('#app').replaceChildren(h('div', { class: 'v' }, kids));
const lostFocus = () => document.activeElement === document.body; // the focused button was disabled or removed
const lastOf = id => attempts.find(a => a.task === id);
// Tasks never done come first, then the ones done longest ago.
const byNeed = list => shuffle(list).sort((a, b) => (lastOf(a.id)?.at || 0) - (lastOf(b.id)?.at || 0));
const scoreText = a => a.scores ? T`${sum(a.scores)} из ${maxOf(TASK[a.task])}` : T('без оценки');
const when = at => { const d = new Date(at); return d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };

/* ---------- home ---------- */
const card = (...kids) => h('section', { class: 'card v' }, kids);
function tasksPage() {
  let type = LS.get('type', 'mail');
  const next = nextStep(), due = dueMistakes().length, learn = dueWords().length, list = h('div'), tabs = segmented(T('Тип задания'), Object.entries(TYPE).map(([k, l]) => [k, T(l)]), type, k => { type = k; LS.set('type', k); draw(); });
  // A new list element replays its fade-in.
  const draw = () => list.replaceChildren(h('ul', { class: 'list fade' }, everyTask().filter(t => t.type === type).sort((a, b) => !!b.made - !!a.made || !!sourceOf(b)?.duo - !!sourceOf(a)?.duo).map(t => { const s = taskState(t); return h('li', {}, h('a', { href: '#task-' + t.id }, dot(s.kind), h('b', {}, titleOf(t), ' ', tagOf(t)), h('span', {}, s.text))); })),
    h('div', { class: 'more' }, h('a', { class: 'btn', href: '#new-' + type }, T('Новое задание от Claude'))));
  draw();
  page(h('h1', {}, T('Письмо на экзамене А2')),
    h('section', { class: 'card next r b' }, h('div', {}, h('p', { class: 'dim small' }, next.over), h('h2', {}, next.title), h('p', { class: 'dim small' }, next.sub)), h('a', { class: 'btn go', href: next.href }, next.go)),
    planCard(), due + learn > 0 && !planned() && h('section', { class: 'card r b' }, h('div', {}, h('h2', {}, T('Повторение')), h('p', { class: 'dim small' }, T('Ошибки из ваших текстов и слова из вашего словаря'))), h('div', { class: 'r' }, due > 0 && h('a', { class: 'btn', href: '#drills-mine' }, toFix().length ? T`Ошибки: ${toFix().length}` : T('Ошибки')), learn > 0 && h('a', { class: 'btn', href: '#drills-words' }, T`Слова: ${learn}`))),
    progressCard(), activityCard(), h('section', { class: 'card v m' }, h('h2', {}, T('Задания')), tabs.box, list));
}
// `help` makes the words clickable; it stays off while the mock exam is running.
const situation = (t, help) => h('div', { class: 'sit' }, h('p', { lang: 'nl' }, help ? live(t.sit, t.words) : t.sit), h('ul', { lang: 'nl' }, t.points.map(p => h('li', {}, help ? live(p, t.words) : p))),
  help && [playBtn([t.sit, ...t.points], T('Послушать')), h('p', { class: 'dim small' }, T('Нажмите на слово или подчёркнутую фразу, чтобы увидеть объяснение.'))]);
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
    t.fields.map((f, i) => h('label', { class: f.open && 'wide' }, h('span', { lang: 'nl' }, help ? live(f.l, t.words) : f.l),
      h(f.open ? 'textarea' : 'input', { ...common, id: `a-${t.id}-${i}`, class: f.open && 'few', value: v['f' + i] || '', oninput: e => set('f' + i, e.target.value) }))),
    h('p', { class: 'dim small wide' }, T('Личные данные можно придумать.')));
  const words = h('span', { class: 'dim small', 'aria-live': 'off' });
  const count = () => { const n = (v.text || '').trim().split(/\s+/).filter(Boolean).length; words.textContent = n ? plural(n, 'слово', 'слова', 'слов') : '\u00a0'; };
  count();
  return h('label', {}, h('span', { lang: t.open && 'nl' }, t.open ? help ? live(t.open, t.words) : t.open : T('Ваш текст')), h('textarea', { ...common, id: 'a-' + t.id, value: v.text || '', oninput: e => { set('text', e.target.value); count(); } }), words);
}
const modelOf = t => h('details', {}, h('summary', {}, T('Образец ответа')), h('div', { class: 'v s' }, playBtn(t.model, T('Послушать')), h('p', { class: 'pre', lang: 'nl' }, live(t.model, t.words)), h('details', {}, h('summary', {}, T('Перевод образца')), lines(translationOf(t).model))));
// Blocks of a marked answer: the verdict, the comparison with the earlier answer, the mistakes, better ways to say it, the corrected text.
function feedbackParts(t, r) {
  const low = keysOf(t).filter(k => r.scores[k] < BASE[k]), prev = r.prev && attempts.find(a => a.id === r.prev);
  return [[
    h('div', { class: 'verdict' }, ring(sum(r.scores), maxOf(t), !low.length),
      h('p', { class: low.length ? 'low' : 'ok', tabindex: -1 }, low.length ? T('Пока не засчитано. Ниже нужного уровня: ') + low.map(k => T(LABEL[k]).toLowerCase()).join(', ') + '.' : T('Засчитано: все критерии не ниже уровня из модели DUO.'))),
    h('div', { class: 'score' }, keysOf(t).flatMap(k => [h('span', { class: low.includes(k) && 'low' }, T(LABEL[k])), pips(r.scores[k], MAX[k]), h('span', { class: low.includes(k) && 'low' }, T`${r.scores[k]} из ${MAX[k]}`)])),
    r.summary && h('p', {}, say(r.summary)),
    r.missing?.length ? h('div', {}, h('h3', {}, T('Не хватает')), h('ul', { class: 'rules' }, r.missing.map(m => h('li', {}, say(m))))) : null],
    prev?.scores ? changes(t, prev, r) : null,
    r.errors?.length ? h('div', {}, h('h3', {}, T('Что исправить')), r.errors.map(errorRow), openMistakes().some(m => m.refs.some(([a]) => a.id === r.id)) && h('div', { class: 'more' }, h('a', { class: 'btn', href: '#drills-mine-' + r.id }, T('Тренировать эти ошибки')))) : null,
    r.tips?.length ? h('div', {}, h('h3', {}, T('Как сказать лучше')), r.tips.map(tipRow)) : null,
    r.corrected ? h('div', { class: 'v s' }, h('h3', {}, T('Ваш текст без ошибок')), h('p', { class: 'pre', lang: 'nl' }, r.corrected)) : null];
}
function changes(t, a, r) {
  const row = (label, was, now, of) => h('tr', {}, h('th', { scope: 'row' }, label), h('td', {}, of ? T`${was} из ${of}` : was), h('td', { class: now > was ? 'ok' : now < was && 'low' }, of ? T`${now} из ${of}` : now));
  const part = (state, title, text, cls, show) => { const es = (a.errors || []).filter((e, i) => r.states?.[i] === state); return es.length > 0 && h('div', {}, h('p', {}, h('b', {}, `${title}: ${es.length}`)), text && h('p', { class: 'dim small' }, text), h('ul', { class: 'opts ' + cls, lang: 'nl' }, es.map(e => h('li', {}, show(e))))); };
  return h('div', { class: 'v m' }, h('div', {}, h('h3', {}, T('Было и стало')), h('p', { class: 'dim small' }, T`Прошлый ответ: ${when(a.at)}.`)),
    h('table', { class: 'then' }, h('thead', {}, h('tr', {}, h('td'), h('th', { scope: 'col' }, T('Было')), h('th', { scope: 'col' }, T('Стало')))),
      h('tbody', {}, row(T('Всего'), sum(a.scores), sum(r.scores), maxOf(t)), keysOf(t).map(k => row(T(LABEL[k]), a.scores[k], r.scores[k])))),
    part('fixed', T('Исправлено'), '', 'yes', e => diff(e.wrong, e.right)[1]), part('same', T('Осталось'), '', 'bad', e => diff(e.wrong, e.right)[0]),
    part('gone', T('Нет в новом тексте'), T('Этих фраз в новом ответе нет, поэтому неясно, исправлена ли ошибка.'), '', e => e.wrong));
}
const feedback = (t, r) => h('div', { class: 'v' }, feedbackParts(t, r));
// Only the words that change are marked.
const errorRow = e => h('div', { class: 'err' }, h('p', { lang: 'nl', class: 'was' }, diff(e.wrong, e.right)[0]),
  h('ul', { class: 'opts yes', lang: 'nl' }, [e.right, ...(e.more || [])].map(x => h('li', {}, diff(e.wrong, x)[1]))), h('p', { class: 'dim small' }, say(e.why)));
const tipRow = e => h('div', { class: 'err' }, h('p', { lang: 'nl' }, e.from), h('ul', { class: 'opts', lang: 'nl' }, [e.right, ...e.more].map(x => h('li', {}, h('b', {}, x)))), h('p', { class: 'dim small' }, say(e.why)));
const selfCheck = () => h('div', { class: 'v s' }, h('h3', {}, T('Проверьте себя')), h('ul', { class: 'rules' }, notes().at(-1).text.split('\n').map(x => h('li', {}, x))));
function busy(text, ctl, since = Date.now()) {
  const time = () => mmss(Math.floor((Date.now() - since) / 1000)), s = h('span', { class: 'dim', 'aria-hidden': 'true' }, time()), iv = setInterval(() => { s.textContent = time(); }, 1000);
  onLeave(() => clearInterval(iv));
  return h('div', { class: 'r', role: 'status' }, h('span', {}, text), s, btn(T('Остановить'), () => ctl.abort(), 'link'));
}
const record = (t, text, r, extra) => addAttempt({ task: t.id, title: t.title, text: text.slice(0, 4000), ...(r || {}), ...extra });

// The check of the open task. It outlives a language switch, but not leaving the page.
let marking = null;
// `same`: the saved answer when its text has not changed, so there is nothing new to mark.
function startMarking(t, text, same) {
  const c = marking = { id: t.id, ctl: new AbortController(), since: Date.now() }, last = attempts.find(a => a.task === t.id && a.scores);
  if (same) { c.r = { ...same }; c.same = c.over = true; return c; }
  c.done = sampler.then(s => s ? checkWriting(t, text, c.ctl.signal, last?.text !== text.slice(0, 4000) ? last : null) : null).then(r => { const row = record(t, text, r); c.r = r && { ...r, id: row.id }; }, e => { c.error = e; }).then(() => { c.over = true; });
  return c;
}
function taskPage(id, mode) {
  const t = TASK[id], opened = Date.now(), again = mode === 'again'; // `again`: the task is written once more, without help
  if (!t) return tasksPage();
  if (mode === 'steps' && !t.fields) return stepsPage(id);
  const out = h('div', { class: 'v' }), box = h('div');
  let v = drafts[id] || {}, old = null;
  const erase = btn(T('Очистить'), () => { const back = old; old = back ? null : v; v = back || {}; setDraft(id, back); marking = null; out.replaceChildren(); draw(); }, 'link');
  const show = () => { erase.textContent = old ? T('Вернуть текст') : T('Очистить'); erase.hidden = !old && !hasText(t, v); };
  const draw = () => { box.replaceChildren(answerFields(t, v, x => { v = x; old = null; setDraft(id, hasText(t, x) ? x : null); show(); }, !again)); show(); };
  const rewrite = () => { setDraft(id, null); marking = null; const to = `#task-${id}-again`; if (location.hash !== to) location.hash = to; else { route(); enter(); scrollTo(0, 0); } };
  const next = () => h('div', { class: 'r' }, btn(T('Следующее задание'), () => { location.hash = 'task-' + byNeed(everyTask().filter(x => x.type === t.type && x.id !== id))[0].id; }, 'go'), marking?.r && btn(T('Написать заново'), rewrite), btn(T('Исправить текст'), () => { marking = null; out.replaceChildren(); $('textarea,input', box).focus(); }));
  const result = c => {
    if (c.error) { const m = failText(c.error); return out.replaceChildren(...(m ? [h('p', { class: 'low', role: 'status' }, m), modelOf(t)] : [])); }
    if (!c.r) return out.replaceChildren(card(h('p', { class: 'dim' }, T('Проверка через Claude доступна в локальной версии. Здесь сверьте ответ сами.'), ' ', installLink()), selfCheck(), modelOf(t), next()));
    const [verdict, change, errors, tips, corrected] = feedbackParts(t, c.r);
    out.replaceChildren(card(c.same && h('p', { class: 'dim small' }, T('Текст не изменился, поэтому здесь прежний разбор.')), verdict, next()), ...[change, errors, tips].filter(Boolean).map(x => card(x)), card(corrected, modelOf(t)));
  };
  // An answer written from memory counts as a new one, even when it says the same.
  const unchanged = () => { const last = attempts.find(a => a.task === id && a.scores); return last?.text === textOf(t, v).slice(0, 4000) && (!again || last.at >= opened) && last; };
  const follow = async c => {
    if (c.over) { result(c); if (c.same) reveal(c.r); return; }
    let left = false; onLeave(() => { left = true; if (!switching) c.ctl.abort(); });
    go.disabled = true; out.replaceChildren(card(busy(T('Claude проверяет текст'), c.ctl, c.since)), skeleton());
    await c.done;
    if (left) return;
    go.disabled = false; result(c);
    if (c.r) reveal(c.r); else if (lostFocus()) go.focus();
  };
  const reveal = r => {
    if (!switching) chime(passed(t, r));
    if (lostFocus() || document.activeElement === go) $('.verdict p[tabindex]', out)?.focus({ preventScroll: true });
    out.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  const go = btn(T('Проверить'), () => hasText(t, v) ? follow(startMarking(t, textOf(t, v), unchanged())) : out.replaceChildren(h('p', { role: 'status' }, T('Сначала напишите ответ.'))), 'go');
  draw();
  page(h('div', { class: 'v s' }, h('a', { class: 'back', href: '#tasks' }, T('Все задания')), h('h1', {}, titleOf(t)), h('p', { class: 'dim' }, T(ONE[t.type]), ' ', tagOf(t))), card(situation(t, !again), again ? h('div', {}, h('p', {}, T('Пишите по памяти, без подсказок и прошлого текста. После проверки увидите, что изменилось.')), h('a', { href: '#task-' + id }, T('Показать подсказки'))) : h('div', {}, translation(t),
    h('details', {}, h('summary', {}, T('Подсказка: как начать предложения')), h('ul', { class: 'rules', lang: 'nl' }, t.starts.map(s => h('li', {}, live(s, t.words))))),
    !t.fields && h('p', {}, T('Трудно начать?'), ' ', h('a', { href: `#task-${id}-steps` }, drafts[stepsKey(id)] ? T('Продолжить по шагам') : T('Напишите по шагам')))), sourceNote(t)),
    card(mode === 'ready' && hasText(t, v) && h('p', { class: 'ready' }, T('Текст собран. Прочитайте его целиком и проверьте.')), box, h('div', { class: 'r' }, go, erase)), out, t.made && !again && removal(t));
  if (switching && marking?.id === id) follow(marking); else marking = null;
  if (mode === 'ready' && !switching) requestAnimationFrame(() => $('.ready')?.closest('.card').scrollIntoView({ block: 'start' }));
}

// A task by Claude can turn out badly, so it can be deleted.
function removal(t) {
  const box = h('div', { class: 'r' }), n = attempts.filter(a => a.task === t.id).length;
  const ask = () => box.replaceChildren(btn(T('Удалить задание'), () => box.replaceChildren(h('span', {}, n ? T`Удалить задание и ответы к нему (${n})? Их ошибки тоже исчезнут.` : T('Удалить задание без возможности вернуть?')),
    btn(T('Да, удалить'), () => { setDraft(t.id, null); setDraft(stepsKey(t.id), null); attempts.filter(a => a.task === t.id).forEach(a => dropAttempt(a.id)); dropAttempt(t.id); location.hash = 'tasks'; }), btn(T('Оставить'), ask)), 'link'));
  ask();
  return box;
}

/* ---------- a new task by Claude ---------- */
let making = null; // the task being written. It outlives a language switch, but not leaving the page
function newPage(arg) {
  if (!switching) making = null;
  let type = making?.type || (TYPE[arg] ? arg : 'mail');
  const out = h('div'), focus = weakTags(), tabs = segmented(T('Тип задания'), Object.entries(TYPE).map(([k, l]) => [k, T(l)]), type, k => { type = k; });
  const fail = e => { const m = makeFail(e); out.replaceChildren(m ? h('p', { class: 'low', role: 'status' }, m) : ''); };
  const follow = async c => {
    if (!c.over) {
      let left = false; onLeave(() => { left = true; if (!switching) c.ctl.abort(); });
      go.hidden = true; tabs.buttons.forEach(b => { b.disabled = true; }); out.replaceChildren(busy(T('Claude придумывает задание'), c.ctl, c.since));
      await c.done;
      if (left) return;
      go.hidden = false; tabs.buttons.forEach(b => { b.disabled = false; });
    }
    if (c.task) location.replace('#task-' + c.task.id); else fail(c.error);
  };
  const go = btn(T('Придумать задание'), () => {
    const c = making = { type, ctl: new AbortController(), since: Date.now() };
    c.done = newTask(type, focus, c.ctl.signal).then(t => { if (!c.ctl.signal.aborted) c.task = addTask(t); }, e => { c.error = e; }).then(() => { c.over = true; });
    follow(c);
  }, 'go');
  page(h('div', { class: 'v s' }, h('a', { class: 'back', href: '#tasks' }, T('Все задания')), h('h1', {}, T('Новое задание от Claude'))), card(
    h('p', {}, T('Claude придумает новую ситуацию в формате экзамена, с переводом, объяснением слов и образцом ответа. Обычно это занимает меньше минуты.')), tabs.box,
    h('p', { class: 'dim small' }, focus.length ? T`Упор на ваши частые ошибки: ${focus.map(f => T(f.tag)).join(', ')}.` : T('Когда появятся проверенные ответы, задания будут с упором на ваши частые ошибки.')),
    h('div', {}, go), out));
  sampler.then(s => { if (!s && go.isConnected) { go.hidden = true; out.replaceChildren(h('p', { class: 'dim' }, T('Новые задания от Claude доступны в локальной версии.'), ' ', installLink())); } });
  if (switching && making) follow(making);
}

/* ---------- mock exam ---------- */
function examPage() {
  examChanged = route; onLeave(() => { examChanged = null; });
  if (exam) return exam.done ? examResult() : examRun();
  page(h('h1', {}, T('Пробный экзамен')), card(
    h('ul', { class: 'facts' }, [['4', T('задания')], [EXAM_MIN, T('минут')], ['0', T('подсказок')]].map(([n, l]) => h('li', {}, h('b', {}, n), l))),
    h('p', {}, T('К прошлым заданиям можно возвращаться. Если закрыть страницу, время продолжит идти.')),
    h('div', {}, btn(T('Начать экзамен'), () => { const set = shuffle(Object.keys(TYPE)).map(k => byNeed(everyTask().filter(t => t.type === k))[0]); setExam({ ids: set.map(t => t.id), made: set.filter(t => t.made), i: 0, start: Date.now(), ans: {} }); route(); }, 'go')),
    h('p', { class: 'dim small' }, T('На настоящем экзамене пишут ручкой на бумаге. Попробуйте хотя бы раз написать ответы от руки.'))), sourcesCard());
}
function examRun() {
  const x = exam, end = x.start + EXAM_MIN * 6e4, clock = h('span', { class: 'clock', role: 'timer' }), tabs = segmented(T('Задания'), x.ids.map((_, n) => [n, String(n + 1)]), x.i, n => show(n)), box = h('div', { class: 'v' });
  const finish = () => { cleanUp(); editExam({ done: Date.now() }); route(); };
  const tick = () => { const s = (end - Date.now()) / 1000; clock.textContent = mmss(s); clock.classList.toggle('low', s < 300); if (s <= 0) finish(); };
  const isDone = id => hasText(TASK[id], exam.ans[id]);
  const drawTabs = () => { tabs.set(exam.i); x.ids.forEach((id, n) => tabs.buttons[n].replaceChildren(h('span', { class: 'wide-only' }, T('Задание ')), String(n + 1), isDone(id) ? h('span', { class: 'ok' }, ' ✓') : '')); };
  const show = i => { editExam({ i }); drawTabs(); draw(i); scrollTo(0, 0); };
  const draw = i => {
    const t = TASK[x.ids[i]], nav = h('div', { class: 'r' });
    const ask = () => { const n = x.ids.filter(id => !isDone(id)).length; nav.replaceChildren(h('span', {}, n ? T`Без ответа: ${n}. Закончить?` : T('Закончить экзамен?')), btn(T('Да, закончить'), finish, 'go'), btn(T('Вернуться'), drawNav)); };
    const drawNav = () => nav.replaceChildren(i < 3 ? btn(T('Следующее задание'), () => show(i + 1), 'go') : btn(T('Закончить экзамен'), ask, 'go'), ...(i < 3 ? [btn(T('Закончить раньше'), ask, 'link')] : []));
    drawNav();
    box.replaceChildren(h('div', { class: 'v fade' }, h('p', { class: 'dim' }, T(ONE[t.type])), situation(t), answerFields(t, exam.ans[t.id], v => { const was = isDone(t.id); editExam({ ans: { [t.id]: v } }); if (was !== isDone(t.id)) drawTabs(); }), nav));
  };
  examChanged = (was, moved) => {
    if (moved) return route();
    const id = x.ids[exam.i]; drawTabs();
    if (JSON.stringify(was.ans[id]) !== JSON.stringify(exam.ans[id])) draw(exam.i);
  };
  if (Date.now() >= end) return finish();
  page(h('div', { class: 'r b stick' }, h('h1', {}, T('Экзамен')), clock), h('section', { class: 'card v' }, tabs.box, box));
  const iv = setInterval(tick, 500); onLeave(() => clearInterval(iv));
  show(x.i); tick();
}
let examBusy = false;
function examResult() {
  examChanged = (was, moved) => { if (moved || !examBusy) route(); };
  const x = exam, out = h('div'), body = h('div', { class: 'v' }), res = () => exam.res || {};
  const answered = x.ids.filter(id => hasText(TASK[id], x.ans[id])), todo = () => answered.filter(id => !res()[id]);
  const total = x.ids.reduce((a, id) => a + maxOf(TASK[id]), 0), base = x.ids.reduce((a, id) => a + keysOf(TASK[id]).reduce((b, k) => b + BASE[k], 0), 0);
  const points = () => Object.values(res()).reduce((a, r) => a + sum(r.scores), 0);
  const draw = () => {
    const got = points();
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
        if (res()[id]) continue; // marked in another tab meanwhile
        const t = TASK[id], text = textOf(t, x.ans[id]);
        out.replaceChildren(busy(T('Claude проверяет: ') + titleOf(t).toLowerCase(), ctl));
        const r = await checkWriting(t, text, ctl.signal);
        const row = record(t, text, r, { exam: x.start });
        editExam({ res: { [id]: { ...r, id: row.id } } });
        if (left) return;
        draw();
      }
      out.replaceChildren(); check.hidden = true;
      chime(points() >= base);
      if (lostFocus()) close.focus();
    } catch (e) { if (left) return; const m = failText(e); out.replaceChildren(m ? h('p', { class: 'low', role: 'status' }, m) : ''); }
    check.disabled = examBusy = false;
  }, 'go');
  check.hidden = !todo().length;
  const finish = () => { for (const id of todo()) record(TASK[id], textOf(TASK[id], x.ans[id]), null, { exam: x.start }); setExam(null); route(); };
  const nav = h('div', { class: 'r' }), drawNav = () => nav.replaceChildren(check, close);
  const close = btn(T('Завершить'), () => todo().length && !check.hidden ? nav.replaceChildren(h('span', {}, T`Не проверено ответов: ${todo().length}. Их можно будет проверить в истории.`), btn(T('Да, завершить'), finish, 'go'), btn(T('Вернуться'), drawNav)) : finish());
  drawNav();
  draw();
  page(h('h1', {}, T('Экзамен закончен')), card(body, out, nav));
  if (switching && examBusy) check.click(); // the interrupted text is checked again
  sampler.then(s => { if (!s && check.isConnected && todo().length) { check.hidden = true; out.replaceChildren(h('p', { class: 'dim' }, T('Проверка через Claude доступна в локальной версии. Здесь сверьте ответы с образцами.'), ' ', installLink())); } });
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
function drillsPage(id, from) {
  const topic = TOPICS.find(t => t.id === id), open = openMistakes().filter(m => !from || m.refs.some(([a]) => a.id === from));
  if (topic) return drillRun({ id, title: topicName(topic), topic, list: questions(topic) });
  if (id === 'mix') return drillRun({ id, title: T('Упражнения по всем темам'), list: TOPICS.flatMap(questions) });
  if (id === 'mine' && (open.length || switching && run?.id === id)) return drillRun({ id, title: T('Мои ошибки'), round: switching && run?.id === id ? null : mineRound(from) });
  const learn = wordDrill();
  if (id === 'words' && (learn.length || switching && run?.id === id)) return drillRun({ id, title: T('Мои слова'), list: learn });
  if (from) { location.hash = 'drills'; return; }
  page(h('h1', {}, T('Упражнения')), h('p', {}, T('Короткая разминка: собрать предложение, вставить слово, исправить ошибку.')),
    h('section', { class: 'card next r b' }, h('div', {}, h('h2', {}, T('Тренировка своих ошибок')), h('p', { class: 'dim small' }, mistakes().length ? [reviewText(), open.length > 0 && ' ' + T('Они идут вперемешку с другими предложениями, и в некоторых ошибок нет.')] : T('Здесь появятся фразы из ваших текстов, когда Claude найдёт в них ошибки.'))),
      open.length > 0 && h('a', { class: 'btn go', href: '#drills-mine' }, T('Начать'))),
    h('section', { class: 'card r b' }, h('div', { class: 'grow' }, h('h2', {}, T('Мои слова')), h('p', { class: 'dim small' }, myWords().length ? wordsText() : T(EMPTY_WORDS))), learn.length > 0 ? h('a', { class: 'btn', href: '#drills-words' }, T('Повторить слова')) : myWords().length > 0 && h('a', { class: 'btn', href: '#words' }, T('Открыть'))),
    h('section', { class: 'card v m' }, h('div', {}, h('a', { class: 'btn', href: '#drills-mix' }, T('Восемь вопросов по всем темам'))),
      h('ul', { class: 'list' }, TOPICS.map(t => { const b = drillBest(t.id); return h('li', {}, h('a', { href: '#drills-' + t.id }, dot(topicDone(t.id) ? 'done' : b ? 'retry' : 'new'), h('b', {}, topicName(t)), h('span', {}, b ? T`${b.right} из ${b.total}` : plural(questions(t).length, 'вопрос', 'вопроса', 'вопросов')))); }))),
    h('p', { class: 'dim small' }, h('b', {}, T('Источник: ')), T('упражнения придуманы для этого приложения. На экзамене такого формата нет.')));
}
// Messages about a text that stays saved do not fit a drill.
const judgeFail = e => ['rate_limited', 'not_granted', 'sampling_disabled', 'session_expired', 'no_cli', 'cli_login'].includes(e?.code) && e.reason !== 'usage_limit' ? failText(e) : T('Claude сейчас не ответил, сравните сами.');
const PAUSE = 700, AFTER_CHIME = 450; // ms without typing before a right answer is accepted; ms before the phrase is read
const TOPIC_ROUND = 6, MIX_ROUND = 8; // questions in one round
let run = null; // the drill on the screen: a language switch continues it
function drillRun({ id, title, topic, list, round }) {
  if (switching && run?.id === id) run.queue = run.queue.map(d => { const now = list?.find(x => x.key && x.key === d.key); return now ? { ...now, again: d.again } : d; });
  else {
    const queue = round ? round.list : shuffle(list).slice(0, topic ? TOPIC_ROUND : MIX_ROUND);
    run = { id, total: queue.length, queue, n: 0, right: 0, now: {}, missed: new Set(), ctl: new AbortController(), ...(round && { wait: true, plan: queue.length + round.own.length * SIMILAR }) };
    if (round) growRound(run, round.own);
  }
  const s = run, bar = h('i'), where = h('p', { class: 'dim small' }), box = h('div', { class: 'v' });
  onLeave(() => { if (!switching) { s.left = true; s.ctl.abort(); } });
  // Capitals and punctuation count only when they are the mistake.
  const plain = x => x.trim().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ');
  const same = (a, b, q) => q && norm(a) === norm(q) ? plain(a) === plain(b) : norm(a) === norm(b);
  const progress = () => { const of = Math.max(s.plan || 0, s.queue.length); bar.style.width = s.n / of * 100 + '%'; where.replaceChildren(s.n < of ? T`${s.n + 1} из ${of}` : ''); };
  const show = () => {
    progress(); s.fresh = progress;
    if (s.n === s.queue.length && s.wait) { s.fresh = show; return box.replaceChildren(busy(T('Claude придумывает похожие предложения'), s.ctl)); }
    if (s.n === s.queue.length) {
      const good = s.total - s.right <= DRILL_SLIPS, own = id === 'mine' || id === 'words', left = (id === 'words' ? openWords() : openMistakes()).length, missed = [...s.missed];
      if (!s.saved) { s.saved = true; addDrill(id, s.right, s.total); chime(good); }
      box.replaceChildren(h('div', { class: 'verdict' }, ring(s.right, s.total, good), h('div', {}, topic && h('h2', { class: good ? 'ok' : 'low' }, good ? T('Тема засчитана') : T('Пока не засчитано')), h('p', { class: 'dim' }, T('Верно с первого раза.'), topic && !good && T(' Можно ошибиться не больше одного раза.')),
        own && h('p', {}, id === 'mine' ? reviewText() : wordsText()), s.failed && h('p', { class: 'dim small' }, T('Новые предложения от Claude не получились, вместо них были готовые. '), failText(s.failed)))),
      id === 'mine' && missed.length > 0 && h('div', { class: 'v m' }, h('h3', {}, T('Правила по темам, где были ошибки')), missed.map(tag => ruleOf(tag, tagName(tag)))),
      h('div', { class: 'r' }, (!own || left > 0) && btn(own ? T('Ещё раунд') : T('Ещё раз'), () => { if (id === 'mine' && location.hash !== '#drills-mine') location.hash = 'drills-mine'; else route(); }, 'go'), h('a', { class: 'btn', href: id === 'words' ? '#words' : '#drills' }, id === 'words' ? T('Все слова') : T('Все темы'))));
      return;
    }
    const d = s.queue[s.n], now = s.now, out = h('div', { class: 'v s', role: 'status' }), nav = h('div', { class: 'r' });
    let read, field, timer;
    const hints = h('div', { class: 'hints', role: 'status' }), tell = d.mix ? hintsOf(d) : [], more = btn('', () => { now.hint = (now.hint || 0) + 1; hint(); }, 'link');
    const hint = () => { hints.replaceChildren(...tell.slice(0, now.hint || 0)); more.textContent = now.hint ? T('Ещё подсказка') : T('Подсказка'); more.hidden = (now.hint || 0) >= tell.length; };
    // The sentence of a word with the gaps filled in.
    const inPlace = ({ q, a }) => { const parts = a.split(' … '); return q ? q.split('___').flatMap((x, i) => i ? [h('b', {}, parts[i - 1]), x] : [x]) : h('b', {}, a); };
    const fill = a => d.k === 'g' ? d.q.replace(/ \([^)]*\)$/, '').replace('___', d.q.startsWith('___') ? a[0].toUpperCase() + a.slice(1) : a) : a;
    const lock = (e, on) => { try { e.contentEditable = on ? 'false' : 'plaintext-only'; } catch { e.contentEditable = 'true'; } }; // older browsers know only `true`
    const freeze = () => box.querySelectorAll('.work :is(button,input,.edit)').forEach(b => b.matches('.edit') ? lock(b, true) : b.disabled = true);
    const part = (label, ...kids) => h('div', {}, h('p', { class: 'dim small' }, label), kids), list = (cls, ...items) => h('ul', { class: 'opts ' + cls, lang: 'nl' }, items.map(x => h('li', {}, x, typeof x === 'string' && playBtn(x))));
    const fixOf = () => now.state === 'wrong' && now.fix && !same(now.fix, now.sent, now.sent) ? now.fix : d.a[0];
    // Words that were wrong go to the word list. A word drill has its own schedule.
    const learn = () => {
      if (d.w) return;
      const found = d.k === 'g' ? wordsMissed(fill(now.sent), fill(d.a[0])) : wordsMissed(now.sent, fixOf());
      now.learned = found.map(w => [addWord(w), w.nl]).filter(([how]) => how);
    };
    // The line about these words under the result.
    const learned = () => {
      const box = h('div', { class: 'v s' }), names = how => (now.learned || []).filter(x => x[0] === how).map(x => x[1]);
      const line = (label, list, ...more) => list.length > 0 && h('p', { class: 'small learned' }, label, ' ', h('b', { lang: 'nl' }, list.join(', ')), more);
      const draw = () => box.replaceChildren(...[
        line(T('Добавлено в словарь:'), names('new'), btn(T('Убрать'), () => { names('new').forEach(nl => dropAttempt(wordId(nl))); now.learned = now.learned.filter(x => x[0] !== 'new'); draw(); nav.firstChild?.focus(); }, 'link')),
        line(T('Снова на повторение:'), names('again'))].filter(Boolean));
      draw();
      return box;
    };
    // An answer from the list needs no button.
    const right = () => { const val = read(); return !!val && !d.clean && (d.k !== 'f' || !same(val, d.q, d.q)) && d.a.some(a => same(a, val, d.k === 'f' && d.q)); };
    const accept = () => { if (!field.isConnected || now.ok !== undefined || now.state || now.judging || !right()) return false; check(); return true; };
    const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (accept()) now.hold = Date.now() + PAUSE; }, PAUSE); };
    // The result of a corrected mistake. `now.state`: right, other (correct, but another meaning), wrong, or unsure (nobody could judge it).
    const verdict = () => {
      const { sent: val, state } = now, known = d.a.filter(a => !same(a, val, d.q)), rule = h('p', { class: 'dim' }, say(d.why)); // the answer itself stays visible above
      if (state === 'clean') return [rule];
      if (state === 'spare') return [h('p', {}, T('Предложение было верным, менять ничего не нужно:')), h('p', { lang: 'nl' }, h('b', {}, d.q)), rule];
      if (state === 'right') return [part(T('Было'), h('p', { class: 'was', lang: 'nl' }, diff(d.q, val)[0])), known.length > 0 && part(T('Можно и так:'), list('', ...known)), rule];
      if (state === 'other') return [say(now.means) && h('p', {}, T`Ваш ответ значит: ${say(now.means)}`), say(now.why) && h('p', { class: 'dim' }, say(now.why)), part(T('Можно сказать так:'), list('', ...known)), h('p', { class: 'dim small' }, T('Засчитано: ошибка исправлена.'))];
      if (state === 'unsure') return [now.note && h('p', { class: 'dim small' }, now.note), part(T('Возможные ответы'), list('', ...known)), rule];
      const fix = fixOf(), more = known.filter(a => norm(a) !== norm(fix)), [before, after] = diff(val, fix), heard = playBtn(fix);
      return [h('div', {}, h('p', { class: 'was', lang: 'nl' }, before), list('yes', [after, heard])), h('p', {}, say(now.why) || say(d.why)), more.length > 0 && part(T('Можно и так:'), list('', ...more))];
    };
    const HEAD = { right: ['yes', T('Верно')], other: ['', T('Без ошибок, но смысл другой')], unsure: ['', T('Такого ответа нет в списке. Он тоже может быть верным')], wrong: ['no', T('Ещё есть ошибка')], clean: ['yes', T('Верно, ошибок нет')], spare: ['no', T('Здесь ошибки не было')], missed: ['no', T('Здесь есть ошибка')] };
    // Enter may still belong to the typing when an answer is accepted by itself.
    const go = () => { if (Date.now() < now.hold) return; s.n++; s.now = {}; show(); };
    const reveal = () => {
      if (!switching && now.state !== 'unsure') chime(now.ok);
      hints.replaceChildren();
      const known = d.a.find(a => same(a, now.sent)), hit = known || d.a[0], heard = now.state === 'right' ? known : ['clean', 'spare'].includes(now.state) && hit, more = d.a.filter(a => a !== hit).map(fill), [cls, head] = d.k === 'f' ? HEAD[now.state] : now.ok ? HEAD.right : ['no', T('Неверно')];
      const voice = playBtn(d.k === 'f' ? heard || '' : d.w ? wordSentence(d.w.word) : fill(hit)), nounVoice = d.w && playBtn(d.w.word.nl);
      freeze();
      out.className = 'v s answer ' + cls;
      out.replaceChildren(h('h3', { class: { yes: 'ok', no: 'low' }[cls] }, head, d.k === 'f' && voice), ...[...(d.k === 'f' ? verdict() : d.w ? [h('p', { lang: 'nl' }, inPlace(d.w.word), voice), h('p', { class: 'dim' }, h('span', { lang: 'nl' }, d.w.word.nl), ': ', say(d.say), nounVoice), noteOf(d.w.word.info) && h('p', { class: 'dim small' }, noteOf(d.w.word.info))] : [h('p', { lang: 'nl' }, fill(hit), voice), more.length > 0 && part(T('Можно и так:'), list('', ...more)), h('p', { class: 'dim' }, say(d.ru))]), ...(d.mix ? [TASK[d.m?.refs[0][0].task] && h('p', { class: 'dim small' }, T`Это предложение из вашего ответа «${titleOf(TASK[d.m.refs[0][0].task])}».`), ruleOf(d.tag)] : [])].filter(Boolean), learned());
      if (!switching && now.ok) setTimeout(() => (voice || nounVoice)?.auto(), AFTER_CHIME);
      const mine = ok => () => { count(ok); go(); };
      nav.replaceChildren(...(now.state === 'unsure' ? [btn(T('Мой ответ верный'), mine(true), 'go'), btn(T('У меня ошибка'), mine(false))] : [btn(T('Дальше'), go, 'go')]));
      if (!switching) nav.firstChild.focus();
    };
    const count = ok => { now.ok = ok; if (!ok) learn(); if (!d.again) { if (ok) s.right++; else { d.tag && s.missed.add(d.tag); if (!d.clean) s.queue.push({ ...d, again: true }); } d.done?.(ok, now.hint > 0); } };
    const settle = (state, more) => { Object.assign(now, { state }, more); if (state !== 'unsure') count(['right', 'other', 'clean'].includes(state)); };
    // Shows the judging that is under way; a language switch follows the same one.
    const follow = async () => {
      let left = false; onLeave(() => { left = true; if (!switching) now.ctl.abort(); });
      freeze();
      nav.replaceChildren(busy(T('Claude проверяет ответ'), now.ctl, now.since));
      await now.judging;
      if (left) return;
      if (now.state) return reveal();
      now.judging = null; show(); // stopped: back to editing
    };
    const check = () => {
      clearTimeout(timer);
      const val = read(); if (!val || now.judging) return;
      if (d.k !== 'f') { now.sent = val; count(d.a.some(a => same(a, val))); return reveal(); }
      if (same(val, d.q, d.q)) return out.replaceChildren(h('p', { class: 'dim' }, d.mix ? T('Вы ничего не изменили. Исправьте предложение или нажмите «Ошибок нет».') : T('Пока ничего не изменилось. Исправьте ошибку и проверьте снова.')));
      out.replaceChildren(); now.sent = val;
      if (d.clean) { settle('spare'); return reveal(); }
      if (d.a.some(a => same(a, val, d.q))) { settle('right'); return reveal(); }
      if (d.a.some(a => norm(a) === norm(val))) { settle('wrong', { fix: d.a.find(a => norm(a) === norm(val)) }); return reveal(); }
      now.ctl = new AbortController(); now.since = Date.now();
      now.judging = judge({ wrong: d.q, known: d.a, say: d.say || d.ru, why: d.why }, val, now.ctl.signal)
        .then(r => settle(r.state, r), e => { if (!now.ctl.signal.aborted && e?.code !== 'cancelled') settle('unsure', { note: e?.code === 'no_claude' ? '' : judgeFail(e) }); });
      follow();
    };
    if (d.k === 'o') {
      const [, text, end] = d.a[0].match(/^(.*?)([.?!]?)$/), board = tileBoard(now, text.split(' '), end, accept);
      read = board.read;
      field = h('div', { class: 'v' }, h('p', { class: 'dim' }, T('Соберите предложение')), h('p', { class: 'q' }, d.ru), board.slot, board.rest);
    } else {
      const fix = d.k === 'f', typed = () => { now.val = fix ? inp.textContent : inp.value; later(); }, common = { id: 'drill', lang: 'nl', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); check(); } } };
      // A correction is typed right in the sentence.
      const inp = fix ? h('span', { ...common, class: 'edit', role: 'textbox', tabindex: 0, 'aria-label': T('Исправленное предложение'), oninput: typed }, now.val ?? d.q)
        : h('input', { ...common, autocomplete: 'off', class: 'q', 'aria-label': T('Пропущенное слово'), placeholder: d.w && !/^(de|het|een) /.test(d.a[0]) && d.a[0][0] + '…', value: now.val ?? '', oninput: typed });
      if (fix) lock(inp, false);
      read = () => (fix ? inp.textContent : inp.value).replace(/\s+/g, ' ').trim();
      const meaning = h('div'), drawMeaning = () => { const x = say(d.say || (fix && d.ru) || (d.m && !s.wait && d.m.say)), late = !x && d.m && s.wait; meaning.hidden = !x && !late; meaning.replaceChildren(h('p', { class: 'dim small' }, d.w ? T('Значение') : T('Нужно сказать')), h('p', { class: late ? 'dim' : 'goal' }, late ? T('Claude переводит…') : x)); };
      drawMeaning();
      if (d.m) s.fresh = () => { progress(); drawMeaning(); };
      const title = d.w && !d.q ? T('Напишите по-нидерландски') : d.q?.split('___').length > 2 ? T('Вставьте слова по порядку, через пробел') : !fix ? T('Вставьте слово') : d.mix ? T('Есть ли здесь ошибка? Исправьте её прямо в предложении.') : T('Исправьте ошибку');
      field = h('div', { class: 'v m' }, h('p', { class: 'dim' }, title), !fix && d.q && h('p', { class: 'q', lang: 'nl' }, d.q), meaning,
        fix ? h('div', { class: 'v s' }, h('p', { class: 'q', lang: 'nl' }, inp), wordTools(inp, d.q, typed)) : inp,
        d.mix && hints);
    }
    field.classList.add('work');
    nav.append(btn(T('Проверить'), check, 'go'));
    if (d.mix) { nav.append(btn(T('Ошибок нет'), () => { $('#drill', field).textContent = now.val = now.sent = d.q; settle(d.clean ? 'clean' : 'missed'); reveal(); }), more); hint(); }
    box.replaceChildren(h('div', { class: 'v fade' }, field, out, nav));
    if (now.state || now.ok !== undefined) reveal(); else if (now.judging) follow(); else if (!switching) { const e = $('#drill', field); e?.focus(); if (e?.matches('.edit')) getSelection().selectAllChildren(e), getSelection().collapseToEnd(); }
  };
  page(h('div', { class: 'v s' }, h('a', { class: 'back', href: '#drills' }, T('Все темы')), h('h1', {}, title)), card(h('div', { class: 'v s' }, h('div', { class: 'bar', 'aria-hidden': 'true' }, bar), s.plan > 0 && where), box),
    topic && h('section', { class: 'card v m' }, h('h2', {}, T('Правила')), topic.tags.map(tag => ruleOf(tag, tagName(tag)))));
  show();
}

/* ---------- errors, history, cheat sheet ---------- */
const answersHead = cur => [h('h1', {}, T('Мои ответы')), segmented(T('Мои ответы'), [['history', T('История')], ['errors', T('Ошибки')], ['words', T('Слова')]], cur).box];
const fixedRow = m => { const row = errorRow(m); if (m.ok) row.append(h('p', { class: 'ok small' }, '✓ ' + T('исправлено'))); return row; };
function mistakeRows(es) {
  const many = 12, box = h('div'), rows = [...es].sort((a, b) => a.ok - b.ok); let shown = many;
  const draw = () => box.replaceChildren(...rows.slice(0, shown).map(fixedRow), ...(rows.length > shown ? [h('div', { class: 'more' }, btn(T('Показать ещё'), () => { shown += many; draw(); }))] : []));
  draw();
  return box;
}
function errorsPage() {
  const groups = {}, left = es => es.filter(m => !m.ok).length;
  for (const m of mistakes()) (groups[m.tag] ??= []).push(m);
  const list = Object.entries(groups).sort((a, b) => left(b[1]) - left(a[1]) || b[1].length - a[1].length);
  page(answersHead('errors'), card(list.length
    ? [h('div', { class: 'r b' }, h('p', {}, T('Сверху темы, где ошибок больше всего.')), openMistakes().length > 0 && h('a', { class: 'btn go', href: '#drills-mine' }, T('Тренировать ошибки'))),
      h('ul', { class: 'list' }, list.map(([tag, es]) => { const t = TOPICS.find(x => x.tags.includes(tag)), k = left(es); return h('li', {}, h('details', {}, h('summary', { class: 'row' }, h('b', {}, tagName(tag)), h('span', {}, k ? plural(k, 'ошибка', 'ошибки', 'ошибок') : T('исправлено'))), h('div', { class: 'v' }, mistakeRows(es), ruleOf(tag), t && h('div', {}, h('a', { class: 'btn', href: '#drills-' + t.id }, T('Потренировать')))))); }))]
    : [h('p', {}, T('Здесь соберутся ошибки из проверенных текстов. Пока их нет.')), h('div', {}, h('a', { class: 'btn go', href: nextStep().href }, T('Начать задание')))]));
}
const late = new Map(); // running checks of saved answers by row id. They outlive a language switch, but not leaving the page
function redrawHistory() {
  const rows = () => [...document.querySelectorAll('main .list > li > details')], open = rows().map(d => d.open), y = scrollY, root = document.documentElement;
  root.classList.add('still'); historyPage(); rows().forEach((d, i) => openDetails(d, open[i])); scrollTo(0, y);
  setTimeout(() => root.classList.remove('still'), 60);
}
function lateCheck(a) {
  const t = TASK[a.task], box = h('div', { class: 'v s' });
  const ask = m => box.replaceChildren(...[m && h('p', { class: 'low', role: 'status' }, m), h('div', {}, btn(T('Проверить'), start, 'go'))].filter(Boolean));
  const follow = async c => {
    let left = false; onLeave(() => { left = true; if (!switching) { c.ctl.abort(); late.delete(a.id); } });
    box.replaceChildren(busy(T('Claude проверяет текст'), c.ctl, c.since));
    await c.done;
    if (left || !box.isConnected) return;
    late.delete(a.id);
    if (c.error) return ask(failText(c.error));
    chime(passed(t, a));
    const lost = lostFocus(); redrawHistory();
    if (lost) $(`#row-${a.id}`)?.focus({ preventScroll: true });
  };
  const start = () => {
    const c = { ctl: new AbortController(), since: Date.now() };
    late.set(a.id, c);
    c.done = checkWriting(t, a.text, c.ctl.signal).then(r => markAttempt(a.id, r), e => { c.error = e; });
    follow(c);
  };
  if (late.has(a.id)) follow(late.get(a.id)); else sampler.then(s => { if (s) ask(); });
  return box;
}
function historyPage() {
  onLeave(() => { if (!switching) moved = null; });
  const marked = attempts.filter(a => a.scores && TASK[a.task]), pct = l => Math.round(l.reduce((s, a) => s + sum(a.scores) / maxOf(TASK[a.task]), 0) / l.length * 100);
  page(answersHead('history'), card(attempts.some(a => TASK[a.task])
    ? [marked.length > 0 && h('p', {}, T`Последние ответы (${Math.min(5, marked.length)}): в среднем ${pct(marked.slice(0, 5))}% баллов.` + (marked.length > 5 ? T` До этого: ${pct(marked.slice(5))}%.` : '')),
      h('ul', { class: 'list' }, attempts.filter(a => TASK[a.task]).map(a => {
        const t = TASK[a.task], del = h('div', { class: 'r' }), ask = () => del.replaceChildren(btn(T('Удалить'), () => { del.replaceChildren(h('span', {}, T('Удалить без возможности вернуть?')), btn(T('Да, удалить'), () => { late.get(a.id)?.ctl.abort(); late.delete(a.id); dropAttempt(a.id); historyPage(); }), btn(T('Оставить'), ask)); }, 'link'));
        ask();
        const marks = a.scores ? h('div') : lateCheck(a), fill = () => { if (a.scores && !marks.firstChild) marks.append(feedback(t, a)); };
        return h('li', {}, h('details', { onfill: fill, ontoggle: fill }, h('summary', { class: 'row', id: 'row-' + a.id, onclick: fill }, h('b', {}, titleOf(t)), h('span', {}, `${when(a.at)}${a.exam ? T(', экзамен') : ''}, ${scoreText(a)}`)),
          h('div', { class: 'v' }, h('p', { class: 'pre', lang: 'nl' }, a.text), marks, h('div', { class: 'r' }, h('a', { class: 'btn', href: '#task-' + t.id }, T('Открыть задание')), del))));
      }))]
    : [h('p', {}, T('Здесь будут ваши ответы с баллами и исправлениями.')), h('div', {}, h('a', { class: 'btn go', href: nextStep().href }, T('Начать задание')))]), transferCard());
}
function notesPage() {
  page(h('h1', {}, T('Шпаргалка')), notes().map(n => h('section', { class: 'card v s' }, h('h2', {}, n.t), n.rows
    ? h('dl', { class: 'pairs' }, n.rows.split('\n').flatMap(l => { const [nl, ru] = l.split('|'); return [h('dt', { lang: 'nl' }, nl, playBtn(nl)), h('dd', { class: 'dim' }, ru)]; }))
    : h('ul', { class: 'rules' }, n.text.split('\n').map(l => h('li', {}, rich(l)))))),
    h('section', { class: 'card v m' }, h('h2', {}, T('Правила по темам')), TAGS.map(tag => ruleOf(tag, tagName(tag)))));
}

/* ---------- routing ---------- */
const PAGES = { tasks: tasksPage, task: taskPage, new: newPage, exam: examPage, drills: drillsPage, errors: errorsPage, words: wordsPage, history: historyPage, notes: notesPage };
function route() {
  cleanUp(); closeTip(); stopVoice(); drafts = LS.get('drafts', drafts);
  const [name, arg, sub] = location.hash.slice(1).split('-'), cur = PAGES[name] ? name : 'tasks';
  $('#nav').replaceChildren(...NAV.map(([k, l]) => h('a', { href: '#' + k, 'aria-current': ({ task: 'tasks', new: 'tasks', errors: 'history', words: 'history' }[cur] || cur) === k && 'page' }, icon(k), T(l))));
  PAGES[cur](arg, sub);
  document.title = (cur === 'tasks' ? '' : $('main h1').textContent + ' · ') + T('Письмо А2');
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
// A list opens where it was left. The menu always opens it from the top.
let spots = {}, shown = location.hash || '#tasks', byMenu = false;
$('#nav').addEventListener('click', e => { const a = e.target.closest('a'); byMenu = !!a && a.hash !== shown; });
addEventListener('hashchange', () => {
  if (byMenu) spots = {}; else spots[shown] = scrollY;
  byMenu = false; shown = location.hash || '#tasks';
  route(); enter(); scrollTo(0, !shown.includes('-') && spots[shown] || 0);
  $('#app').focus({ preventScroll: true });
});
// Pages that show saved answers and hold no typing.
const showsSaved = () => /^#?(tasks|errors|words|history|drills)?$/.test(location.hash);
function redrawSaved() { if (location.hash === '#history') redrawHistory(); else if (showsSaved()) route(); }
function boot(data) {
  if (data?.drafts) LS.set('drafts', drafts = { ...data.drafts, ...drafts });
  if (data?.exam && !exam) { exam = data.exam; learnTasks(); }
  route(); enter();
  const before = JSON.stringify(attempts);
  connect(() => { if (JSON.stringify(attempts) !== before && showsSaved()) route(); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
