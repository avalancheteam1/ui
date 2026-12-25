/**
 * Callback ref for a dialog's body. While the on-screen keyboard is open it sets the visible area as custom properties on
 * the popup (its parent). iOS and Android shrink only the visual viewport, so `dvh` and `fixed` still reach under the keyboard.
 */
export function aboveKeyboard(body: HTMLElement | null) {
  const popup = body?.parentElement
  const vv = typeof window === 'undefined' ? null : window.visualViewport
  if (!popup || !vv) return
  const update = () => {
    const below = window.innerHeight - vv.offsetTop - vv.height
    // Less than 100px is a browser bar; a pinch zoom shrinks the visual viewport too.
    const open = Math.abs(vv.scale - 1) < 0.01 && window.innerHeight - vv.height > 100
    const values = { top: vv.offsetTop, height: vv.height, center: vv.offsetTop + vv.height / 2, bottom: Math.max(0, below) }
    for (const [name, px] of Object.entries(values)) {
      if (open) popup.style.setProperty(`--keyboard-${name}`, `${px}px`)
      else popup.style.removeProperty(`--keyboard-${name}`)
    }
  }
  update()
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  return () => {
    vv.removeEventListener('resize', update)
    vv.removeEventListener('scroll', update)
  }
}
