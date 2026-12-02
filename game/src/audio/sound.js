// APEX RUSH — synthesized sound: engine hum tied to speed, countdown beeps,
// drift scrape and finish jingle. WebAudio only, no audio files, no network.
let ctx = null;
let engineOsc = null, engineGain = null;

export function initAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc.start();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* sound is optional */ }
}

export function engineSound(speed, racing) {
  if (!ctx || !engineOsc) return;
  const target = racing ? 0.03 + Math.abs(speed) / 2400 : 0;
  engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
  engineOsc.frequency.setTargetAtTime(60 + Math.abs(speed) * 2.2, ctx.currentTime, 0.1);
}

export function beep(freq, ms = 120) {
  if (!ctx) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + ms / 1000);
  } catch { /* ignore */ }
}

export function finishJingle() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 220), i * 160));
}
