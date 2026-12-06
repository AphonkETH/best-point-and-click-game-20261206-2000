// Every sound in the game is synthesized with WebAudio — no audio files, no
// network. A soft pad plays under the night; each action answers with its own
// small sound the moment it happens.
export function createSounds() {
  let ctx = null;
  let master = null;
  let musicNodes = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (ctx) return ctx;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return ctx;
  }
  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, filterFreq, when = 0, sweepTo = null) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }

  return {
    get muted() { return muted; },
    /** Start the audio world on the first user gesture; browsers need one. */
    start() {
      if (started) return;
      if (!ensure()) return;
      started = true;
      if (ctx.state === 'suspended') void ctx.resume();
      this.startMusic();
    },
    startMusic() {
      if (!ensure() || musicNodes) return;
      // A slow, warm pad: two detuned triangles under a low root, breathing gently.
      const pad = ctx.createGain();
      pad.gain.value = 0.05;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 620;
      pad.connect(filter); filter.connect(master);
      const notes = [110, 164.81, 220, 277.18];
      const oscs = notes.map((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = i < 2 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        osc.detune.value = i % 2 === 0 ? -4 : 4;
        osc.connect(pad);
        osc.start();
        return osc;
      });
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain); lfoGain.connect(pad.gain);
      lfo.start();
      musicNodes = { oscs, lfo, pad };
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.9;
    },
    click() { tone(660, 0.07, 'sine', 0.12); },
    talk() { tone(392, 0.09, 'triangle', 0.1); tone(523, 0.08, 'triangle', 0.08, 0.09); },
    pickup() { tone(523, 0.1, 'triangle', 0.14); tone(784, 0.16, 'triangle', 0.14, 0.08); },
    locked() { tone(196, 0.12, 'square', 0.06); tone(155, 0.16, 'square', 0.06, 0.1); },
    crate() { noise(0.18, 0.16, 900, 0, 300); tone(330, 0.1, 'triangle', 0.08, 0.05); },
    door() {
      noise(0.5, 0.12, 420, 0, 900);
      tone(220, 0.4, 'sine', 0.07, 0.05, 330);
    },
    pour() { noise(0.7, 0.1, 1400, 0, 500); tone(440, 0.2, 'sine', 0.05, 0.4); },
    match() { noise(0.12, 0.2, 2600, 0, 900); },
    ignite() {
      this.match();
      noise(0.9, 0.14, 700, 0.08, 2400);
      tone(523, 0.5, 'triangle', 0.1, 0.15);
      tone(659, 0.5, 'triangle', 0.1, 0.3);
      tone(784, 0.9, 'triangle', 0.12, 0.45);
    },
    meow() { tone(620, 0.32, 'sine', 0.12, 0, 880); tone(880, 0.2, 'sine', 0.07, 0.28, 700); },
    success() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.5, 'triangle', 0.12, i * 0.14));
    },
    step() { noise(0.05, 0.05, 500); },
  };
}
