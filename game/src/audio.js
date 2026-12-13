// Tiny synthesized sounds: no audio files, everything is WebAudio.

let ctx = null;
let master = null;

export function ensureAudio(state) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = state.muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function setMuted(state) {
  if (master) master.gain.value = state.muted ? 0 : 0.5;
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.15, lowpass = 900, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  cast() { noise(0.35, 0.08, 2400); tone(700, 0.3, 'sine', 0.05, 300); },
  plop() { tone(320, 0.18, 'sine', 0.22, 90); noise(0.2, 0.12, 700); },
  nibble() { tone(520, 0.09, 'sine', 0.12, 380); },
  bite() { tone(880, 0.14, 'square', 0.12); tone(1174, 0.2, 'square', 0.12, null, 0.1); noise(0.3, 0.16, 1200); },
  hook() { tone(440, 0.16, 'triangle', 0.25, 880); },
  reel() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.03); },
  splash() { noise(0.4, 0.18, 1000); },
  snap() { tone(1200, 0.25, 'sawtooth', 0.18, 200); noise(0.2, 0.14, 3000); },
  escape() { tone(500, 0.4, 'sine', 0.16, 180); noise(0.35, 0.12, 800); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.22, null, i * 0.11)); noise(0.5, 0.1, 900); },
  coin() { tone(1568, 0.12, 'square', 0.1); tone(2093, 0.22, 'square', 0.1, null, 0.08); },
  buy() { tone(784, 0.15, 'triangle', 0.2); tone(1046, 0.25, 'triangle', 0.2, null, 0.1); },
  deny() { tone(220, 0.2, 'square', 0.12, 180); },
};
