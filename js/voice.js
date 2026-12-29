// Recorded Dutch speech. audio/NAME.mp3 holds clips back to back; CLIPS maps a line to [name, first byte, length].
const { playBtn, stopVoice } = (() => {
  const RATE = .9, PAUSE = 300; // a little slower than recorded; ms between sentences
  const files = {}, el = new Audio();
  let stop = () => {};
  // Asks for one clip only. A host without range requests sends the whole file, which is kept for the other clips.
  const load = async ([name, from, size]) => {
    if (files[name]) return files[name].slice(from, from + size);
    const r = await fetch(`audio/${name}.mp3`, { headers: { Range: `bytes=${from}-${from + size - 1}` } });
    if (!r.ok) throw Error(r.status);
    const buf = await r.arrayBuffer();
    if (r.status === 206) return buf;
    files[name] = buf;
    return buf.slice(from, from + size);
  };
  const clips = new Map();
  const clip = c => { const key = c.join(); if (!clips.has(key)) clips.set(key, load(c).catch(e => { clips.delete(key); throw e; })); return clips.get(key); };
  // The clips of a text, or null when some part of it was not recorded.
  const clipsOf = texts => { const list = texts.flatMap(t => CLIPS[t] ? [t] : sentences(t)).map(t => CLIPS[t]); return list.length && list.every(Boolean) ? list : null; };
  async function play(list, live) {
    for (const [i, c] of list.entries()) {
      const buf = await clip(c);
      if (list[i + 1]) clip(list[i + 1]).catch(() => {}); // the next sentence in advance
      if (i) await new Promise(done => setTimeout(done, PAUSE));
      if (!live()) return;
      const url = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
      try {
        await new Promise((done, fail) => {
          el.onended = el.onpause = done; el.onerror = () => fail(Error('audio'));
          el.ontimeupdate = () => { if (!live()) el.pause(); };
          el.src = url; el.playbackRate = RATE; el.play().catch(fail);
        });
      } finally { el.onended = el.onpause = el.onerror = el.ontimeupdate = null; URL.revokeObjectURL(url); }
      if (!live()) return;
    }
  }
  // A button that reads the texts aloud, or null when there is no recording. Without `label` only the icon is shown.
  function playBtn(texts, label) {
    const list = clipsOf([texts].flat());
    if (!list) return null;
    let on = false, failed = null;
    const b = h('button', { type: 'button', class: label ? 'play' : 'play bare', onclick: () => on ? stop() : start() });
    async function start(auto) {
      stop();
      let mine = true;
      stop = () => { mine = false; el.pause(); show(false); };
      show(true);
      try { await play(list, () => mine && b.isConnected); if (mine) show(false); }
      catch (e) { if (mine && auto && e.name === 'NotAllowedError') show(false); else if (mine && e.name !== 'AbortError') { show(false); b.classList.add('failed'); b.after(failed = h('span', { class: 'low small nosound', role: 'alert' }, window.claude ? T('Звук не загрузился. Проверьте интернет и нажмите ещё раз.') : T('Звук не загрузился. Перезапустите server.py.'))); } }
    }
    function show(playing) {
      on = playing; b.classList.toggle('on', on); b.classList.remove('failed'); failed?.remove();
      const does = on ? T('Остановить') : T('Послушать');
      if (!label) b.setAttribute('aria-label', does + ': ' + texts);
      b.replaceChildren(svg('', 24, on ? '<path d="M7 7h10v10H7z"/>' : '<path d="M8 5.5v13l10.500-6.500z"/>'), ...(label ? [does] : []));
    }
    show(false);
    // Plays without a press. A browser may forbid that, then the button simply stays.
    b.auto = () => { if (!on && b.isConnected) start(true); };
    return b;
  }
  return { playBtn, stopVoice: () => stop() };
})();
