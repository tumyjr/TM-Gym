// Locks the page behind an open sheet, so a scroll inside the sheet does not
// drag the page under it. A counter keeps stacked sheets correct.

let locks = 0
let saved: { overflow: string; touchAction: string } | null = null

export function lockScroll() {
  locks += 1
  if (locks > 1) return
  const body = document.body
  saved = { overflow: body.style.overflow, touchAction: body.style.touchAction }
  body.style.overflow = 'hidden'
  body.style.touchAction = 'none'
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks > 0 || !saved) return
  document.body.style.overflow = saved.overflow
  document.body.style.touchAction = saved.touchAction
  saved = null
}
