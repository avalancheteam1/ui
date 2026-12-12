'use client'

import { useEffect, useRef, useState } from 'react'
import { useLabels, type LabelsOf } from './labels'

type TurnstileRenderOptions = {
  sitekey: string
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact' | 'flexible'
  appearance?: 'always' | 'execute' | 'interaction-only'
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: TurnstileRenderOptions) => string
      remove: (widgetId: string) => void
      reset: (widgetId?: string) => void
    }
  }
}

// `render=explicit`: we decide when a widget renders (via window.turnstile.render).
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
// Many blockers abort the request without firing a script `error` event, so also give up after a while.
const LOAD_TIMEOUT_MS = 12_000

let scriptPromise: Promise<void> | null = null
// Set after a failed attempt on a foreign script: its listeners are dead, so the next attempt appends its own.
let retryOwn = false

/** Adds Cloudflare's script once per page and resolves when `window.turnstile` exists. A failed load can be retried. */
function loadTurnstile(nonce?: string): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    let script: HTMLScriptElement | null = null
    let ours = false
    const fail = () => {
      clearTimeout(timer)
      scriptPromise = null
      // Drop a dead script so the retry appends a fresh one (a host-page script is left alone).
      if (ours) script?.remove()
      else retryOwn = true
      reject(new Error('Turnstile failed to load'))
    }
    const timer = setTimeout(() => (window.turnstile ? resolve() : fail()), LOAD_TIMEOUT_MS)
    script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`)
    if (!script || retryOwn) {
      ours = true
      script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      if (nonce) script.nonce = nonce
      document.head.append(script)
    }
    script.addEventListener('load', () => {
      clearTimeout(timer)
      if (window.turnstile) resolve()
      else fail()
    })
    script.addEventListener('error', () => {
      clearTimeout(timer)
      fail()
    })
  })
  return scriptPromise
}

export interface TurnstileProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'turnstile'>
  /** Your Cloudflare Turnstile site key. */
  siteKey: string
  /** Called with the token once the challenge is solved. Send it to your server for verification. */
  onVerify: (token: string) => void
  onExpire?: () => void
  /** Called when the challenge or the script fails to load. */
  onError?: () => void
  /** Default: the nearest `[data-theme]` ancestor (`light` / `dark`), else `dark`. `auto` follows the visitor's system setting. */
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact' | 'flexible'
  /**
   * Shown when the script cannot be loaded (ad or script blocker, network).
   * @deprecated Use `labels.loadError`.
   */
  loadErrorMessage?: string
  /** Change it (e.g. bump a counter) to throw the widget away and render a fresh one. Tokens are single-use, so do this after each submit. */
  resetKey?: string | number
  /** CSP nonce for Cloudflare's script tag (only used by the first widget that loads it). */
  nonce?: string
  className?: string
}

/** Cloudflare Turnstile captcha. Loads Cloudflare's script itself, no extra dependency. */
export function Turnstile({
  siteKey,
  onVerify,
  onExpire,
  onError,
  theme,
  size = 'normal',
  loadErrorMessage,
  labels: labelOverrides,
  resetKey,
  nonce,
  className,
}: TurnstileProps) {
  const l = useLabels('turnstile', labelOverrides, { loadError: loadErrorMessage })
  const container = useRef<HTMLDivElement>(null)
  const [loadError, setLoadError] = useState(false)
  // Latest callbacks, so inline handlers do not tear the widget down on every render.
  const handlers = useRef({ onVerify, onExpire, onError })
  useEffect(() => {
    handlers.current = { onVerify, onExpire, onError }
  })

  useEffect(() => {
    const el = container.current
    if (!el) return
    let cancelled = false
    let widgetId: string | null = null
    setLoadError(false)
    loadTurnstile(nonce).then(
      () => {
        if (cancelled || !window.turnstile) return
        widgetId = window.turnstile.render(el, {
          sitekey: siteKey,
          callback: (token) => handlers.current.onVerify(token),
          'expired-callback': () => handlers.current.onExpire?.(),
          'error-callback': () => handlers.current.onError?.(),
          theme: theme ?? (el.closest('[data-theme]')?.getAttribute('data-theme') === 'light' ? 'light' : 'dark'),
          size,
          appearance: 'always',
        })
      },
      () => {
        if (cancelled) return
        setLoadError(true)
        handlers.current.onError?.()
      },
    )
    return () => {
      cancelled = true
      if (widgetId) {
        try {
          window.turnstile?.remove(widgetId)
        } catch {
          /* widget already gone */
        }
      }
    }
    // nonce only matters for the first load; a changed nonce must not re-render the widget.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey, theme, size, resetKey])

  return (
    <div className={className}>
      <div ref={container} />
      {loadError && (
        <p role="alert" className="mt-2 text-center text-xs text-tone-danger">
          {l.loadError}
        </p>
      )}
    </div>
  )
}
