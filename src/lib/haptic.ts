// Short vibration, no sound. Safe to call anywhere: the browser may have no
// vibration motor, and that is not an error.

export function tap(ms: number | number[] = 18) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* no motor, or the browser blocks it */
  }
}
