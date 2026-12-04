// FARLIGHT — sound, synthesized with WebAudio and nothing else: no audio
// files, no network. Starts only after the player first interacts.

export function createAudio() {
  return { ctx: null, enabled: true };
}

function ensure(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type, gain, slideTo) {
  if (!audio.enabled) return;
  const ctx = ensure(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playScan(audio) {
  tone(audio, 520, 0.5, 'sine', 0.06, 1040);
}

export function playDiscovery(audio) {
  tone(audio, 660, 0.16, 'triangle', 0.09);
  setTimeout(() => tone(audio, 880, 0.22, 'triangle', 0.09), 110);
  setTimeout(() => tone(audio, 1320, 0.3, 'sine', 0.07), 240);
}

export function playCollect(audio) {
  tone(audio, 740, 0.12, 'square', 0.04, 990);
}

export function playWarning(audio) {
  tone(audio, 220, 0.3, 'sawtooth', 0.05, 160);
}

export function playThrust(audio) {
  tone(audio, 90, 0.18, 'sawtooth', 0.025, 70);
}
