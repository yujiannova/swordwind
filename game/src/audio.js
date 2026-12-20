// Pentatonic plucks, gate chimes and storm-gust noise, all synthesized
// with WebAudio so the game ships no sound files.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  const SCALE = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function pluck(freq, delay = 0, gain = 0.22, decay = 0.9) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.995, t0 + decay);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + decay + 0.05);
    const harm = ctx.createOscillator();
    const hg = ctx.createGain();
    harm.type = 'sine';
    harm.frequency.value = freq * 2;
    hg.gain.setValueAtTime(gain * 0.35, t0);
    hg.gain.exponentialRampToValueAtTime(0.0001, t0 + decay * 0.5);
    harm.connect(hg).connect(master);
    harm.start(t0);
    harm.stop(t0 + decay * 0.5 + 0.05);
  }

  function noiseBurst(seconds, gain, filterFrom, filterTo) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(filterFrom, t0);
    filter.frequency.exponentialRampToValueAtTime(filterTo, t0 + seconds);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + seconds * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    gate(combo, perfect) {
      const base = Math.min(combo, SCALE.length - 3);
      pluck(SCALE[base], 0, 0.24, 1.1);
      pluck(SCALE[base + 2], 0.09, 0.2, 1.1);
      if (perfect) pluck(SCALE[base + 4] || SCALE[7], 0.18, 0.22, 1.4);
    },
    orb() { pluck(880, 0, 0.16, 0.7); pluck(1174.66, 0.07, 0.14, 0.9); },
    miss() { pluck(196, 0, 0.18, 0.8); pluck(164.81, 0.12, 0.16, 1.0); },
    gust() { noiseBurst(2.4, 0.34, 320, 1250); },
    crash() {
      noiseBurst(0.5, 0.4, 900, 140);
      pluck(98, 0, 0.3, 1.2);
    },
    dash() { noiseBurst(0.7, 0.16, 600, 2100); },
    win() { [0, 2, 4, 5, 7].forEach((n, i) => pluck(SCALE[n], i * 0.16, 0.24, 1.6)); },
    loss() { [4, 3, 1, 0].forEach((n, i) => pluck(SCALE[n] / 2, i * 0.24, 0.22, 1.5)); },
  };
}
