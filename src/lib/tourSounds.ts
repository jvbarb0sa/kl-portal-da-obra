/**
 * Subtle UI sound for the client tour using Web Audio API.
 * Single consistent chime - clean and institutional.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** Single soft two-note chime - used for all tour interactions */
function playChime() {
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
    // Silently fail if audio not available
  }
}

export const playPop = playChime;
export const playPopBack = playChime;
export const playWelcome = playChime;
export const playComplete = playChime;
