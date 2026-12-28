// Shared pieces of the interface: icons, switches, the score ring and source notes.
const svg = (cls, box, inner) => { const s = h('span', { class: cls, 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 ${box} ${box}">${inner}</svg>`; return s; }; // static markup only
const ICONS = {
  tasks: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  exam: '<circle cx="12" cy="13.5" r="7"/><path d="M12 9.8v3.7l2.4 1.7M9.5 3.5h5"/>',
  drills: '<path d="M4 9.5v5M7 7v10M17 7v10M20 9.5v5M7 12h10"/>',
  history: '<path d="M5 4.5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7.5L7 20v-3.5H5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1zM8 9h8M8 12.5h5"/>',
  notes: '<path d="M12 6.5C10 5 7.500 4.500 4 4.800v13.200c3.500-.3 6 .2 8 1.700 2-1.500 4.500-2 8-1.700V4.800c-3.500-.3-6 .2-8 1.700zM12 6.500v13.200"/>'
};
const icon = name => svg('ic', 24, ICONS[name]);

// A switch with a sliding marker. `items`: [key, label]. A string `link` makes it a set of page links.
function segmented(label, items, cur, pick) {
  const buttons = items.map(([k, l]) => typeof pick === 'function'
    ? h('button', { type: 'button', onclick: () => { set(k); pick(k); } }, l)
    : h('a', { href: '#' + k }, l));
  const box = h(typeof pick === 'function' ? 'div' : 'nav', { class: 'seg', role: typeof pick === 'function' && 'group', 'aria-label': label }, h('i', { 'aria-hidden': 'true' }), buttons);
  box.style.setProperty('--n', items.length);
  function set(k) {
    items.forEach(([key], i) => {
      const on = key === k;
      if (on) box.style.setProperty('--i', i);
      typeof pick === 'function' ? buttons[i].setAttribute('aria-pressed', on) : on && buttons[i].setAttribute('aria-current', 'page');
    });
  }
  set(cur);
  return { box, set, buttons };
}
function ring(n, of, ok) {
  const len = 2 * Math.PI * 42, e = svg('ring' + (ok ? ' ok' : ''), 100, `<circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="42" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - n / of)}" style="--len:${len}"/>`);
  if (!n) e.classList.add('zero');
  return h('div', { class: 'gauge' }, e, h('p', { class: 'big' }, String(n), h('small', {}, T` из ${of}`)));
}
// Both sentences with the words that differ marked: del in the first one, ins in the second one.
function diff(from, to) {
  const a = from.trim().split(/\s+/), b = to.trim().split(/\s+/), exact = norm(from) === norm(to), eq = (x, y) => exact ? x === y : norm(x) === norm(y);
  const len = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length; i--;) for (let j = b.length; j--;) len[i][j] = eq(a[i], b[j]) ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
  const keepA = new Set(), keepB = new Set();
  for (let i = 0, j = 0; i < a.length && j < b.length;) if (eq(a[i], b[j])) { keepA.add(i++); keepB.add(j++); } else if (len[i + 1][j] >= len[i][j + 1]) i++; else j++;
  const mark = (words, keep, tag) => {
    const out = [];
    for (let i = 0; i < words.length;) { let k = i; while (k < words.length && keep.has(k) === keep.has(i)) k++; const s = words.slice(i, k).join(' '); out.push(i ? ' ' : '', keep.has(i) ? s : h(tag, {}, s)); i = k; }
    return out;
  };
  return [mark(a, keepA, 'del'), mark(b, keepB, 'ins')];
}
const pips = (n, of) => h('span', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: of }, (_, i) => h('i', { class: i < n && 'on' })));
const skeleton = () => h('div', { class: 'card sk', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
const link = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener' }, text);

/* ---------- where a task comes from ---------- */
const sourceOf = t => t.src && SOURCES[t.src[0]];
const tagOf = t => t.made ? h('span', { class: 'tag', title: T('Задание придумал Claude') }, 'Claude') : sourceOf(t)?.duo && h('span', { class: 'tag', title: T('По образцу официального пробного экзамена DUO') }, 'DUO');
function sourceNote(t) {
  const s = sourceOf(t);
  return h('p', { class: 'source dim small' }, h('b', {}, T('Источник: ')), t.made ? [T('придумано Claude в формате экзамена DUO, вместе с переводом. Возможны неточности.'), t.focus?.length > 0 && ' ' + T`Упор на ваши частые ошибки: ${t.focus.map(x => T(x)).join(', ')}.`] : !s ? T('придумано для этого приложения в формате экзамена DUO.')
    : s.duo ? [T`по образцу задания ${t.src[1]} из `, link(s.url, s.name), T('. Ситуация и текст свои.')]
      : [T('тема учебного задания с сайта '), link(s.url, s.name), T('. Ситуация и текст свои. Это не экзамен.')]);
}
function sourcesCard() {
  const duo = Object.values(SOURCES).filter(s => s.duo), n = TASKS.filter(t => sourceOf(t)?.duo).length, sites = TASKS.filter(t => t.src && !sourceOf(t).duo).length;
  return h('section', { class: 'card v m' }, h('h2', {}, T('Откуда задания')),
    h('p', {}, T('Настоящие варианты экзамена А2 не публикуют: '), link('https://www.inburgeren.nl/examen-doen/regels-voor-het-examen.jsp', T('DUO держит их в секрете')), T('. Открыто лежат три официальных пробных экзамена:')),
    h('ul', { class: 'rules' }, duo.map(s => h('li', {}, link(s.url, s.name)))),
    h('p', {}, T`В приложении ${plural(TASKS.length, 'задание', 'задания', 'заданий')}. По образцу официальных: ${n}, у них есть метка `, h('span', { class: 'tag' }, 'DUO'), T`. По темам учебных сайтов: ${sites}. Остальные ${TASKS.length - n - sites} придуманы для приложения. Источник указан в каждом задании.`, everyTask().length > TASKS.length && ' ' + T`Ещё для вас придумал Claude: ${everyTask().length - TASKS.length}.`),
    h('p', { class: 'dim small' }, T('Критерии и баллы взяты из моделей оценки DUO: '), link('https://duo.nl/zakelijk/images/beoordelingsmodel-schrijven-a2-vrij-schrijven-correspondentie.pdf', T('письма и тексты')), ', ', link('https://duo.nl/zakelijk/images/beoordelingsmodel-schrijven-a2-formulier.pdf', T('анкеты')), '.'));
}
