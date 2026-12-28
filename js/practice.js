// Practice of the learner's own mistakes, mixed with other sentences, and the full rules.
const MINE = 3;      // own mistakes in one round, each gets new sentences by Claude
const OTHERS = 3;    // sentences on other topics
const ROUND_MIN = 8; // a round with few own mistakes gets more other sentences

/* ---------- rules ---------- */
function ruleBody(tag) {
  const out = [];
  let list = null;
  for (const line of RULES[tag].split('\n')) {
    const [ru, en] = line.split('|'), text = isEn() && en || ru;
    if (line[0] === '#') { out.push(h('h3', {}, isEn() ? en : ru.slice(2))); list = null; }
    else if (line[0] === '!') { const [was, now] = diff(...line.slice(2).split(' > ')); out.push(h('div', { lang: 'nl' }, h('p', { class: 'was' }, was), h('ul', { class: 'opts yes' }, h('li', {}, now)))); list = null; }
    else { if (!list) out.push(list = h('ul', { class: 'rules' })); list.append(h('li', {}, rich(text))); }
  }
  return h('div', { class: 'v m' }, out);
}
const tagName = tag => { const x = T(tag); return x[0].toUpperCase() + x.slice(1); };
const ruleOf = (tag, title) => RULES[tag] && h('details', { class: 'quiet' }, h('summary', {}, title || T`Правило целиком: ${T(tag)}`), ruleBody(tag));

/* ---------- a round ---------- */
// The whole sentence with the mistake and its corrected versions. Other mistakes in the same sentence are already corrected.
function wholeOf(m) {
  const s = sentenceOf(m), all = [m.right, ...(m.more || [])];
  if (!s) return { q: m.wrong, a: all };
  const labels = m.refs.flatMap(([a]) => TASK[a.task]?.fields || []).map(f => f.l + ': '), others = m.refs.flatMap(([a]) => a.errors).filter(e => e.wrong !== m.wrong);
  const mend = part => others.reduce((t, e) => t.replace(new RegExp(`(?<!\\p{L})${e.wrong.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u'), () => e.right), part);
  const label = labels.find(l => s[0].startsWith(l)) || '', before = mend(s[0].slice(label.length)), after = mend(s[2]);
  const put = x => (before + x + after).trim().replace(/([.!?])[.!?]+$/, '$1');
  return { q: put(m.wrong), a: all.map(put) };
}
const ownItem = m => ({ k: 'f', mix: true, ...wholeOf(m), say: m.mean, why: m.why, tag: m.tag, m, done: (ok, hint) => markMistake(m, ok, hint) });
// One question per sentence: the same mistake can be saved twice, as "dit dag" and as "Op dit dag".
function ownItems(list) {
  const by = new Map();
  for (const d of list.map(ownItem)) {
    const twin = by.get(d.q), done = twin?.done;
    if (!twin) by.set(d.q, d);
    else Object.assign(twin, { a: [...new Set([...twin.a, ...d.a])], done: (...x) => { done(...x); d.done(...x); } });
  }
  return [...by.values()];
}
const bank = () => Object.entries(MIXED).flatMap(([tag, rows]) => rows.split('\n').map((l, i) => { const [q, a, ru, en, why, whyEn] = l.split('|'); return { k: 'f', mix: true, id: tag + i, q, a: a.split('/'), say: { ru, en }, why: { ru: why, en: whyEn }, tag }; }));
// Up to n items, as many different topics as possible.
function varied(list, n) {
  const out = [], seen = new Set();
  for (const x of list) if (out.length < n && !seen.has(x.tag)) { seen.add(x.tag); out.push(x); }
  for (const x of list) if (out.length < n && !out.includes(x)) out.push(x);
  return out;
}
// Ready sentences; the ones of the last rounds come only when there is nothing else.
function fromBank(n, fits) {
  const used = LS.get('mixed', []), list = shuffle(bank().filter(fits)).sort((a, b) => used.indexOf(a.id) - used.indexOf(b.id)), out = varied(list, n);
  LS.set('mixed', [...used.filter(id => !out.some(x => x.id === id)), ...out.map(x => x.id)].slice(-24));
  return out;
}
const flawless = x => ({ ...x, q: x.a[0], clean: true });
// A random order in which one topic does not come twice in a row, if that is possible.
function spread(list, last) {
  const left = shuffle(list), out = [];
  while (left.length) {
    const count = {};
    for (const x of left) count[x.tag] = (count[x.tag] || 0) + 1;
    const big = Object.keys(count).find(t => t !== last && count[t] * 2 > left.length), i = left.findIndex(x => big ? x.tag === big : x.tag !== last);
    const [x] = left.splice(Math.max(i, 0), 1);
    out.push(x); last = x.tag;
  }
  return out;
}
// Mistakes that are not corrected yet, one or more old ones to check, and sentences on other topics, some without a mistake.
function mineRound(from) {
  const mine = list => list.filter(m => !from || m.refs.some(([a]) => a.id === from)), due = mine(dueMistakes());
  const all = ownItems(due.length ? due.sort((a, b) => a.due - b.due || a.refs.at(-1)[0].at - b.refs.at(-1)[0].at) : shuffle(mine(openMistakes())));
  const own = varied(all.filter(d => !d.m.ok), MINE), old = all.filter(d => d.m.ok);
  own.push(...varied(old, MINE - own.length));
  const check = old.filter(d => !own.includes(d)).slice(0, 1), tags = new Set(own.map(d => d.tag));
  const n = Math.max(OTHERS, ROUND_MIN - own.length * (1 + SIMILAR)) - check.length, others = fromBank(n, x => !tags.has(x.tag)).map((x, i) => n > 2 && i % 2 ? x : flawless(x));
  // The meaning of a new mistake comes with the reply of Claude, so other sentences go first.
  const ready = [...others, ...[...own, ...check].filter(d => d.say)], first = spread(ready).slice(0, 2);
  return { own, list: [...first, ...spread([...own, ...check, ...others].filter(d => !first.includes(d)), first.at(-1)?.tag)] };
}
// New sentences are mixed into the questions that are still to come. What Claude does not give comes from the ready ones.
async function growRound(s, own) {
  let found = new Map();
  try { found = await similarTo(own, s.ctl.signal); } catch (e) { s.failed = e; }
  if (s.left) return;
  const fresh = [], tags = new Set(own.map(d => d.tag));
  for (const [d, item] of found) {
    if (say(item.say)) for (const [a, e] of d.m.refs) { e.mean = item.say; a.p = stamp(); }
    for (const x of s.queue) if (x.m === d.m) x.say ||= item.say;
    fresh.push(...item.ex.map(x => ({ k: 'f', mix: true, q: x.q, a: x.a, say: x.ru, why: say(x.why) ? x.why : d.why, tag: d.tag })));
  }
  const lack = own.length * SIMILAR - fresh.length;
  if (lack > 0) fresh.push(...fromBank(lack, x => tags.has(x.tag) && !s.queue.some(d => d.id === x.id)));
  if (found.size) { keep(); sync(); }
  const rest = s.queue.splice(s.n + 1);
  s.queue.push(...spread([...rest, ...fresh], s.queue.at(-1)?.tag));
  s.total += fresh.length; s.plan = s.queue.length; s.wait = false;
  s.fresh();
}
// The hints of a question, from vague to exact.
function hintsOf(d) {
  if (d.clean) return [h('p', {}, T('В этом предложении ошибок нет.'))];
  const place = diff(d.q, d.a[0])[0], lost = !place.some(x => x.nodeType);
  return [lost ? h('p', {}, T('В предложении не хватает слова.')) : h('p', {}, T('Ошибка здесь:'), ' ', h('span', { lang: 'nl' }, place.map(x => x.nodeType ? h('mark', {}, x.textContent) : x))), h('p', {}, T`Тема: ${T(d.tag)}.`), h('p', {}, say(d.why))];
}
