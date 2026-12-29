// Short signals after a check, like a marimba: two rising notes for a success, two falling ones for a failure.
const chime = (() => {
  const UP = [784, 1175], DOWN = [440, 330], STEP = .13, VOLUME = .2; // Hz; seconds
  let ctx = null;
  // Browsers allow sound only after a click or a key press, and a mark can arrive a minute later.
  const wake = () => { ctx ??= new AudioContext(); return ctx.resume(); };
  for (const type of ['click', 'keydown']) addEventListener(type, () => { wake().catch(() => {}); }, true);
  const tone = (hz, at, length, volume) => {
    const note = new OscillatorNode(ctx, { frequency: hz }), gain = new GainNode(ctx, { gain: 0 });
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(volume, at + .006); gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    note.connect(gain).connect(ctx.destination);
    note.start(at); note.stop(at + length);
  };
  // The short high tone is the knock of the stick on the wood.
  const strike = (hz, at) => { tone(hz, at, .32, VOLUME); tone(hz * 4, at, .07, VOLUME * .4); };
  return ok => wake().then(() => (ok ? UP : DOWN).forEach((hz, i) => strike(hz, ctx.currentTime + .01 + i * STEP))).catch(() => {}); // the result is on the screen anyway
})();
