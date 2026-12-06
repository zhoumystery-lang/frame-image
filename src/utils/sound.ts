// Subtle synthesized 35mm cinema sound effects using Web Audio API

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.06,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // ignore audio autoplay restrictions
  }
}

export function playShutterClick(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.045, 'triangle', 0.035, 0);
  playTone(280, 0.04, 'sine', 0.025, 0.025);
}

export function playHintSound(enabled: boolean) {
  if (!enabled) return;
  playTone(660, 0.14, 'sine', 0.045, 0);
  playTone(880, 0.18, 'sine', 0.035, 0.06);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(195, 0.14, 'triangle', 0.055, 0);
  playTone(155, 0.2, 'triangle', 0.05, 0.08);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.22, 'sine', 0.055, 0); // C5
  playTone(659.25, 0.24, 'sine', 0.055, 0.07); // E5
  playTone(783.99, 0.36, 'sine', 0.06, 0.14); // G5
}

export function playRevealSound(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.18, 'sine', 0.045, 0);
  playTone(329.63, 0.28, 'sine', 0.04, 0.1);
}
