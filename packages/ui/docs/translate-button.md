# TranslateButton

`import { TranslateButton, usePageTranslation, createBrowserTranslator } from '@avalancheteam1/ui/translate-button'`

A button with a language menu that translates the page (or one element) in place with the browser's built-in [Translator API](https://developer.chrome.com/docs/ai/translator-api). The translation runs on the device; no text leaves the browser. "Show original" puts the original text back.

It changes the page the same way the browser's own "Translate this page" does: every text node is replaced by `<font><font>translation</font></font>`, and content that appears later (a dialog, a new row) is translated as it appears. That makes it a quick way to check that your UI survives page translation: see the "Browser translation" section of DESIGN.md.

- **Browser support**: Chrome 138+ and Edge 148+ on desktop, Chrome 161+ on Android. Firefox, Safari and Brave do not have the API. There the menu explains this and the languages are disabled, unless you pass `createTranslator`.
- **Errors** (a language pair the browser cannot translate, a failed model download) are announced and shown on the button ("Failed" with a warning icon) and at the top of the menu, together with the browser's own reason. Nothing is added next to the button, so the layout around it does not move.
- **First use** of a language pair downloads a language model, so the first translation can take a while. The button shows a spinner and announces "Translating…".
- **Not translated**: anything inside `translate="no"`, `.notranslate`, `contenteditable`, `<textarea>`, `<svg>` and `<option>`, and attributes such as `placeholder` or `aria-label`.
- While translated, `lang` on the root is set to the target language so screen readers pronounce it correctly.
- The languages are shown under their own name ("Deutsch", "Français"), from `Intl.DisplayNames`.

| Prop | Type | Notes |
| --- | --- | --- |
| `languages` | `string[]` | BCP 47 codes to offer. Default: de, fr, es, it, pt, tr, ar, hi, ja, ko, zh |
| `value` | `string \| null` | Target language, `null` for the original (controlled) |
| `defaultValue` | `string \| null` | Default `null` |
| `onValueChange` | `(language: string \| null) => void` | |
| `sourceLanguage` | `string` | Language the page is written in. Default: `<html lang>`, else `en` |
| `root` | `RefObject<HTMLElement \| null>` | Element to translate. Default: `document.body` |
| `createTranslator` | `({ sourceLanguage, targetLanguage }) => Promise<{ translate(text): Promise<string>; destroy?(): void }>` | Replaces the browser API, for example with a call to your own server. Makes the button work in every browser |
| `onError` | `(error: unknown) => void` | The reason a translation failed (unsupported language pair, download failed), for logging |
| `labels` | `Partial<{ translate; original; translating; translated: (language) => string; failed; error; unavailable: (language) => string; unsupported }>` | |
| `variant`, `size`, `className`, `ref`, ... | | Passed to the trigger `Button`. `variant` defaults to `secondary` |

`usePageTranslation({ language, sourceLanguage?, root?, createTranslator?, onError? })` is the same behaviour without the button, for a custom language picker. It returns `{ status: 'idle' | 'translating' | 'translated' | 'error', error: unknown, supported: boolean }`. `createBrowserTranslator` is the default `createTranslator`; call it from your own to fall back to the browser:

```tsx
// Whole page
<TranslateButton languages={['de', 'fr', 'tr']} />

// One element, with your own translation service
const article = useRef<HTMLElement>(null)
<TranslateButton root={article} createTranslator={async ({ targetLanguage }) => ({ translate: (text) => api.translate(text, targetLanguage) })} />
<article ref={article}>...</article>

// Your own service for one language, the browser for the rest
const createTranslator: CreateTranslator = (languages) =>
  languages.targetLanguage === 'gsw' ? mySwissGermanTranslator(languages) : createBrowserTranslator(languages)
```
