'use client'

import { MailCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Field } from './field'
import { Form, FormSubmit } from './form'
import { Input } from './input'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface NewsletterSignupProps {
  /** Called with the trimmed address. While the promise is pending the button shows loading; a rejection shows its message. */
  onSubscribe: (email: string) => void | Promise<unknown>
  /** Success text asks the user to confirm by email (`labels.confirm`) instead of `labels.success`. */
  doubleOptIn?: boolean
  disabled?: boolean
  /** Visually hides the field label (kept for screen readers). */
  hideLabel?: boolean
  /** Rendered between the field and the button, e.g. a Turnstile captcha. */
  children?: ReactNode
  labels?: LabelsOf<'newsletterSignup'>
  className?: string
}

/** Email signup: validates the address, shows pending and error states, then a success message that takes focus. */
export function NewsletterSignup({ onSubscribe, doubleOptIn = false, disabled, hideLabel, children, labels, className }: NewsletterSignupProps) {
  const l = useLabels('newsletterSignup', labels)
  const errorId = useId()
  const input = useRef<HTMLInputElement>(null)
  const status = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (done) status.current?.focus()
  }, [done])

  if (done) {
    return (
      <div
        ref={status}
        role="status"
        tabIndex={-1}
        className={cn('flex items-start gap-3 rounded-card border border-border bg-surface p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus', className)}
      >
        <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-tone-success" />
        <p className="text-sm text-fg">{doubleOptIn ? l.confirm : l.success}</p>
      </div>
    )
  }

  return (
    <Form
      className={cn('@container', className)}
      onInput={() => setError(null)}
      onSubmit={async (values) => {
        const email = String(values.email ?? '').trim()
        if (!email || !input.current?.checkValidity()) {
          setError(l.invalid)
          input.current?.focus()
          return
        }
        try {
          await onSubscribe(email)
          setDone(true)
        } catch (e) {
          setError(e instanceof Error && e.message ? e.message : l.error)
        }
      }}
    >
      <div className="flex flex-col gap-3 @md:flex-row @md:items-end">
        <Field label={l.email} hideLabel={hideLabel} disabled={disabled} className="min-w-0 flex-1">
          <Input ref={input} type="email" name="email" required invalid={!!error} aria-describedby={error ? errorId : undefined} />
        </Field>
        {children}
        <FormSubmit disabled={disabled}>{l.subscribe}</FormSubmit>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-tone-danger">
          {error}
        </p>
      )}
    </Form>
  )
}
