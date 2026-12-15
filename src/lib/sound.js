let ctx = null;
let master = null;
let enabled = true;
let volume = 0.6;

export function configureSound(on, vol) {
  enabled = !!on;
  volume = Math.max(0, Math.min(1, (Number(vol) || 0) / 100));
  if (master) master.gain.value = volume * 0.5;
}

function ensure() {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume * 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone({ f = 440, t = 0.08, type = 'sine', v = 0.4, delay = 0, slide = 0 }) {
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  const st = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, st);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), st + t);
  g.gain.setValueAtTime(0.0001, st);
  g.gain.exponentialRampToValueAtTime(v, st + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, st + t);
  o.connect(g);
  g.connect(master);
  o.start(st);
  o.stop(st + t + 0.03);
}

function noise({ t = 0.5, v = 0.5, freq = 900 }) {
  const c = ensure();
  if (!c) return;
  const len = Math.floor(c.sampleRate * t);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = v;
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start();
}

const SOUNDS = {
  tap: () => tone({ f: 520, t: 0.05, type: 'triangle', v: 0.25 }),
  reveal: () => tone({ f: 600, t: 0.09, type: 'sine', v: 0.32, slide: 160 }),
  flag: () => { tone({ f: 420, t: 0.06, type: 'square', v: 0.12 }); tone({ f: 630, t: 0.08, type: 'square', v: 0.12, delay: 0.05 }); },
  unflag: () => tone({ f: 380, t: 0.07, type: 'square', v: 0.1, slide: -120 }),
  hint: () => { tone({ f: 740, t: 0.1, type: 'sine', v: 0.3 }); tone({ f: 988, t: 0.14, type: 'sine', v: 0.3, delay: 0.09 }); },
  explode: () => { noise({ t: 0.6, v: 0.6, freq: 700 }); tone({ f: 120, t: 0.5, type: 'sawtooth', v: 0.35, slide: -80 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone({ f, t: 0.18, type: 'triangle', v: 0.32, delay: i * 0.09 })),
  unlock: () => [659, 880, 1175].forEach((f, i) => tone({ f, t: 0.16, type: 'sine', v: 0.3, delay: i * 0.08 }))
};

export function playSound(name) {
  try {
    const fn = SOUNDS[name];
    if (fn && enabled) fn();
  } catch (e) {}
}
