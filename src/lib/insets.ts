// Android 15+ runs the app edge-to-edge, so the web view sits under the
// status bar and the front camera. Measure the real insets once and expose
// them as CSS variables the layout can pad with.

import { useEffect } from 'react'

/** Typical Android status bar height, used only if the browser reports none. */
const FALLBACK_TOP = 24

export function useSafeAreaInsets() {
  useEffect(() => {
    const probe = document.createElement('div')
    probe.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'width:0',
      'height:0',
      'visibility:hidden',
      'pointer-events:none',
      'padding-top:env(safe-area-inset-top,0px)',
      'padding-bottom:env(safe-area-inset-bottom,0px)',
    ].join(';')
    document.body.append(probe)

    const apply = () => {
      const style = getComputedStyle(probe)
      let top = Number.parseFloat(style.paddingTop) || 0
      const bottom = Number.parseFloat(style.paddingBottom) || 0

      // A native shell with no reported inset would still overlap the camera.
      const native = Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())
      if (native && top < FALLBACK_TOP) top = FALLBACK_TOP

      document.documentElement.style.setProperty('--inset-top', `${top}px`)
      document.documentElement.style.setProperty('--inset-bottom', `${bottom}px`)
    }

    apply()
    window.addEventListener('resize', apply)
    window.addEventListener('orientationchange', apply)
    return () => {
      window.removeEventListener('resize', apply)
      window.removeEventListener('orientationchange', apply)
      probe.remove()
    }
  }, [])
}
