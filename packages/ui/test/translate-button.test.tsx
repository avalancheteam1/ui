import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'
import { TranslateButton, type CreateTranslator } from '../src/translate-button'

const fake: CreateTranslator = async ({ targetLanguage }) => ({ translate: async (text) => `[${targetLanguage}] ${text}` })

function Page({ createTranslator = fake, onError }: { createTranslator?: CreateTranslator | null; onError?: (e: unknown) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  return (
    <>
      <TranslateButton root={root} languages={['de', 'fr']} createTranslator={createTranslator ?? undefined} onError={onError} />
      <div ref={root} data-testid="root">
        <p>Hello world</p>
        <p>
          Order <code translate="no">ORD-1</code>
        </p>
        <Button onClick={() => setCount(count + 1)}>Clicked {count} times</Button>
        {count > 0 && <p>New line</p>}
      </div>
    </>
  )
}

const choose = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name: /Translate/ }))
  await userEvent.click(await screen.findByRole('menuitemradio', { name }))
}

afterEach(() => {
  delete (globalThis as { Translator?: unknown }).Translator
})

describe('TranslateButton', () => {
  it('translates the text nodes of the root in place and leaves translate="no" alone', async () => {
    render(<Page />)
    await choose('Deutsch')
    const root = screen.getByTestId('root')
    await waitFor(() => expect(root).toHaveTextContent('[de] Hello world'))
    expect(root.querySelector('p')!.innerHTML).toBe('<font data-t1-translated=""><font>[de] Hello world</font></font>')
    expect(root.querySelector('code')).toHaveTextContent(/^ORD-1$/)
    expect(root).toHaveAttribute('lang', 'de')
    expect(await screen.findByRole('status')).toHaveTextContent('Translated to Deutsch')
    // The trigger keeps its name and shows the language under its own name, untranslated.
    expect(screen.getByRole('button', { name: /Translate/ })).toHaveTextContent('Deutsch')
  })

  it('"Show original" puts the original text nodes back', async () => {
    render(<Page />)
    const root = screen.getByTestId('root')
    const original = root.querySelector('p')!.firstChild
    await choose('Deutsch')
    await waitFor(() => expect(root).toHaveTextContent('[de] Hello world'))
    await choose('Show original')
    expect(root.querySelector('font')).toBeNull()
    expect(root.querySelector('p')!.firstChild).toBe(original)
    expect(root).not.toHaveAttribute('lang')
  })

  it('translates content that React adds or changes afterwards, without crashing', async () => {
    render(<Page />)
    const root = screen.getByTestId('root')
    await choose('Français')
    await waitFor(() => expect(root).toHaveTextContent('[fr] Hello world'))
    await userEvent.click(screen.getByRole('button', { name: /Clicked/ }))
    await waitFor(() => expect(root).toHaveTextContent('[fr] New line'))
    await waitFor(() => expect(root).toHaveTextContent('[fr] Clicked 1 times'))
  })

  it('switching language translates from the original, not from the translation', async () => {
    render(<Page />)
    const root = screen.getByTestId('root')
    await choose('Deutsch')
    await waitFor(() => expect(root).toHaveTextContent('[de] Hello world'))
    await choose('Français')
    await waitFor(() => expect(root).toHaveTextContent('[fr] Hello world'))
    expect(root).not.toHaveTextContent('[de]')
  })

  it('announces an error, marks the trigger and shows the message with the reason in the menu', async () => {
    const reason = new TypeError('model download failed')
    const onError = vi.fn()
    render(<Page createTranslator={() => Promise.reject(reason)} onError={onError} />)
    await choose('Deutsch')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not translate'))
    expect(onError).toHaveBeenCalledWith(reason)
    expect(screen.getByTestId('root')).toHaveTextContent('Hello world')
    expect(screen.getByTestId('root').querySelector('font')).toBeNull()
    // Nothing visible is added next to the button: the error is on the trigger and in the menu.
    expect(screen.getByRole('alert')).toHaveClass('sr-only')
    const trigger = screen.getByRole('button', { name: /Translate/ })
    expect(trigger).toHaveTextContent('Failed')
    await userEvent.click(trigger)
    const menu = await screen.findByRole('menu')
    expect(menu).toHaveTextContent('Could not translate. Try again or pick another language.')
    expect(menu).toHaveTextContent('TypeError: model download failed')
  })

  it('says which language the browser cannot translate to', async () => {
    render(<Page createTranslator={() => Promise.reject(new DOMException('Unable to create translator', 'NotSupportedError'))} />)
    await choose('Deutsch')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('This browser cannot translate to Deutsch.'))
  })

  it('recovers from an error when another language is picked', async () => {
    const picky: CreateTranslator = ({ targetLanguage }) => (targetLanguage === 'de' ? Promise.reject(new Error('no')) : fake({ sourceLanguage: 'en', targetLanguage }))
    render(<Page createTranslator={picky} />)
    await choose('Deutsch')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not translate'))
    await choose('Français')
    await waitFor(() => expect(screen.getByTestId('root')).toHaveTextContent('[fr] Hello world'))
    expect(screen.getByRole('alert').textContent).toBe('')
    expect(screen.getByRole('button', { name: /Translate/ })).not.toHaveTextContent('Failed')
  })

  it('one text that fails does not stop the others', async () => {
    const flaky: CreateTranslator = async () => ({
      translate: async (text) => (text === 'Hello world' ? Promise.reject(new Error('too long')) : `[x] ${text}`),
    })
    render(<Page createTranslator={flaky} />)
    await choose('Deutsch')
    const root = screen.getByTestId('root')
    await waitFor(() => expect(root).toHaveTextContent('[x] Order'))
    expect(root).toHaveTextContent('Hello world')
    expect(screen.getByRole('alert').textContent).toBe('')
  })

  it('without the browser API the languages are disabled and the menu says why', async () => {
    render(<Page createTranslator={null} />)
    await userEvent.click(screen.getByRole('button', { name: /Translate/ }))
    expect(await screen.findByText(/no built-in translation/)).toBeInTheDocument()
    expect(screen.getByRole('menuitemradio', { name: 'Deutsch' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('uses the browser Translator API when it exists, and destroys the translator afterwards', async () => {
    const destroy = vi.fn()
    const create = vi.fn(async ({ targetLanguage }: { targetLanguage: string }) => ({ translate: async (t: string) => `<${targetLanguage}> ${t}`, destroy }))
    ;(globalThis as { Translator?: unknown }).Translator = { create }
    document.documentElement.lang = 'en'
    render(<Page createTranslator={null} />)
    await choose('Deutsch')
    await waitFor(() => expect(screen.getByTestId('root')).toHaveTextContent('<de> Hello world'))
    expect(create).toHaveBeenCalledWith({ sourceLanguage: 'en', targetLanguage: 'de' })
    await choose('Show original')
    expect(destroy).toHaveBeenCalled()
  })

  it('is controllable and merges className onto the trigger', async () => {
    const onValueChange = vi.fn()
    render(<TranslateButton value={null} onValueChange={onValueChange} createTranslator={fake} languages={['de']} className="extra" />)
    expect(screen.getByRole('button', { name: 'Translate' })).toHaveClass('extra')
    await choose('Deutsch')
    expect(onValueChange).toHaveBeenCalledWith('de')
    expect(screen.getByRole('button', { name: 'Translate' })).not.toHaveTextContent('Deutsch')
  })
})
