/**
 * Subtle native-style haptic vibration for touch devices (Android Chrome / supported browsers).
 * Gracefully no-ops on desktop and iOS Safari where navigator.vibrate is unavailable.
 */
function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore permission or unsupported browser errors
  }
}

export const Haptics = {
  /** Soft tactile tap when selecting a card or button */
  tap: () => vibrate(10),
  /** Crisp short pulse when flipping or dealing a card */
  flip: () => vibrate(14),
  /** Double pulse for successful stick or power trigger */
  success: () => vibrate([14, 28, 18]),
  /** Dramatic heartbeat pulse when calling CAMBIO */
  cambio: () => vibrate([24, 36, 40]),
  /** Short heavy buzz for penalty / invalid stick */
  error: () => vibrate([35, 30, 35]),
};
