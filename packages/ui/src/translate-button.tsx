'use client'

import { Languages, LoaderCircle, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { Button, type ButtonProps } from './button'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { Menu, MenuContent, MenuGroup, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger } from './menu'
import { cn } from './utils'

/** A translator for one language pair. The browser's `Translator` instance has this shape. */
export interface PageTranslator {
  translate(text: string): Promise<string>
  destroy?(): void
}

/** Creates a translator for a language pair (BCP 47 codes). The browser's `Translator.create` has this shape. */
export type CreateTranslator = (languages: { sourceLanguage: string; targetLanguage: string }) => Promise<PageTranslator>

export type PageTranslationStatus = 'idle' | 'translating' | 'translated' | 'error'

export interface PageTranslationOptions {
  /** Target language (BCP 47), or `null` for the original text. */
  language: string | null
  /** Language the page is written in. Default: `<html lang>`, else `en`. */
  sourceLanguage?: string
  /** Element to translate. Default: `document.body`. */
  root?: RefObject<HTMLElement | null>
  /** Replaces the browser's Translator API, for example with a call to your own server. */
  createTranslator?: CreateTranslator
  /** Receives the reason when a translation fails (unsupported language pair, model download failed, ...). */
  onError?: (error: unknown) => void
}

const DEFAULT_LANGUAGES = ['de', 'fr', 'es', 'it', 'pt', 'tr', 'ar', 'hi', 'ja', 'ko', 'zh']
// ponytail: <option> and attributes (placeholder, title, aria-label) stay untranslated; add them when a page needs it.
const SKIP = 'script,style,noscript,svg,textarea,option,[translate="no"],.notranslate,[contenteditable],font[data-t1-translated]'

const browserTranslator = () => (globalThis as { Translator?: { create: CreateTranslator } }).Translator

/** The default `createTranslator`: the browser's `Translator.create`. Rejects with a NotSupportedError where the API is missing. */
export const createBrowserTranslator: CreateTranslator = async (languages) => {
  const api = browserTranslator()
  if (!api) throw new DOMException('', 'NotSupportedError')
  return api.create(languages)
}
const noopSubscribe = () => () => {}

function textNodes(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (node.nodeValue?.trim() && !node.parentElement?.closest(SKIP)) nodes.push(node)
  }
  return nodes
}

/**
 * Translates the text of `root` in place, the way a browser's page translation does: each text node is replaced
 * by `<font><font>translation</font></font>`, and content added later is translated as it appears.
 * `language: null` (or unmount) puts the original text nodes back.
 */
export function usePageTranslation({ language, sourceLanguage, root, createTranslator, onError }: PageTranslationOptions) {
  const hasBrowserApi = useSyncExternalStore(noopSubscribe, () => !!browserTranslator(), () => false)
  const [result, setResult] = useState<{ language: string; status: 'translated' | 'error'; error?: unknown } | null>(null)
  const latest = useRef({ createTranslator, onError })
  useEffect(() => {
    latest.current = { createTranslator, onError }
  })

  useEffect(() => {
    if (!language) return
    const el = root?.current ?? document.body
    const originalLang = el.getAttribute('lang')
    const fonts = new Map<HTMLElement, Text>()
    const cache = new Map<string, string>()
    let translator: PageTranslator | undefined
    let stopped = false
    let running = false
    let again = false
    let langSet = false
    let timer: ReturnType<typeof setTimeout> | undefined

    // One pass over the current text nodes. Translations run one after another: the browser queues them anyway.
    const pass = async () => {
      const counts: { done: number; failed: number; error?: unknown } = { done: 0, failed: 0 }
      if (!translator) return counts
      if (running) {
        again = true
        return counts
      }
      running = true
      do {
        again = false
        for (const font of fonts.keys()) if (!font.isConnected) fonts.delete(font)
        for (const node of textNodes(el)) {
          const original = node.nodeValue ?? ''
          const text = original.trim()
          let translated = cache.get(text)
          if (translated === undefined) {
            try {
              translated = /\p{L}/u.test(text) ? await translator.translate(text) : text
              cache.set(text, translated)
            } catch (error) {
              // One text that cannot be translated (too long, for example) must not stop the rest.
              counts.failed++
              counts.error ??= error
              continue
            }
          }
          if (stopped) break
          if (!node.isConnected || node.nodeValue !== original) continue
          const outer = document.createElement('font')
          const inner = document.createElement('font')
          outer.dataset.t1Translated = ''
          inner.textContent = original.replace(text, () => translated)
          outer.append(inner)
          node.replaceWith(outer)
          fonts.set(outer, node)
          counts.done++
        }
      } while (again && !stopped)
      running = false
      return counts
    }

    const observer = new MutationObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => void pass(), 100)
    })

    Promise.resolve()
      .then(() =>
        (latest.current.createTranslator ?? createBrowserTranslator)({
          sourceLanguage: sourceLanguage ?? (document.documentElement.lang || 'en'),
          targetLanguage: language,
        }),
      )
      .then(async (created) => {
        if (stopped) return created.destroy?.()
        translator = created
        observer.observe(el, { childList: true, subtree: true, characterData: true })
        const { done, failed, error } = await pass()
        if (stopped) return
        if (!done && failed) throw error
        el.setAttribute('lang', language)
        langSet = true
        setResult({ language, status: 'translated' })
      })
      .catch((error: unknown) => {
        if (stopped) return
        observer.disconnect()
        latest.current.onError?.(error)
        setResult({ language, status: 'error', error })
      })

    return () => {
      stopped = true
      observer.disconnect()
      clearTimeout(timer)
      for (const [font, node] of fonts) if (font.isConnected) font.replaceWith(node)
      if (langSet) {
        if (originalLang === null) el.removeAttribute('lang')
        else el.setAttribute('lang', originalLang)
      }
      translator?.destroy?.()
      setResult(null)
    }
  }, [language, sourceLanguage, root])

  const status: PageTranslationStatus = !language ? 'idle' : result?.language === language ? result.status : 'translating'
  return { status, error: status === 'error' ? result?.error : undefined, supported: hasBrowserApi || !!createTranslator }
}

/** The language's own name ("Deutsch", "Français"), which is what a language picker shows. */
function languageName(code: string) {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code)
    return name ? name.charAt(0).toLocaleUpperCase(code) + name.slice(1) : code
  } catch {
    return code
  }
}

export interface TranslateButtonProps
  extends Omit<ButtonProps, 'value' | 'defaultValue' | 'children' | 'loading' | 'onError'>,
    Omit<PageTranslationOptions, 'language'> {
  /** Languages to offer, as BCP 47 codes. Shown under their own name. */
  languages?: string[]
  /** Target language, or `null` for the original text (controlled). */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (language: string | null) => void
  labels?: LabelsOf<'translateButton'>
}

/** Translates the page (or one element) with the browser's built-in Translator API. */
export function TranslateButton({
  languages = DEFAULT_LANGUAGES,
  value,
  defaultValue = null,
  onValueChange,
  sourceLanguage,
  root,
  createTranslator,
  onError,
  labels,
  variant = 'secondary',
  ...props
}: TranslateButtonProps) {
  const t = useLabels('translateButton', labels)
  const [language, setLanguage] = useControlled(value, defaultValue, onValueChange)
  const { status, error, supported } = usePageTranslation({ language, sourceLanguage, root, createTranslator, onError })
  const busy = status === 'translating'
  const failed = status === 'error'
  const Icon = busy ? LoaderCircle : failed ? TriangleAlert : Languages
  const name = language ? languageName(language) : ''
  const message = busy ? t.translating : status === 'translated' ? t.translated(name) : ''
  // The browser's own words, for whoever has to find out why: shown as they are, never translated.
  // Read by shape, not `instanceof`: a DOMException from another realm (an iframe) is not this realm's Error.
  const { name: errorName, message: errorText } = (typeof error === 'object' && error ? error : {}) as { name?: unknown; message?: unknown }
  const reason = [errorName, errorText].filter((part) => typeof part === 'string' && part).join(': ')
  const errorMessage = !failed ? '' : errorName === 'NotSupportedError' ? t.unavailable(name) : t.error

  return (
    <>
      <Menu>
        <MenuTrigger render={<Button variant={variant} aria-busy={busy || undefined} {...props} />}>
          <Icon aria-hidden="true" className={cn('size-4', busy && 'animate-spin motion-reduce:animate-none', failed && 'text-tone-danger')} />
          <span>{t.translate}</span>
          {failed ? (
            <span key="failed" className="font-normal text-tone-danger">
              {t.failed}
            </span>
          ) : (
            language && (
              <span key={language} translate="no" lang={language} className="font-normal opacity-80">
                {name}
              </span>
            )
          )}
        </MenuTrigger>
        <MenuContent align="end">
          {!supported && (
            <MenuGroup>
              <MenuLabel className="max-w-64">{t.unsupported}</MenuLabel>
            </MenuGroup>
          )}
          {failed && (
            <MenuGroup>
              <MenuLabel className="max-w-64 text-tone-danger">
                <span>{errorMessage}</span>
                {reason && (
                  <span translate="no" dir="ltr" className="mt-1 block font-mono font-normal break-words text-fg-muted">
                    {reason}
                  </span>
                )}
              </MenuLabel>
            </MenuGroup>
          )}
          <MenuRadioGroup value={language ?? ''} onValueChange={(next: string) => setLanguage(next || null)}>
            <MenuRadioItem value="" closeOnClick>
              {t.original}
            </MenuRadioItem>
            {languages.map((code) => (
              <MenuRadioItem key={code} value={code} disabled={!supported} closeOnClick translate="no" lang={code}>
                {languageName(code)}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <span role="status" className="sr-only">
        <span key={message}>{message}</span>
      </span>
      {/* Announced here; shown on the trigger and at the top of the menu, so an error never moves the layout around the button. */}
      <span role="alert" className="sr-only">
        <span key={errorMessage}>{errorMessage}</span>
      </span>
    </>
  )
}
