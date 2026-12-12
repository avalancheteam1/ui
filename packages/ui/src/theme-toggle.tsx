'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { IconButton } from './icon-button'
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from './menu'
import { SegmentedControl } from './segmented-control'
import { useLabels } from './labels'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

const DEFAULT_KEY = 't1-theme'
const CHANGE_EVENT = 't1-theme-change'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readPreference(storageKey: string): ThemePreference {
  try {
    const v = localStorage.getItem(storageKey)
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system'
  } catch {
    return 'system'
  }
}

const systemTheme = (): ResolvedTheme => (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light')

/** Same logic as useTheme, as a string for an inline <head> script, so the right theme paints before React loads. */
export function themeScript(storageKey = DEFAULT_KEY) {
  // Escape '<' so a key can never close the <script> element.
  const key = JSON.stringify(storageKey).replace(/</g, '\\u003c')
  return `(function(){try{var p=localStorage.getItem(${key});var d=p==='dark'||p==='light'?p:window.matchMedia('${DARK_QUERY}').matches?'dark':'light';document.documentElement.dataset.theme=d}catch(e){}})()`
}

/**
 * Put in <head> (Next.js: in the root layout) to avoid a flash of the wrong theme.
 * Pass your CSP `nonce` if you use one. Add `suppressHydrationWarning` to <html>.
 */
export function ThemeScript({ storageKey = DEFAULT_KEY, nonce }: { storageKey?: string; nonce?: string }) {
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript(storageKey) }} />
}

/**
 * Light, dark or follow the OS. The choice is stored in localStorage and applied as
 * `data-theme` on <html>; with `system` it follows OS changes live. Every hook instance
 * (and other tabs) stays in sync.
 */
export function useTheme(storageKey = DEFAULT_KEY) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(DARK_QUERY)
      const onStorage = (e: StorageEvent) => e.key === storageKey && onChange()
      window.addEventListener('storage', onStorage)
      window.addEventListener(CHANGE_EVENT, onChange)
      media.addEventListener('change', onChange)
      return () => {
        window.removeEventListener('storage', onStorage)
        window.removeEventListener(CHANGE_EVENT, onChange)
        media.removeEventListener('change', onChange)
      }
    },
    [storageKey],
  )
  // Server and first client render agree on 'system'/'dark'; the real values follow right after hydration.
  const preference = useSyncExternalStore(subscribe, () => readPreference(storageKey), () => 'system' as const)
  const resolved = useSyncExternalStore<ResolvedTheme>(
    subscribe,
    () => (preference === 'system' ? systemTheme() : preference),
    () => 'dark',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = resolved
  }, [resolved])

  const setPreference = useCallback(
    (next: ThemePreference) => {
      try {
        localStorage.setItem(storageKey, next)
      } catch {
        // Storage blocked (private mode): the choice still applies until reload.
      }
      document.documentElement.dataset.theme = next === 'system' ? systemTheme() : next
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [storageKey],
  )

  return { preference, resolved, setPreference }
}

export interface ThemeToggleLabels {
  /** Accessible name of the trigger / group. */
  theme: string
  /** Accessible name of the `switch` variant (a pressed button while dark is on). */
  darkMode: string
  light: string
  dark: string
  system: string
}


export interface ThemeToggleProps {
  /**
   * `switch` (default): one click flips light and dark; with no stored choice it starts from the OS setting.
   * `menu`: an icon button that opens Light / Dark / System. `segmented`: the three options side by side.
   */
  variant?: 'switch' | 'menu' | 'segmented'
  /** localStorage key, shared with ThemeScript and useTheme. */
  storageKey?: string
  labels?: Partial<ThemeToggleLabels>
  className?: string
}

const icons = { light: Sun, dark: Moon, system: Monitor }
const order: ThemePreference[] = ['light', 'dark', 'system']

/** Switches between light, dark and the OS setting (see useTheme). */
export function ThemeToggle({ variant = 'switch', storageKey, labels, className }: ThemeToggleProps) {
  const { preference, resolved, setPreference } = useTheme(storageKey)
  const t = useLabels('themeToggle', labels)

  if (variant === 'segmented') {
    return (
      <SegmentedControl
        aria-label={t.theme}
        size="sm"
        className={className}
        value={preference}
        onValueChange={(v) => setPreference(v as ThemePreference)}
        options={order.map((value) => {
          const Icon = icons[value]
          return { value, icon: <Icon aria-hidden="true" className="size-4" />, 'aria-label': t[value] }
        })}
      />
    )
  }

  // The trigger shows what is on screen; the menu shows the stored choice.
  const Current = icons[resolved]
  if (variant === 'switch') {
    return (
      <IconButton
        variant="ghost"
        size="sm"
        aria-label={t.darkMode}
        aria-pressed={resolved === 'dark'}
        className={className}
        onClick={() => setPreference(resolved === 'dark' ? 'light' : 'dark')}
      >
        <Current aria-hidden="true" className="size-4" />
      </IconButton>
    )
  }
  return (
    <Menu>
      <MenuTrigger render={<IconButton variant="ghost" size="sm" aria-label={t.theme} className={className} />}>
        <Current aria-hidden="true" className="size-4" />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuRadioGroup value={preference} onValueChange={(v) => setPreference(v as ThemePreference)}>
          {order.map((value) => {
            const Icon = icons[value]
            return (
              <MenuRadioItem key={value} value={value}>
                <Icon aria-hidden="true" className="size-4" />
                {t[value]}
              </MenuRadioItem>
            )
          })}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}
