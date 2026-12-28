// Recorded Dutch speech. audio/NAME.mp3 holds clips back to back; CLIPS maps a line to [name, first byte, length].
const { playBtn, stopVoice } = (() => {
  const RATE = .9, PAUSE = 300; // a little slower than recorded; ms between sentences
  const files = {}, el = new Audio();
  let stop = () => {};
  const file = name => files[name] ??= fetch(`audio/${name}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete files[name]; throw e; });
  // The clips of a text, or null when some part of it was not recorded.
  const clipsOf = texts => { const list = texts.flatMap(t => CLIPS[t] ? [t] : sentences(t)).map(t => CLIPS[t]); return list.length && list.every(Boolean) ? list : null; };
  async function play(list, live) {
    for (const [i, [name, from, size]] of list.entries()) {
      const buf = await file(name);
      if (i) await new Promise(done => setTimeout(done, PAUSE));
      if (!live()) return;
      const url = URL.createObjectURL(new Blob([buf.slice(from, from + size)], { type: 'audio/mpeg' }));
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
    const b = h('button', { type: 'button', class: label ? 'play' : 'play bare', onclick: async () => {
      if (on) return stop();
      stop();
      let mine = true;
      stop = () => { mine = false; el.pause(); show(false); };
      show(true);
      try { await play(list, () => mine && b.isConnected); if (mine) show(false); }
      catch (e) { if (mine && e.name !== 'AbortError') { show(false); b.classList.add('failed'); b.after(failed = h('span', { class: 'low small nosound', role: 'alert' }, window.claude ? T('Звук не загрузился. Проверьте интернет и нажмите ещё раз.') : T('Звук не загрузился. Перезапустите server.py.'))); } }
    } });
    function show(playing) {
      on = playing; b.classList.toggle('on', on); b.classList.remove('failed'); failed?.remove();
      b.setAttribute('aria-label', on ? T('Остановить') : T('Послушать'));
      b.replaceChildren(svg('', 24, on ? '<path d="M7 7h10v10H7z"/>' : '<path d="M8 5.5v13l10.500-6.500z"/>'), ...(label ? [label] : []));
    }
    show(false);
    return b;
  }
  return { playBtn, stopVoice: () => stop() };
})();
