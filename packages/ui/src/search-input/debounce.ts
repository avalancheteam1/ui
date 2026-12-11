import { useEffect, useRef } from 'react'

/**
 * Returns `run(fn, now?)`: calls `fn` after `delay` ms of quiet (at once when `now` or `delay <= 0`);
 * every call cancels the pending one.
 */
export function useDebounce(delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (fn: () => void, now = false) => {
    clearTimeout(timer.current)
    if (now || delay <= 0) fn()
    else timer.current = setTimeout(fn, delay)
  }
}
