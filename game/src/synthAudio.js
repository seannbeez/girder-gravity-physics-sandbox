// synthAudio.js — procedural Web Audio: no audio files, no network.
// One job: every sound the game makes, synthesized, with a mute toggle.
function makeAudio() {
  return { ctx: null, muted: false, hum: null };
}
function audioCtx(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch (e) { audio.ctx = null; }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}
function audioTone(audio, freq, dur, type, gain) {
  if (audio.muted) return;
  const ctx = audioCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}
function audioNoise(audio, dur, gain) {
  if (audio.muted) return;
  const ctx = audioCtx(audio);
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buf;
  g.gain.value = gain || 0.2;
  src.connect(g); g.connect(ctx.destination);
  src.start();
}
const audio = makeAudio();
audio.tick = function () { audioTone(audio, 660, 0.05, 'square', 0.05); };
audio.clank = function () { audioTone(audio, 220, 0.12, 'square', 0.14); audioTone(audio, 110, 0.16, 'triangle', 0.12); };
audio.snap = function () { audioNoise(audio, 0.18, 0.25); audioTone(audio, 90, 0.2, 'sawtooth', 0.12); };
audio.creak = function () { audioTone(audio, 140, 0.3, 'sawtooth', 0.05); };
audio.chime = function () { audioTone(audio, 523, 0.25, 'sine', 0.12); setTimeout(() => audioTone(audio, 784, 0.35, 'sine', 0.12), 120); };
audio.rumble = function () { audioNoise(audio, 0.7, 0.2); audioTone(audio, 55, 0.7, 'sine', 0.16); };
audio.fail = function () { audioTone(audio, 196, 0.4, 'sawtooth', 0.12); setTimeout(() => audioTone(audio, 131, 0.6, 'sawtooth', 0.12), 180); };
audio.startHum = function () {
  if (audio.muted || audio.hum) return;
  const ctx = audioCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine'; osc.frequency.value = 55;
  g.gain.value = 0.02;
  osc.connect(g); g.connect(ctx.destination);
  osc.start();
  audio.hum = { osc: osc, gain: g };
};
audio.toggleMute = function () {
  audio.muted = !audio.muted;
  if (audio.hum) audio.hum.gain.gain.value = audio.muted ? 0 : 0.02;
  return audio.muted;
};
