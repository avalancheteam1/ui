/**
 * Demo-app inspector: while on, hovering (or focusing) an element outlines the innermost
 * @avalancheteam1/ui component that rendered it and shows its name.
 *
 * Components are found by walking React's fiber tree from the DOM node and matching each
 * fiber's component against the library's exports. Fibers are React internals: fine for a
 * docs tool, never do this in the library. Loaded on demand, so the eager glob of every
 * entry stays out of the main chunk.
 */
import { useEffect, useState, type RefObject } from 'react'

// ponytail: eager glob of every entry, the inspector chunk is only loaded on the apps page.
const modules = import.meta.glob<Record<string, unknown>>('../../../packages/ui/src/*.tsx', { eager: true })

const names = new Map<unknown, { name: string; slug: string }>()
for (const [file, mod] of Object.entries(modules)) {
  const slug = file.replace(/^.*\/|\.tsx$/g, '')
  for (const [name, value] of Object.entries(mod)) {
    // Components are PascalCase functions, or memo / forwardRef objects.
    if (/^[A-Z]/.test(name) && (typeof value === 'function' || (typeof value === 'object' && value !== null))) {
      if (!names.has(value)) names.set(value, { name, slug })
    }
  }
}

type Fiber = { elementType: unknown; return: Fiber | null }

function componentOf(el: Element) {
  const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'))
  let fiber = key ? ((el as unknown as Record<string, Fiber>)[key] ?? null) : null
  for (; fiber; fiber = fiber.return) {
    const hit = names.get(fiber.elementType)
    if (hit) return hit
  }
  return null
}

type Target = { name: string; slug: string; rect: DOMRect }

/** Outline + name label of the hovered component inside `frame` (or in a portal it opened). */
export default function Inspector({ frame }: { frame: RefObject<HTMLElement | null> }) {
  const [target, setTarget] = useState<Target | null>(null)

  useEffect(() => {
    const shell = document.getElementById('root')
    const inspect = (event: Event) => {
      const el = event.target
      // Only the demo frame and portals (dialogs, menus, toasts) outside the docs shell.
      if (!(el instanceof Element) || !(frame.current?.contains(el) || !shell?.contains(el))) return setTarget(null)
      const hit = componentOf(el)
      if (!hit) return setTarget(null)
      // The outline wraps the outermost DOM node of that component: walk up while the parent belongs to it.
      let node = el
      while (node.parentElement && componentOf(node.parentElement)?.name === hit.name) node = node.parentElement
      setTarget({ ...hit, rect: node.getBoundingClientRect() })
    }
    const clear = () => setTarget(null)
    document.addEventListener('pointerover', inspect)
    document.addEventListener('focusin', inspect)
    window.addEventListener('scroll', clear, true)
    return () => {
      document.removeEventListener('pointerover', inspect)
      document.removeEventListener('focusin', inspect)
      window.removeEventListener('scroll', clear, true)
    }
  }, [frame])

  if (!target) return null
  const { rect } = target
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-(--t1-z-overlay) rounded-chip outline-2 outline-offset-2 outline-accent"
      style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
    >
      <span
        translate="no"
        className="absolute bottom-full start-0 mb-1 rounded-chip bg-accent px-1.5 py-0.5 font-mono text-xs whitespace-nowrap text-accent-fg"
      >
        {target.name}
      </span>
    </div>
  )
}
