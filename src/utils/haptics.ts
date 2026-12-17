/**
 * Haptic feedback utility using the Web Vibration API (`navigator.vibrate`).
 * Provides rhythmic celebratory tactile patterns on supported devices and gracefully
 * pairs with visual haptic ripple pulses across all browsers.
 */

export function isVibrationAvailable(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function triggerSuccessHaptic(enabled: boolean): boolean {
  if (!enabled) return false;
  if (isVibrationAvailable()) {
    try {
      // Celebratory double-tap rhythm: crisp beat, pause, warm flourish
      navigator.vibrate([45, 35, 90]);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function triggerGentleNudgeHaptic(enabled: boolean): boolean {
  if (!enabled) return false;
  if (isVibrationAvailable()) {
    try {
      navigator.vibrate([22]);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function triggerVictoryHaptic(enabled: boolean): boolean {
  if (!enabled) return false;
  if (isVibrationAvailable()) {
    try {
      navigator.vibrate([50, 40, 50, 40, 130]);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
