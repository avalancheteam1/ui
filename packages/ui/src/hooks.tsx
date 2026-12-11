'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

/** A new Set with `value` removed when present, added otherwise. The input is never mutated. */
export function toggleIn<T>(set: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(set)
  if (!next.delete(value)) next.add(value)
  return next
}

/** `value`, but only after it stopped changing for `delayMs`. Use for search boxes that fire requests. */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(id)
  }, [value, delayMs])
  return debounced
}

/** Whether a CSS media query matches. `false` on the server and during hydration, then live. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', notify)
      return () => mql.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export type CopyStatus = 'idle' | 'copied' | 'failed'

/** Copy text with `navigator.clipboard`. `status` returns to `'idle'` after `resetMs` (default 2000). */
export function useCopy({ resetMs = 2000 }: { resetMs?: number } = {}) {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      let ok = true
      try {
        // Undefined in insecure contexts: the TypeError lands in the failure state.
        await navigator.clipboard.writeText(text)
      } catch {
        ok = false
      }
      setStatus(ok ? 'copied' : 'failed')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setStatus('idle'), resetMs)
      return ok
    },
    [resetMs],
  )
  return { copy, status }
}

/**
 * Asks the browser to confirm leaving or reloading the page while `dirty`. Browsers show their own
 * text, `message` is only the legacy returnValue. Closing a Dialog is covered by Dialog's `dirty` prop.
 */
export function useDiscardGuard(dirty: boolean, message = 'You have unsaved changes.') {
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = message
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty, message])
}

/** A set of selected ids (table rows, cards) with toggle, select-all and clear. */
export function useSelection<T extends string>(initial: Iterable<T> = []) {
  const [selected, setSelected] = useState<ReadonlySet<T>>(() => new Set(initial))
  const isSelected = useCallback((id: T) => selected.has(id), [selected])
  const toggle = useCallback((id: T) => setSelected((s) => toggleIn(s, id)), [])
  const set = useCallback((ids: Iterable<T>) => setSelected(new Set(ids)), [])
  const clear = useCallback(() => setSelected(new Set()), [])
  /** Selects all `ids`, or clears them when they are all selected already. */
  const toggleAll = useCallback((ids: readonly T[]) => {
    setSelected((s) => {
      const next = new Set(s)
      if (ids.every((id) => s.has(id))) for (const id of ids) next.delete(id)
      else for (const id of ids) next.add(id)
      return next
    })
  }, [])
  return { selected, isSelected, toggle, set, clear, toggleAll }
}
