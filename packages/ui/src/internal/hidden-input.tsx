'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Submits a custom control's value with the surrounding <form>: one hidden input per value. */
export function HiddenInput({ name, value, disabled }: { name?: string; value: string | readonly string[] | null | undefined; disabled?: boolean }): ReactNode {
  const ref = useRef<HTMLInputElement>(null)
  const values = value == null ? [] : typeof value === 'string' ? [value] : value
  const key = JSON.stringify(values)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    ref.current?.dispatchEvent(new Event('input', { bubbles: true }))
  }, [key])
  if (!name) return null
  // An empty list renders one disabled input (not submitted) so the `input` event above still has a target.
  if (!values.length) return <input ref={ref} type="hidden" name={name} value="" disabled />
  return values.map((v, i) => <input key={i} ref={i === 0 ? ref : undefined} type="hidden" name={name} value={v} disabled={disabled} />)
}
