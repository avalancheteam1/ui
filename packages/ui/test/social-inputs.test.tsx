import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SocialHandleInput } from '../src/social-handle-input'
import { SocialLink } from '../src/social-link'
import { SocialLinksInput, type SocialLinkValue } from '../src/social-links-input'

describe('SocialHandleInput', () => {
  it('stores the canonical handle on blur and links to the profile', async () => {
    const changes: string[] = []
    render(<SocialHandleInput platform="telegram" onValueChange={(v) => changes.push(v)} />)
    const input = screen.getByLabelText('Telegram')
    await userEvent.type(input, 'https://t.me/foo')
    await userEvent.tab()
    expect(input).toHaveValue('foo')
    expect(changes.at(-1)).toBe('foo')
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://t.me/foo')
  })

  it('flags a link to another platform', async () => {
    render(<SocialHandleInput platform="telegram" defaultValue="https://x.com/foo" />)
    await userEvent.click(screen.getByLabelText('Telegram'))
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent('This is a X link, not Telegram.')
    expect(screen.queryByRole('link')).toBeNull()
  })
})

function Links({ initial }: { initial: SocialLinkValue[] }) {
  const [v, setV] = useState(initial)
  return (
    <>
      <SocialLinksInput label="Socials" value={v} onValueChange={setV} />
      <output>{JSON.stringify(v)}</output>
    </>
  )
}

describe('SocialLinksInput', () => {
  const rows = () => JSON.parse(document.querySelector('output')!.textContent!) as SocialLinkValue[]

  it('turns a link pasted into the empty row into a canonical row of the detected platform', async () => {
    render(<Links initial={[]} />)
    await userEvent.click(screen.getByLabelText('Add to socials'))
    await userEvent.paste('https://t.me/foo')
    expect(screen.getByLabelText('Socials 1')).toHaveFocus() // the empty row became row 1 without losing focus
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'telegram', value: 'foo' }])
    expect(screen.getByRole('button', { name: /Socials 1: Telegram/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open link 1' })).toHaveAttribute('href', 'https://t.me/foo')
  })

  it('adds one row per link when several are pasted, skipping duplicates', async () => {
    render(<Links initial={[{ platform: 'x', value: 'foo' }]} />)
    await userEvent.click(screen.getByLabelText('Add to socials'))
    await userEvent.paste('https://x.com/foo\nhttps://github.com/bar/repo\nexample.com')
    expect(rows()).toEqual([
      { platform: 'x', value: 'foo' },
      { platform: 'github', value: 'bar' },
      { platform: 'website', value: 'https://example.com' },
    ])
  })

  it('moves a foreign link on a handle platform to Website', async () => {
    render(<Links initial={[{ platform: 'x', value: '' }]} />)
    await userEvent.type(screen.getByLabelText('Socials 1'), 'example.com/about')
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'website', value: 'https://example.com/about' }])
  })

  it('changes the platform from the icon menu and re-normalizes', async () => {
    render(<Links initial={[{ platform: 'website', value: 'foo' }]} />)
    await userEvent.click(screen.getByRole('button', { name: /Socials 1: Website/ }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Telegram' }))
    expect(rows()).toEqual([{ platform: 'telegram', value: 'foo' }])
  })

  it('removes a row, and drops a row that was emptied', async () => {
    render(<Links initial={[{ platform: 'x', value: 'a' }, { platform: 'x', value: 'b' }]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove link 1' }))
    expect(rows()).toEqual([{ platform: 'x', value: 'b' }])
    await userEvent.clear(screen.getByLabelText('Socials 1'))
    await userEvent.tab()
    expect(rows()).toEqual([])
  })
})

describe('SocialLink with a stored value', () => {
  it('always links a handle to its profile', () => {
    render(<SocialLink platform="telegram" value="foo" />)
    expect(screen.getByRole('link', { name: /@foo/ })).toHaveAttribute('href', 'https://t.me/foo')
  })

  it('shows a value without a profile URL as text to copy', () => {
    render(<SocialLink platform="discord" value="foo.bar" />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('foo.bar')).toBeInTheDocument()
  })
})
