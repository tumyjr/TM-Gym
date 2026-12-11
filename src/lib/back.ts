// Android back button, handled inside the app instead of closing it.
// Handlers sit on a stack: the newest one gets the press first. If nobody
// wants it, the app closes like a normal Android app.

import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect, useRef } from 'react'

type Handler = () => boolean

const stack: Handler[] = []

/** Return true when the press is used, false to let an older handler try. */
export function useBackHandler(handler: Handler) {
  const latest = useRef(handler)
  latest.current = handler

  useEffect(() => {
    const wrapped: Handler = () => latest.current()
    stack.push(wrapped)
    return () => {
      const i = stack.lastIndexOf(wrapped)
      if (i >= 0) stack.splice(i, 1)
    }
  }, [])
}

/** Call once at startup. Does nothing in a browser. */
export function initBackButton() {
  if (!Capacitor.isNativePlatform()) return
  void CapacitorApp.addListener('backButton', () => {
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i]()) return
    }
    void CapacitorApp.exitApp()
  })
}
