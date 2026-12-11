'use client'

import type { CSSProperties } from 'react'
import { Toaster as Sonner, toast as sonnerToast, type ToasterProps } from 'sonner'

/**
 * Tones: `toast()` neutral, `toast.info`, `toast.success`, `toast.warning`, `toast.error` (the danger tone).
 * Also `toast.promise`, `toast.loading`, `toast.dismiss`.
 */
export const toast: typeof sonnerToast = Object.assign((...args: Parameters<typeof sonnerToast>) => sonnerToast(...args), sonnerToast, {
  // Errors stay long enough to read and act on; pass `duration` to change it.
  error: ((message, data) => sonnerToast.error(message, { duration: 10_000, ...data })) as typeof sonnerToast.error,
})

// Sonner reads these custom properties. Everything points at theme variables, so both themes work.
function tone(name: 'info' | 'success' | 'warning' | 'danger') {
  return {
    bg: `color-mix(in srgb, var(--t1-${name}) 12%, var(--t1-surface-2))`,
    border: `var(--t1-${name})`,
  }
}
const info = tone('info')
const success = tone('success')
const warning = tone('warning')
const danger = tone('danger')

const style = {
  '--normal-bg': 'var(--t1-surface-2)',
  '--normal-border': 'var(--t1-border-strong)',
  '--normal-text': 'var(--t1-fg-strong)',
  '--info-bg': info.bg,
  '--info-border': info.border,
  '--info-text': 'var(--t1-fg-strong)',
  '--success-bg': success.bg,
  '--success-border': success.border,
  '--success-text': 'var(--t1-fg-strong)',
  '--warning-bg': warning.bg,
  '--warning-border': warning.border,
  '--warning-text': 'var(--t1-fg-strong)',
  '--error-bg': danger.bg,
  '--error-border': danger.border,
  '--error-text': 'var(--t1-fg-strong)',
  '--border-radius': 'var(--t1-radius-control)',
  // Hover colours of the `closeButton` (sonner's own greys otherwise).
  '--gray2': 'var(--t1-surface-hover)',
  '--gray5': 'var(--t1-border-strong)',
  fontFamily: 'var(--t1-font-sans)',
} as CSSProperties

/**
 * Mount once near the app root. Themed through the --t1-* variables only. Sonner props pass through, e.g. `closeButton`
 * (always-visible dismiss), `position`, `offset` / `mobileOffset` (clear a floating launcher), `duration`.
 */
export function Toaster({ toastOptions, style: userStyle, ...props }: ToasterProps) {
  return (
    <Sonner
      richColors
      closeButton
      {...props}
      style={{ ...style, ...userStyle }}
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: 'shadow-overlay',
          info: '[&_[data-icon]]:text-tone-info',
          success: '[&_[data-icon]]:text-tone-success',
          warning: '[&_[data-icon]]:text-tone-warning',
          error: '[&_[data-icon]]:text-tone-danger',
          ...toastOptions?.classNames,
        },
      }}
    />
  )
}
