// Lanternfall Tactics — tiny WebAudio synth: no audio files, all generated.
let ctx = null;
export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function beep(freq, dur = 0.12, type = 'sine', gain = 0.08, slide = 0) {
  if (!soundOn) return;
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  select: () => beep(660, 0.07, 'triangle', 0.05),
  move:   () => beep(330, 0.1, 'sine', 0.05, 120),
  hit:    () => beep(180, 0.16, 'square', 0.07, -90),
  crit:   () => { beep(880, 0.14, 'square', 0.07); setTimeout(() => beep(1320, 0.18, 'square', 0.06), 70); },
  miss:   () => beep(520, 0.14, 'sine', 0.05, -260),
  heal:   () => { beep(523, 0.14, 'sine', 0.06); setTimeout(() => beep(784, 0.2, 'sine', 0.06), 90); },
  skill:  () => beep(440, 0.2, 'triangle', 0.07, 440),
  event:  () => { beep(392, 0.18, 'triangle', 0.08); setTimeout(() => beep(587, 0.24, 'triangle', 0.08), 130); },
  win:    () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.08), i * 140)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, 0.34, 'sine', 0.08), i * 170)),
  coin:   () => beep(1568, 0.1, 'square', 0.045),
};
