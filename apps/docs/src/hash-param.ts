import { useSyncExternalStore } from 'react'

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

/** URL for the current hash route with `name` set to `value` (removed when null). */
function hashWith(name: string, value: string | null) {
  const [path = '', query] = window.location.hash.split('?')
  const params = new URLSearchParams(query)
  if (value === null) params.delete(name)
  else params.set(name, value)
  const q = params.toString()
  return q ? `${path}?${q}` : path || '#'
}

/**
 * One query param of the hash route (`#/apps/x?person=7`), so a detail view has a real URL:
 * links to it open in a new tab (Cmd/Ctrl-click, middle-click) and Back closes it.
 * Returns `[value, href(value), set(value)]`.
 */
export function useHashParam(name: string) {
  const value = useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.hash.split('?')[1]).get(name))
  const href = (v: string | null) => hashWith(name, v)
  const set = (v: string | null) => {
    window.location.hash = hashWith(name, v)
  }
  return [value, href, set] as const
}
