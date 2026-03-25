/**
 * Subtle UI sounds for the client tour using Web Audio API.
 * No external dependencies — purely synthesized.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** Soft pop — used when advancing to next step */
export function playPop() {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(780, c.currentTime + 0.06);
    osc.frequency.exponentialRampToValueAtTime(600, c.currentTime + 0.12);

    gain.gain.setValueAtTime(0.15, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.18);

    osc.connect(gain).connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.18);
  } catch {
    // Silently fail if audio not available
  }
}

/** Softer reverse pop — used when going back */
export function playPopBack() {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(420, c.currentTime + 0.12);

    gain.gain.setValueAtTime(0.1, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);

    osc.connect(gain).connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.15);
  } catch {
    // Silently fail
  }
}

/** Gentle welcome chime — two-note arpeggio */
export function playWelcome() {
  try {
    const c = getCtx();

    const notes = [523.25, 659.25]; // C5, E5
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const start = c.currentTime + i * 0.12;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(gain).connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  } catch {
    // Silently fail
  }
}

/** Completion fanfare — ascending three-note chord */
export function playComplete() {
  try {
    const c = getCtx();

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const start = c.currentTime + i * 0.1;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.13, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);

      osc.connect(gain).connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  } catch {
    // Silently fail
  }
}
