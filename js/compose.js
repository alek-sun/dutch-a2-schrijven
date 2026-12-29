// Building a sentence from word tiles, and tools for editing a sentence.

// Word tiles. A click takes a tile out or puts it in, dragging moves it. The first word stays in its place.
// `now` keeps the state between redraws: { picked, pool, hole, room }. `room` words were taken out at the place `hole`, and the next ones go there; without them a word goes to the end.
function tileBoard(now, words, end, changed) {
  const NEAR = 6, REACH = 24; // px: a shorter move is a click; how far from the line a tile may be dropped
  const slot = h('div', { class: 'tiles slot', lang: 'nl' }), rest = h('div', { class: 'tiles', lang: 'nl' });
  const picked = now.picked ??= [words[0]], pool = now.pool ??= shuffle(words.slice(1));
  const take = i => {
    now.room = now.room && (i === now.hole || i === now.hole - 1) ? now.room + 1 : 1;
    now.hole = i; pool.push(...picked.splice(i, 1));
    if (i === picked.length) now.room = 0;
  };
  const put = w => { if (now.room) { now.room--; picked.splice(now.hole++, 0, w); } else picked.push(w); };
  const done = () => { draw(); changed(); };
  // The place in the sentence under the pointer, not counting the dragged tile.
  const placeAt = (x, y, tile) => {
    const tiles = [...slot.querySelectorAll('button')].filter(b => b !== tile);
    const i = tiles.findIndex((b, n) => { const r = b.getBoundingClientRect(); return n && (y < r.top || y <= r.bottom && x < (r.left + r.right) / 2); });
    return [i < 0 ? tiles.length : i, tiles];
  };
  const over = (box, y, reach) => { const r = box.getBoundingClientRect(); return y > r.top - reach && y < r.bottom + reach; };
  function tile(w, i, inSlot) {
    let moved = false;
    const b = btn(w, () => { if (moved) return; if (inSlot) take(i); else put(...pool.splice(i, 1)); done(); });
    b.onpointerdown = e => {
      if (e.button || b.disabled) return;
      const { clientX: x0, clientY: y0 } = e;
      let at = null;
      moved = false; b.setPointerCapture(e.pointerId);
      const clear = () => slot.querySelectorAll('.before,.after').forEach(x => x.classList.remove('before', 'after'));
      b.onpointermove = m => {
        const dx = m.clientX - x0, dy = m.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < NEAR) return;
        if (!moved) { moved = true; b.classList.add('drag'); }
        b.style.translate = `${dx}px ${dy}px`;
        clear(); at = null;
        if (!over(slot, m.clientY, REACH)) return;
        const [n, tiles] = placeAt(m.clientX, m.clientY, b);
        at = n; tiles[n] ? tiles[n].classList.add('before') : tiles.at(-1).classList.add('after');
      };
      const stop = drop => {
        b.onpointermove = b.onpointerup = b.onpointercancel = null;
        if (!moved) return;
        clear();
        if (drop && !b.disabled) {
          if (at === null) { if (inSlot) take(i); return done(); }
          const [w] = (inSlot ? picked : pool).splice(i, 1);
          if (inSlot && i < now.hole) now.hole--;
          picked.splice(at, 0, w);
          if (now.room && at === now.hole) now.room--;
          if (at <= now.hole) now.hole++;
          return done();
        }
        b.classList.remove('drag'); b.style.translate = '';
      };
      b.onpointerup = () => stop(true); b.onpointercancel = () => stop(false);
    };
    return b;
  }
  function draw() {
    const line = picked.map((w, i) => i ? tile(w, i, true) : h('button', { type: 'button', disabled: true }, w));
    if (now.room && now.hole < picked.length) line.splice(now.hole, 0, h('span', { class: 'hole', 'aria-hidden': 'true' }));
    slot.replaceChildren(...line, h('span', { class: 'end' }, end));
    rest.replaceChildren(...pool.map((w, i) => tile(w, i, false)));
  }
  draw();
  return { slot, rest, read: () => pool.length ? '' : picked.join(' ') + end };
}

// Tools for a sentence that is edited in place: a click selects a word, the buttons move or remove it.
// `original`: the text to go back to. `changed` is called after every change made by a button.
function wordTools(field, original, changed) {
  const WORD = /[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu;
  const words = () => [...field.textContent.matchAll(WORD)].map(m => [m.index, m.index + m[0].length]);
  let at = null, before = null; // the selection as [from, to]: the last one, and the one before a click
  const selection = () => {
    const s = getSelection();
    if (!s.rangeCount || !field.contains(s.anchorNode)) return null;
    const r = s.getRangeAt(0), head = document.createRange();
    head.selectNodeContents(field); head.setEnd(r.startContainer, r.startOffset);
    const from = head.toString().length;
    return [from, from + r.toString().length];
  };
  const select = (from, to) => {
    field.focus(); field.normalize();
    const text = field.firstChild;
    if (text) getSelection().setBaseAndExtent(text, from, text, to);
    look();
  };
  // Indexes of the first and the last word touched by the selection, or null.
  const chosen = () => {
    if (!at) return null;
    const all = words(), hit = all.flatMap(([a, b], i) => (at[0] === at[1] ? a <= at[0] && b >= at[0] : a < at[1] && b > at[0]) ? [i] : []);
    return hit.length ? [hit[0], hit.at(-1), all] : null;
  };
  // The capital belongs to the start of the sentence. A name keeps its own.
  const capital = text => text.replace(/^[^\p{L}]*\p{Ll}/u, x => x.toUpperCase());
  const small = w => knows(w) ? w[0].toLowerCase() + w.slice(1) : w;
  const write = (text, from, to = from) => { field.textContent = text; select(from, to); changed(); look(); };
  // Punctuation stays where it was, only the words change places.
  const move = step => {
    const [i, , all] = chosen(), text = field.textContent, j = i + step, [l, r] = [Math.min(i, j), Math.max(i, j)];
    let [a, b] = [l, r].map(k => text.slice(...all[k]));
    if (!l) a = small(a);
    const next = text.slice(0, all[l][0]) + b + text.slice(all[l][1], all[r][0]) + a + text.slice(all[r][1]), out = l ? next : capital(next);
    const from = j === l ? all[l][0] : all[r][0] + b.length - (all[l][1] - all[l][0]);
    write(out, from, from + (j === l ? b : a).length);
  };
  const remove = () => {
    const [i, k, all] = chosen(), text = field.textContent, head = text.slice(0, all[i][0]).trimEnd(), tail = text.slice(all[k][1]);
    const out = head ? head + tail : capital(tail.trimStart());
    write(out, head.length);
  };
  const tool = (label, run, name) => { const b = btn(label, run); if (name) b.setAttribute('aria-label', name); b.onpointerdown = e => e.preventDefault(); return b; }; // the word stays selected
  const left = tool('←', () => move(-1), T('Передвинуть слово влево')), right = tool('→', () => move(1), T('Передвинуть слово вправо')), del = tool(T('Удалить'), remove), back = tool(T('Вернуть как было'), () => write(original, original.length));
  const editable = () => field.contentEditable !== 'false';
  function look() {
    if (!editable()) return;
    at = selection() || at;
    const c = chosen(), one = c && c[0] === c[1];
    left.disabled = !one || !c[0]; right.disabled = !one || c[0] === c[2].length - 1; del.disabled = !c; back.disabled = field.textContent === original;
  }
  field.addEventListener('pointerdown', () => { before = selection(); });
  field.addEventListener('click', () => {
    if (!editable()) return;
    look();
    const c = at && at[0] === at[1] && chosen(), word = c && c[2][c[0]];
    // The second click on a word puts the cursor inside it.
    if (word && !(before && before[0] === word[0] && before[1] === word[1])) select(...word);
  });
  for (const type of ['keyup', 'input', 'focus']) field.addEventListener(type, look);
  look();
  return h('div', { class: 'tools' }, left, right, del, back);
}
