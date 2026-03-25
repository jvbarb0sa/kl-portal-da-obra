let audio: HTMLAudioElement | null = null;

/**
 * Plays a subtle notification chime.
 * Respects user interaction requirement — silently fails if blocked.
 */
export function playNotificationSound() {
  try {
    if (!audio) {
      audio = new Audio('/sounds/notification.wav');
      audio.volume = 0.3;
    }
    audio.currentTime = 0;
    audio.play().catch(() => {
      // Browser blocked autoplay — ignore silently
    });
  } catch {
    // No audio support — ignore
  }
}
