// audio.js — tiny WebAudio chimes, created on first user gesture. No files.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function sfx(name) {
  if (!ensureAudio()) return;
  if (name === 'pickup') { tone(880, 0, 0.18); tone(1318, 0.09, 0.24); }
  else if (name === 'unlock') { tone(392, 0, 0.16, 'triangle', 0.16); tone(587, 0.1, 0.2, 'triangle', 0.16); tone(880, 0.2, 0.34, 'triangle', 0.16); }
  else if (name === 'key') tone(1568, 0, 0.09, 'square', 0.045);
  else if (name === 'wrong') { tone(196, 0, 0.22, 'sawtooth', 0.06); tone(165, 0.12, 0.26, 'sawtooth', 0.06); }
  else if (name === 'dial') { tone(659, 0, 0.12, 'triangle', 0.12); tone(659, 0.13, 0.12, 'triangle', 0.12); }
  else if (name === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.15));
  else tone(740, 0, 0.1);
}
