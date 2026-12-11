import { useState } from 'react'

/** Controlled when `value !== undefined` (`null` is a valid controlled value). The setter always calls `onChange`. */
export function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): readonly [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const set = (next: T) => {
    if (!controlled) setInner(next)
    onChange?.(next)
  }
  return [controlled ? value : inner, set] as const
}
