// The learner's own word list. A looked-up word is one row { id, at, word: { nl, q, a, tr, info, ok, due, t } };
// `q` is the sentence with ___ in place of the word, `a` is the word as it stood there, with … between the parts of a split phrase.
const ROUND = 8; // words in one round
const wordId = nl => { let a = 5381, b = 52711; for (const c of nl.toLowerCase()) { a = Math.imul(a, 33) ^ c.codePointAt(0); b = Math.imul(b, 31) + c.codePointAt(0); } return 'w' + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const myWords = () => attempts.filter(a => a.word);
const wordRow = nl => attempts.find(a => a.id === wordId(nl));
const openWords = () => myWords().filter(a => (a.word.ok || 0) < FIXED);
const dueWords = () => openWords().filter(a => (a.word.due || 0) <= Date.now());
// A learned word that is looked up again is forgotten: it starts from the beginning.
function addWord(word) {
  const id = wordId(word.nl), old = attempts.find(a => a.id === id);
  if (old && !old.word.ok) return;
  if (old) markWord(old, false);
  else {
    gone = gone.filter(x => x !== id);
    attempts.unshift({ id, at: Date.now(), word: { ...word, ok: 0, due: 0, t: Date.now() }, p: stamp() });
    keep(); sync();
  }
}
function markWord(row, right) { row.word = { ...row.word, ...schedule(row.word, right) }; row.p = stamp(); keep(); sync(); }
function wordsText() {
  const open = openWords(), n = dueWords().length, next = Math.min(...open.map(a => a.word.due));
  return n ? T`Сегодня повторить: ${n}.` : open.length ? T`На сегодня всё. Следующее повторение: ${dayName(next)}, слов: ${open.filter(a => a.word.due === next).length}.` : T('Все слова выучены.');
}
const wordDrill = () => dueWords().slice(0, ROUND * 3).map(a => ({ k: 'w', q: a.word.q, a: [...new Set([a.word.a, ...(a.word.q ? [] : [a.word.nl])].map(x => x.replaceAll(' … ', ' ')))], say: a.word.tr, w: a, done: ok => markWord(a, ok) }));
const EMPTY_WORDS = 'Нажимайте на слова в заданиях, чтобы увидеть перевод. Они соберутся здесь и вернутся на повторение.';
function wordsPage() {
  const list = h('div'), many = 30; let shown = many;
  const line = a => h('div', { class: 'tr word' }, h('div', {}, h('p', { lang: 'nl' }, h('b', {}, a.word.nl)), h('p', {}, say(a.word.tr)), h('p', { class: 'dim small' }, a.word.ok >= FIXED ? T('выучено') : a.word.due > Date.now() ? T`Повторить: ${dayName(a.word.due)}` : T('Повторить сегодня'))),
    btn(T('Убрать'), () => { dropAttempt(a.id); wordsPage(); }, 'link'));
  const draw = () => { const rows = myWords(); list.replaceChildren(...rows.slice(0, shown).map(line), ...(rows.length > shown ? [h('div', { class: 'more' }, btn(T('Показать ещё'), () => { shown += many; draw(); }))] : [])); };
  draw();
  page(answersHead('words'), card(myWords().length
    ? [h('div', { class: 'r b' }, h('p', {}, wordsText()), dueWords().length > 0 && h('a', { class: 'btn go', href: '#drills-words' }, T('Повторить слова'))), list]
    : h('p', {}, T(EMPTY_WORDS))));
}
