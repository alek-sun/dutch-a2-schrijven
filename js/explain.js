// Clickable words and phrases with a pop-up, and full translations of a task.
const { live, translationOf, closeTip, retell } = (() => {
  const TOKEN = /’s(?!\p{L})|[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu;
  const GAP = 10; // most words that may stand between the parts of a split phrase
  const rows = s => s.trim().split('\n').map(l => l.split('|'));
  const tokens = text => [...text.matchAll(TOKEN)].map(m => ({ key: m[0].toLowerCase(), from: m.index, to: m.index + m[0].length }));
  const table = text => new Map(rows(text).map(([key, ...rest]) => [key, rest]));
  let words, phrases, same;
  // Dictionaries for the current language. The Dutch part always comes from the Russian files.
  function retell() {
    const en = isEn(), w = en && table(EN.WORDS), p = en && table(EN.PHRASES);
    words = new Map(rows(WORDS).flatMap(([forms, base, ru, info]) => { const all = forms.split(','), [tr, more] = w ? w.get(all[0]) : [ru, info]; return all.map(f => [f, { base, ru: tr, info: more }]); }));
    phrases = rows(PHRASES).map(([text, ru, info, only]) => { const [tr, more] = p ? p.get(text) : [ru, info]; return { only, parts: text.split('…').map(x => tokens(x).map(t => t.key)), ru: tr, info: more }; })
      .sort((a, b) => b.parts.flat().length - a.parts.flat().length || a.parts.length - b.parts.length);
    same = new Map(rows(en ? EN.SAME : SAME).map(([nl, ru, info]) => [nl, { ru, info }]));
  }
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
      const g = { head, ru: p.ru, info: p.info, only: p.only, spans: [] };
      ids.forEach(k => { toks[k].group = g; });
    }
  }

  const data = new WeakMap();
  // `extra`: explanations that belong to one task, { nl, base, tr }.
  function live(text, extra = []) {
    const toks = tokens(text), out = [], own = new Map(), long = [];
    for (const { nl, base, tr } of extra) {
      const keys = tokens(nl).map(t => t.key);
      if (keys.length > 1) long.push({ parts: [keys], ru: say(tr) }); else if (keys.length) own.set(keys[0], { base, ru: say(tr) });
    }
    group(toks, text, [...long, ...phrases]);
    let end = 0, first = true;
    toks.forEach((t, i) => {
      const gap = text.slice(end, t.from), g = t.group;
      if (g && g === toks[i - 1]?.group) { const s = h('span', { class: 'p' }, gap); g.spans.push(s); out.push(s); } else out.push(gap);
      const raw = text.slice(t.from, t.to), word = !g?.only && (own.get(t.key) || words.get(t.key));
      end = t.to;
      if (!word && !g) return out.push(raw);
      const s = h('span', { class: g ? 'w p' : 'w', tabindex: first ? 0 : -1 }, raw);
      first = false;
      g?.spans.push(s);
      data.set(s, { raw, word, group: g });
      out.push(s);
    });
    return h('span', { class: 'live', lang: 'nl' }, out, text.slice(end));
  }

  /* ---------- pop-up ---------- */
  const tip = h('div', { class: 'tip', role: 'status', hidden: true });
  document.body.append(tip);
  let open = null;
  const entry = (head, base, ru, info) => h('div', {}, h('p', {}, h('b', { lang: 'nl' }, head), base && h('span', { class: 'dim', lang: 'nl' }, ' ' + base)), h('p', {}, ru), info && h('p', { class: 'dim small' }, info));
  function closeTip() {
    if (!open) return;
    document.querySelectorAll('.w.on,.p.on').forEach(s => s.classList.remove('on'));
    open = null; tip.hidden = true;
  }
  function openTip(s) {
    closeTip();
    const { raw, word, group: g } = data.get(s);
    open = s;
    (g?.spans || [s]).forEach(x => x.classList.add('on'));
    tip.replaceChildren(...[g && entry(g.head, '', g.ru, g.info), word && entry(raw, word.base.toLowerCase() !== raw.toLowerCase() && word.base, word.ru, word.info)].filter(Boolean));
    tip.hidden = false;
    const r = s.getClientRects()[0], room = document.documentElement.clientWidth, top = r.bottom + 8;
    tip.style.left = Math.max(12, Math.min(r.left, room - tip.offsetWidth - 12)) + scrollX + 'px';
    tip.style.top = (top + tip.offsetHeight > innerHeight && r.top - tip.offsetHeight > 8 ? r.top - tip.offsetHeight - 8 : top) + scrollY + 'px';
  }
  const toggle = s => open === s ? closeTip() : openTip(s);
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
  return { live, translationOf, closeTip, retell };
})();
