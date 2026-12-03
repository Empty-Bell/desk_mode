// 효과음 · 진동 · 발음(TTS)

let ctx = null;
let settings = { sound: true, haptic: true, rate: 0.95 };
export const configureFx = (s) => { settings = { ...settings, ...s }; };

function audio() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.06) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const vibrate = (p) => { if (settings.haptic && navigator.vibrate) navigator.vibrate(p); };

export const fx = {
  good(combo = 0) {
    vibrate(12);
    if (!settings.sound) return;
    const base = 660 + Math.min(combo, 10) * 30;
    tone(base, 0, 0.09, 'triangle');
    tone(base * 1.5, 0.06, 0.12, 'triangle');
  },
  hard() {
    vibrate(20);
    if (settings.sound) tone(440, 0, 0.12, 'triangle', 0.05);
  },
  bad() {
    vibrate([25, 40, 25]);
    if (settings.sound) { tone(260, 0, 0.12, 'sawtooth', 0.03); tone(200, 0.1, 0.16, 'sawtooth', 0.03); }
  },
  levelUp() {
    vibrate([10, 30, 10, 30, 20]);
    if (!settings.sound) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.05));
  },
  tap() { vibrate(6); },
};

// ---------- TTS ----------
let voice = null;
export const hasTTS = () => 'speechSynthesis' in globalThis;

function pickVoice() {
  if (!hasTTS()) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === 'en-US' && /google/i.test(v.name))
    || vs.find((v) => v.lang === 'en-US')
    || vs.find((v) => v.lang && v.lang.startsWith('en')) || null;
}
if (hasTTS()) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function speak(text, slow = false) {
  if (!hasTTS() || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (voice) u.voice = voice;
  u.rate = slow ? 0.65 : settings.rate;
  speechSynthesis.speak(u);
}
