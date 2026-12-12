'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Input, type InputProps } from './input'
import { useLabels, type LabelsOf } from './labels'

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'labels'> {
  labels?: LabelsOf<'passwordInput'>
}

/** Input with a show/hide toggle. `autoComplete` defaults to `current-password`; pass `new-password` for sign-up. Paste is never blocked. */
export function PasswordInput({ disabled, labels: labelOverrides, ...props }: PasswordInputProps) {
  const labels = useLabels('passwordInput', labelOverrides)
  const [shown, setShown] = useState(false)
  return (
    <Input
      autoComplete="current-password"
      spellCheck={false}
      autoCapitalize="none"
      {...props}
      disabled={disabled}
      type={shown ? 'text' : 'password'}
      trailing={
        // Constant name plus aria-pressed: the state is announced once ("Show password, pressed").
        <button
          type="button"
          aria-pressed={shown}
          aria-label={labels.show}
          disabled={disabled}
          onClick={() => setShown((s) => !s)}
          className="-me-3 inline-flex h-control-sm w-10 cursor-pointer items-center justify-center rounded-control hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
        >
          {shown ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      }
    />
  )
}
