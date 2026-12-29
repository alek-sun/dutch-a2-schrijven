// Clickable words and phrases with a pop-up, and full translations of a task.
const { live, translationOf, closeTip, retell, sentences, knows, wordsMissed } = (() => {
  const TOKEN = /’s(?!\p{L})|[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu;
  const GAP = 10; // most words that may stand between the parts of a split phrase
  const rows = s => s.trim().split('\n').map(l => l.split('|'));
  const tokens = text => [...text.matchAll(TOKEN)].map(m => ({ key: m[0].toLowerCase(), from: m.index, to: m.index + m[0].length }));
  const table = text => new Map(rows(text).map(([key, ...rest]) => [key, rest]));
  // Explanations are kept in both languages: { tr: { ru, en }, info: { ru, en } }.
  const both = (ru, info, [en, more] = []) => ({ tr: { ru, en: en || ru }, info: info || more ? { ru: info || '', en: more || '' } : '' });
  const enWords = table(EN.WORDS), enPhrases = table(EN.PHRASES);
  const words = new Map(rows(WORDS).flatMap(([forms, base, ru, info]) => { const keys = forms.split(','), x = { base, ...both(ru, info, enWords.get(keys[0])) }; return keys.map(f => [f, x]); }));
  const phrases = rows(PHRASES).map(([text, ru, info, only]) => ({ only, parts: text.split('…').map(x => tokens(x).map(t => t.key)), ...both(ru, info, enPhrases.get(text)) }))
    .sort((a, b) => b.parts.flat().length - a.parts.flat().length || a.parts.length - b.parts.length);
  let same; // sentences of many tasks in the current language
  const retell = () => { same = new Map(rows(isEn() ? EN.SAME : SAME).map(([nl, ru, info]) => [nl, { ru, info }])); };
  retell();

  // Token indexes of phrase `p` starting at token `i`, or null.
  function match(p, toks, text, i) {
    const got = [], between = (a, b) => text.slice(toks[a].to, toks[b].from);
    const partAt = (part, at) => part.every((k, n) => toks[at + n]?.key === k && (!n || /^[\s,]+$/.test(between(at + n - 1, at + n))));
    let at = i;
    for (const [n, part] of p.parts.entries()) {
      if (n) {
        const last = at - 1;
        while (at < toks.length && at - last <= GAP + 1 && !partAt(part, at)) at++;
        if (at >= toks.length || at - last > GAP + 1 || /[.?!\n]/.test(between(last, at))) return null;
      } else if (!partAt(part, at)) return null;
      part.forEach((_, k) => got.push(at + k));
      at += part.length;
    }
    return got;
  }
  function group(toks, text, list) {
    for (const p of list) for (let i = 0; i < toks.length; i++) {
      const ids = match(p, toks, text, i);
      if (!ids || ids.some(k => toks[k].group)) continue;
      const head = ids.map((k, n) => (n ? k === ids[n - 1] + 1 ? text.slice(toks[k - 1].to, toks[k].from) : ' … ' : '') + text.slice(toks[k].from, toks[k].to)).join('');
      const g = { head, tr: p.tr, info: p.info, only: p.only, spans: [], ids };
      ids.forEach(k => { toks[k].group = g; });
    }
  }

  // The sentence around the tokens `ids` with ___ in their place, or '' when nothing else is left.
  function gapOf(text, toks, ids) {
    const from = toks[ids[0]].from, end = toks[ids.at(-1)].to, stop = /[.?!](?=\s|$)|\n/g;
    let start = 0, last = text.length;
    for (const m of text.matchAll(stop)) { if (m.index < from) start = m.index + 1; else if (m.index >= end) { last = m.index + 1; break; } }
    let out = '', at = start;
    ids.forEach((k, n) => { if (!n || k !== ids[n - 1] + 1 || text.slice(at, toks[k].from).includes('…')) out += text.slice(at, toks[k].from) + '___'; at = toks[k].to; });
    out = (out + text.slice(at, last)).trim();
    return /[\p{L}\p{N}]/u.test(out) ? out : '';
  }

  const data = new WeakMap();
  // `extra`: explanations that belong to one task, { nl, base, tr }.
  function live(text, extra = []) {
    const toks = tokens(text), out = [], own = new Map(), long = [];
    for (const { nl, base, tr } of extra) {
      const keys = tokens(nl).map(t => t.key);
      if (keys.length > 1) long.push({ parts: [keys], tr }); else if (keys.length) own.set(keys[0], { base, tr });
    }
    group(toks, text, [...long, ...phrases]);
    let end = 0, first = true;
    toks.forEach((t, i) => {
      const gap = text.slice(end, t.from), g = t.group;
      if (g && g === toks[i - 1]?.group) { const s = h('span', { class: 'p' }, gap); g.spans.push(s); out.push(s); } else out.push(gap);
      const raw = text.slice(t.from, t.to), word = !g?.only && (own.get(t.key) || words.get(t.key));
      end = t.to;
      if (!word && !g) return out.push(raw);
      const s = h('span', { class: g ? 'w p' : 'w', role: 'button', tabindex: first ? 0 : -1 }, raw);
      first = false;
      g?.spans.push(s);
      data.set(s, { raw, word, group: g, gap: ids => gapOf(text, toks, ids), at: i });
      out.push(s);
    });
    return h('span', { class: 'live', lang: 'nl' }, out, text.slice(end));
  }

  /* ---------- words of a mistake ---------- */
  const knows = w => words.has(w.toLowerCase());
  const row = (nl, text, toks, ids, a, x) => ({ nl, q: gapOf(text, toks, ids), a, tr: x.tr, info: x.info || '' });
  // Words of the right sentence that the answer lacks, as rows for the word list. Another word order gives nothing.
  function wordsMissed(answer, right) {
    const toks = tokens(right), had = tokens(answer).map(t => t.key), out = new Map(), text = i => right.slice(toks[i].from, toks[i].to);
    const lost = toks.map(t => { const i = had.indexOf(t.key); return i < 0 || !had.splice(i, 1); });
    group(toks, right, phrases.filter(p => p.only));
    toks.forEach((t, i) => {
      if (!lost[i]) return;
      const g = t.group, x = words.get(t.key);
      if (g) return out.set(g.head, row(g.head, right, toks, g.ids, g.head, g));
      // An article is learned with its noun; one adjective may stand between them.
      const noun = ['de', 'het', 'een'].includes(t.key) && [i + 1, i + 2].find(k => { const base = toks[k] && !/[.,?!;:]/.test(right.slice(t.to, toks[k].from)) && words.get(toks[k].key)?.base; return base && (t.key === 'het' ? /^het /.test(base) : /^(de|het) /.test(base)); });
      if (noun) { const y = words.get(toks[noun].key); return out.set(y.base, row(y.base, right, toks, [i, noun], text(i) + (noun === i + 1 ? ' ' : ' … ') + text(noun), y)); }
      if (x && !out.has(x.base)) out.set(x.base, row(x.base, right, toks, [i], text(i), x));
    });
    return [...out.values()];
  }

  /* ---------- pop-up ---------- */
  const tip = h('div', { class: 'tip', role: 'status', hidden: true });
  document.body.append(tip);
  let open = null;
  function entry(head, base, x, word) {
    const box = h('p', { class: 'small keep' }), stop = f => e => { e.stopPropagation(); f(); draw(); };
    const draw = () => box.replaceChildren(...(wordRow(word.nl) ? [h('span', { class: 'dim' }, T('В словаре')), btn(T('Убрать'), stop(() => dropAttempt(wordId(word.nl))), 'link')] : [btn(T('Добавить в словарь'), stop(() => addWord(word)), 'link')]));
    draw();
    return h('div', {}, h('p', {}, h('b', { lang: 'nl' }, head), base && h('span', { class: 'dim', lang: 'nl' }, ' ' + base), playBtn(word.nl)), h('p', {}, say(x.tr)), noteOf(x.info) && h('p', { class: 'dim small' }, noteOf(x.info)), box);
  }
  function closeTip() {
    if (!open) return;
    document.querySelectorAll('.w.on,.p.on').forEach(s => s.classList.remove('on'));
    open = null; tip.hidden = true;
  }
  // `learn`: the word was looked up, so it goes to the word list. Walking over the words with the arrow keys adds nothing.
  function openTip(s, learn) {
    closeTip();
    const { raw, word, group: g, gap, at } = data.get(s), item = (nl, ids, a, x) => ({ nl, q: gap(ids), a, tr: x.tr, info: x.info || '' });
    const found = [g && [g.head, '', g, item(g.head, g.ids, g.head, g)], word && [raw, word.base.toLowerCase() !== raw.toLowerCase() && word.base, word, item(word.base || raw, [at], raw, word)]].filter(Boolean);
    if (learn) addWord(found[0][3]);
    open = s;
    (g?.spans || [s]).forEach(x => x.classList.add('on'));
    tip.replaceChildren(...found.map(x => entry(...x)));
    tip.hidden = false;
    const r = s.getClientRects()[0], room = document.documentElement.clientWidth, top = r.bottom + 8;
    tip.style.left = Math.max(12, Math.min(r.left, room - tip.offsetWidth - 12)) + scrollX + 'px';
    tip.style.top = (top + tip.offsetHeight > innerHeight && r.top - tip.offsetHeight > 8 ? r.top - tip.offsetHeight - 8 : top) + scrollY + 'px';
  }
  const toggle = s => open === s ? closeTip() : openTip(s, true);
  document.addEventListener('click', e => {
    const s = e.target.closest('.w');
    if (!s) { if (!tip.contains(e.target)) closeTip(); return; }
    e.preventDefault(); // a word inside a label must not move the focus to its field
    if (getSelection().isCollapsed) toggle(s);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') return closeTip();
    const s = e.target.closest?.('.w');
    if (!s) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(s); }
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const all = [...s.closest('.live').querySelectorAll('.w')], next = all[all.indexOf(s) + step];
    e.preventDefault();
    if (next) { s.tabIndex = -1; next.tabIndex = 0; next.focus(); if (open) openTip(next); }
  });
  addEventListener('resize', closeTip);

  /* ---------- full translation ---------- */
  const sentences = text => text.split('\n').flatMap(l => l.match(/.+?[.?!](?=\s+[\p{Lu}’]|\s*$)|.+$/gu) || []).map(s => s.trim()).filter(Boolean);
  // Each list holds { nl, ru, info }; `left` counts translations that found no sentence.
  function translationOf(t) {
    if (t.made) return { ...Object.fromEntries(Object.entries(t.tr).map(([k, list]) => [k, list.map(s => ({ nl: s.nl, ...(s.tr ? { ru: say(s.tr), info: say(s.note) } : same.get(s.nl)) }))])), left: 0 };
    const [task, model] = (isEn() ? EN : window).FULL[t.id].split('\n=\n').map(rows);
    const take = (texts, own) => texts.flatMap(sentences).map(nl => { const s = same.get(nl) || (([ru, info]) => ({ ru, info }))(own.shift() || []); return { nl, ...s }; });
    const res = { sit: take([t.sit], task), points: take(t.points, task), fields: take((t.fields || []).map(f => f.l), []), model: take([t.model], model) };
    return { ...res, left: task.length + model.length };
  }
  // A closed pop-up must not keep buttons in the other language.
  return { live, translationOf, closeTip, retell: () => { retell(); tip.replaceChildren(); }, sentences, knows, wordsMissed };
})();
