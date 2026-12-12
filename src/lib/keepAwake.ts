// Keep the phone screen on while a timer or a demo video is on screen.
// The timer and the video player can both ask at the same time, so we count
// the callers. The screen may sleep only when the last caller is gone.

import { KeepAwake } from '@capacitor-community/keep-awake'
import { Capacitor } from '@capacitor/core'

let users = 0
let webLock: { release: () => Promise<void> } | null = null
let watching = false

async function apply() {
  const on = users > 0

  if (Capacitor.isNativePlatform()) {
    try {
      if (on) await KeepAwake.keepAwake()
      else await KeepAwake.allowSleep()
    } catch {
      /* plugin not available */
    }
    return
  }

  const nav = navigator as Navigator & {
    wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> }
  }
  if (!nav.wakeLock) return
  try {
    if (on) {
      webLock = webLock ?? (await nav.wakeLock.request('screen'))
    } else {
      await webLock?.release()
      webLock = null
    }
  } catch {
    /* no wake lock on this browser */
  }
}

/** Call with true when a screen must stay on, and false when it closes. */
export function keepAwake(on: boolean) {
  users = Math.max(0, users + (on ? 1 : -1))

  // A browser drops the lock when the tab hides. Take it again on return.
  if (!watching && typeof document !== 'undefined') {
    watching = true
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && users > 0) void apply()
    })
  }

  void apply()
}
