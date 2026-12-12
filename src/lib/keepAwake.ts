// Keep the phone screen on while a timer or a demo video is on screen.
// Android uses the Capacitor plugin. A browser falls back to the Wake Lock API.

import { KeepAwake } from '@capacitor-community/keep-awake'
import { Capacitor } from '@capacitor/core'

let webLock: { release: () => Promise<void> } | null = null

export async function keepAwake(on: boolean) {
  if (Capacitor.isNativePlatform()) {
    try {
      if (on) await KeepAwake.keepAwake()
      else await KeepAwake.allowSleep()
    } catch {
      /* plugin not available */
    }
    return
  }

  const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }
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
