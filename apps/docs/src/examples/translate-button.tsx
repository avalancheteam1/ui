import { Button } from '@avalancheteam1/ui/button'
import { TranslateButton, type CreateTranslator } from '@avalancheteam1/ui/translate-button'
import { useRef, useState } from 'react'

export const meta = {
  group: 'Actions',
  name: 'TranslateButton',
  description: "Translates the page (or one element) with the browser's built-in Translator API.",
}

export function PageExample() {
  // No `root`: translates this whole page, like the browser's own "Translate this page".
  return <TranslateButton />
}

export function ElementExample() {
  const root = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  return (
    <div className="flex flex-col items-start gap-3">
      <TranslateButton root={root} size="sm" languages={['de', 'fr', 'es', 'ja']} />
      <div ref={root} className="rounded-card border border-border p-4 text-sm text-fg">
        <p>Only this card is translated. New content is translated as it appears.</p>
        <Button variant="link" size="sm" className="mt-2" onClick={() => setCount(count + 1)}>
          Add a line
        </Button>
        {Array.from({ length: count }, (_, i) => (
          <p key={i}>
            <span>Another line of text</span>
          </p>
        ))}
        <p className="mt-2 text-fg-muted">
          Order id{' '}
          <code translate="no" dir="ltr">
            ORD-2291
          </code>{' '}
          stays as it is.
        </p>
      </div>
    </div>
  )
}

/** Stands in for a call to your own translation service. Works in every browser. */
const pseudo: CreateTranslator = async ({ targetLanguage }) => ({
  translate: async (text) => `[${targetLanguage}] ${text}`,
})

export function CustomTranslatorExample() {
  const root = useRef<HTMLParagraphElement>(null)
  return (
    <div className="flex flex-col items-start gap-3">
      <TranslateButton root={root} size="sm" createTranslator={pseudo} languages={['de', 'fr']} />
      <p ref={root} className="text-sm text-fg">
        With createTranslator the button does not need the browser API.
      </p>
    </div>
  )
}
