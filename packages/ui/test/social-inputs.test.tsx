import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Field } from '../src/field'
import { LabelsProvider } from '../src/labels'
import { SocialHandleInput } from '../src/social-handle-input'
import { SocialLink } from '../src/social-link'
import { SocialLinksInput, type SocialLinksInputProps, type SocialLinkValue } from '../src/social-links-input'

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

  it('keeps the handle and its profile link left-to-right and out of page translation', () => {
    render(<SocialHandleInput platform="telegram" defaultValue="axrider" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('dir', 'ltr')
    expect(screen.getByRole('textbox')).toHaveAttribute('translate', 'no')
    expect(screen.getByRole('link')).toHaveAttribute('dir', 'ltr')
  })

  it('reports the canonical handle while typing, without a blur', async () => {
    const changes: string[] = []
    render(<SocialHandleInput platform="telegram" onValueChange={(v) => changes.push(v)} />)
    const input = screen.getByLabelText('Telegram')
    await userEvent.type(input, '@axrider')
    expect(input).toHaveValue('@axrider') // the text stays as typed until blur
    expect(changes.at(-1)).toBe('axrider')
  })

  it('keeps the typed text when a controlled parent stores the canonical value', async () => {
    function Controlled() {
      const [v, setV] = useState('')
      return <SocialHandleInput platform="telegram" value={v} onValueChange={setV} />
    }
    render(<Controlled />)
    const input = screen.getByLabelText('Telegram')
    await userEvent.type(input, '@axrider')
    expect(input).toHaveValue('@axrider')
    await userEvent.tab()
    expect(input).toHaveValue('axrider')
  })

  it('submits the canonical handle when the form is sent with Enter', async () => {
    let sent: FormDataEntryValue | null = null
    render(
      <form onSubmit={(e) => { e.preventDefault(); sent = new FormData(e.currentTarget).get('telegram') }}>
        <SocialHandleInput platform="telegram" name="telegram" />
        <button type="submit">Send</button>
      </form>,
    )
    await userEvent.type(screen.getByLabelText('Telegram'), '@axrider{Enter}')
    expect(sent).toBe('axrider')
  })

  it('flags a link to another platform', async () => {
    render(<SocialHandleInput platform="telegram" defaultValue="https://x.com/foo" />)
    await userEvent.click(screen.getByLabelText('Telegram'))
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent('This link is for X, not Telegram.')
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('takes its messages from labels and the LabelsProvider', async () => {
    render(
      <LabelsProvider labels={{ socialHandleInput: { required: 'Pflichtfeld.' } }}>
        <SocialHandleInput platform="telegram" required />
        <SocialHandleInput platform="x" defaultValue="https://example.com/foo" labels={{ invalid: (p) => `Kein ${p}-Link.` }} />
      </LabelsProvider>,
    )
    await userEvent.click(screen.getByLabelText(/Telegram/))
    await userEvent.click(screen.getByLabelText(/^X/))
    await userEvent.tab()
    const alerts = screen.getAllByRole('alert').map((a) => a.textContent)
    expect(alerts).toEqual(['Pflichtfeld.', 'Kein X-Link.'])
  })
})

function Links({ initial, ...props }: { initial: SocialLinkValue[] } & Partial<SocialLinksInputProps>) {
  const [v, setV] = useState(initial)
  return (
    <>
      <SocialLinksInput label="Socials" {...props} value={v} onValueChange={setV} />
      <output>{JSON.stringify(v)}</output>
    </>
  )
}

describe('SocialLinksInput', () => {
  it('closes the platform menu when a platform is picked', async () => {
    render(<Links initial={[]} />)
    await userEvent.click(screen.getByRole('button', { name: /^Platform:/ }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'GitHub' }))
    expect(screen.queryByRole('menu')).toBeNull()
    expect(screen.getByRole('button', { name: 'Platform: GitHub' })).toBeInTheDocument()
  })

  const rows = () => JSON.parse(document.querySelector('output')!.textContent!) as SocialLinkValue[]

  it('turns a link pasted into the empty row into a canonical row of the detected platform', async () => {
    render(<Links initial={[]} />)
    await userEvent.click(screen.getByLabelText('Add to Socials'))
    await userEvent.paste('https://t.me/foo')
    expect(screen.getByLabelText('Socials 1')).toHaveFocus() // the empty row became row 1 without losing focus
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'telegram', value: 'foo' }])
    expect(screen.getByRole('button', { name: /Socials 1: Telegram/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open link 1' })).toHaveAttribute('href', 'https://t.me/foo')
  })

  it('adds one row per link when several are pasted, skipping duplicates', async () => {
    render(<Links initial={[{ platform: 'x', value: 'foo' }]} />)
    await userEvent.click(screen.getByLabelText('Add to Socials'))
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

describe('SocialLinksInput as a typed link list', () => {
  const rows = () => JSON.parse(document.querySelector('output')!.textContent!) as SocialLinkValue[]

  it('offers a custom named link only with allowCustom', async () => {
    render(<Links initial={[{ platform: 'website', value: 'https://a.com' }]} />)
    await userEvent.click(screen.getByRole('button', { name: /Socials 1: Website/ }))
    await screen.findByRole('menuitemradio', { name: 'Website' })
    expect(screen.queryByRole('menuitemradio', { name: 'Custom link' })).toBeNull()
  })

  it('turns a row into a custom link with its own name input, and back', async () => {
    render(<Links allowCustom initial={[{ platform: 'x', value: 'foo' }]} />)
    await userEvent.click(screen.getByRole('button', { name: /Socials 1: X/ }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Custom link' }))
    expect(rows()).toEqual([{ platform: 'website', value: 'https://foo', label: '' }])
    await userEvent.type(screen.getByLabelText('Name of link 1'), 'Blog')
    expect(rows()).toEqual([{ platform: 'website', value: 'https://foo', label: 'Blog' }])
    expect(screen.getByRole('button', { name: /Socials 1: Custom link/ })).toBeInTheDocument()
    // A custom row keeps its type when a recognisable link is typed.
    await userEvent.clear(screen.getByLabelText('Socials 1'))
    await userEvent.type(screen.getByLabelText('Socials 1'), 'https://t.me/foo')
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'website', value: 'https://t.me/foo', label: 'Blog' }])
    await userEvent.click(screen.getByRole('button', { name: /Socials 1: Custom link/ }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Telegram' }))
    expect(rows()).toEqual([{ platform: 'telegram', value: 'foo' }])
    expect(screen.queryByLabelText('Name of link 1')).toBeNull()
  })

  it('creates a custom row from the empty row and keeps focus in the link input', async () => {
    render(<Links allowCustom initial={[]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Platform: auto' }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Custom link' }))
    await userEvent.click(screen.getByLabelText('Add to Socials'))
    await userEvent.type(screen.getByLabelText('Add to Socials'), 'a.com')
    expect(screen.getByLabelText('Socials 1')).toHaveFocus()
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'website', value: 'https://a.com', label: '' }])
  })

  it('keeps a custom row whose link is emptied while it has a name', async () => {
    render(<Links allowCustom initial={[{ platform: 'website', value: 'https://a.com', label: 'Blog' }]} />)
    await userEvent.clear(screen.getByLabelText('Socials 1'))
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'website', value: '', label: 'Blog' }])
  })

  it('renders the row extra slot once per saved row and keeps app fields through edits', async () => {
    type Row = SocialLinkValue & { visibility?: string }
    function Extra() {
      const [v, setV] = useState<Row[]>([{ platform: 'x', value: 'a', visibility: 'public' }, { platform: 'x', value: 'b' }])
      return (
        <>
          <SocialLinksInput
            label="Socials"
            value={v}
            onValueChange={setV}
            renderRowExtra={(row, i, update) => (
              <button type="button" data-testid="extra" onClick={() => update({ visibility: 'private' })}>{`${i}:${row.value}:${row.visibility ?? '-'}`}</button>
            )}
          />
          <output>{JSON.stringify(v)}</output>
        </>
      )
    }
    render(<Extra />)
    expect(screen.getAllByTestId('extra').map((e) => e.textContent)).toEqual(['0:a:public', '1:b:-'])
    await userEvent.type(screen.getByLabelText('Socials 1'), 'c')
    expect(rows()[0]).toEqual({ platform: 'x', value: 'ac', visibility: 'public' })
    await userEvent.click(screen.getAllByTestId('extra')[1]!)
    expect(rows()[1]).toEqual({ platform: 'x', value: 'b', visibility: 'private' })
  })

  it('submits one JSON entry per row under name, also from a surrounding Field', () => {
    const initial = [{ platform: 'x', value: 'a' }, { platform: 'website', value: 'https://b.com', label: 'Blog' }] as SocialLinkValue[]
    const { container, rerender } = render(<form><Links allowCustom name="links" initial={initial} /></form>)
    const entries = () => new FormData(container.querySelector('form')!).getAll('links').map((e) => JSON.parse(e as string))
    expect(entries()).toEqual(initial)
    rerender(<form><Field label="Links" name="fromField"><Links initial={initial} /></Field></form>)
    expect(new FormData(container.querySelector('form')!).getAll('fromField')).toHaveLength(2)
  })

  it('does not submit when disabled', () => {
    const { container } = render(<form><Links name="links" disabled initial={[{ platform: 'x', value: 'a' }]} /></form>)
    expect(new FormData(container.querySelector('form')!).getAll('links')).toEqual([])
  })

  it('takes strings from labels', async () => {
    render(<Links allowCustom labels={{ customName: (n) => `Linkname ${n}`, row: (n) => `Link ${n}` }} initial={[{ platform: 'website', value: 'https://a.com', label: '' }]} />)
    expect(screen.getByLabelText('Linkname 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Link 1')).toHaveAttribute('dir', 'ltr')
  })
})

describe('SocialLinksInput review fixes', () => {
  const rows = () => JSON.parse(document.querySelector('output')!.textContent!) as SocialLinkValue[]
  const two = [{ platform: 'x', value: 'a' }, { platform: 'x', value: 'b' }] as SocialLinkValue[]

  it('moves focus to the empty row after removing the last row', async () => {
    render(<Links initial={two} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove link 2' }))
    expect(screen.getByLabelText('Add to Socials')).toHaveFocus()
  })

  it('moves focus to the next row link after removing a row in the middle', async () => {
    render(<Links initial={two} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove link 1' }))
    expect(rows()).toEqual([{ platform: 'x', value: 'b' }])
    expect(screen.getByLabelText('Socials 1')).toHaveFocus()
  })

  it('keeps focus in the list when the last row is cleared and tabbed out of', async () => {
    render(<Links initial={two} />)
    await userEvent.clear(screen.getByLabelText('Socials 2'))
    await userEvent.tab()
    expect(rows()).toHaveLength(1)
    expect(screen.getByLabelText('Add to Socials')).toHaveFocus()
  })

  const three = [...two, { platform: 'x', value: 'c' }] as SocialLinkValue[]

  it('keeps a click into a later row on that row when the emptied row above it goes away', async () => {
    render(<Links initial={three} />)
    await userEvent.clear(screen.getByLabelText('Socials 1'))
    await userEvent.click(screen.getByLabelText('Socials 2'))
    expect(rows()).toEqual([{ platform: 'x', value: 'b' }, { platform: 'x', value: 'c' }])
    expect(document.activeElement).toHaveValue('b')
  })

  it('removes the clicked row, not its neighbour, when the emptied row above it goes away', async () => {
    render(<Links initial={three} />)
    await userEvent.clear(screen.getByLabelText('Socials 1'))
    await userEvent.click(screen.getByRole('button', { name: 'Remove link 2' }))
    expect(rows()).toEqual([{ platform: 'x', value: 'c' }])
  })

  it('builds every new row with createRow', async () => {
    type Row = SocialLinkValue & { visibility: string }
    function Typed() {
      const [v, setV] = useState<Row[]>([])
      return (
        <>
          <SocialLinksInput label="Socials" value={v} onValueChange={setV} createRow={(base) => ({ ...base, visibility: 'public' })} />
          <output>{JSON.stringify(v)}</output>
        </>
      )
    }
    render(<Typed />)
    await userEvent.type(screen.getByLabelText('Add to Socials'), 'x.com/a')
    await userEvent.click(screen.getByLabelText('Add to Socials'))
    await userEvent.paste('https://t.me/b\nhttps://github.com/c')
    expect(rows().map((r) => (r as Row).visibility)).toEqual(['public', 'public', 'public'])
    // @ts-expect-error a required field of the row type needs createRow
    ;<SocialLinksInput<Row> label="Socials" value={[]} onValueChange={() => {}} />
  })

  it('is named, described, invalid, required and disabled by a surrounding Field, with one visible label', () => {
    const { rerender } = render(
      <Field label="Profile links" description="Public on your profile" error="Add a link" required>
        <SocialLinksInput value={[{ platform: 'x', value: 'a' }]} onValueChange={() => {}} />
      </Field>,
    )
    const group = screen.getByRole('group', { name: 'Profile links' })
    expect(group.querySelector('legend')).toBeNull()
    expect(screen.getAllByText('Profile links')).toHaveLength(1)
    expect(screen.getByText('Profile links').closest('label')).toHaveAttribute('for', group.id)
    expect(group).toHaveAccessibleDescription(/Public on your profile/)
    expect(screen.getByLabelText('Links 1')).toHaveAttribute('aria-invalid', 'true')
    rerender(
      <Field label="Profile links" required disabled>
        <SocialLinksInput value={[]} onValueChange={() => {}} />
      </Field>,
    )
    expect(screen.getByLabelText('Add to Links')).toBeRequired()
    expect(screen.getByLabelText('Add to Links')).toBeDisabled()
  })

  it('replaces the error text element when the error changes', () => {
    const { rerender } = render(<SocialLinksInput label="Socials" value={[]} onValueChange={() => {}} error="First" />)
    const first = screen.getByText('First')
    expect(first.tagName).toBe('SPAN')
    rerender(<SocialLinksInput label="Socials" value={[]} onValueChange={() => {}} error="Second" />)
    expect(first.isConnected).toBe(false)
    expect(screen.getByRole('alert')).toHaveTextContent('Second')
  })

  it('keeps brand names in the platform menu untranslated, but not Website', async () => {
    render(<Links initial={[{ platform: 'x', value: 'a' }]} />)
    await userEvent.click(screen.getByRole('button', { name: /Socials 1: X/ }))
    expect(await screen.findByText('Telegram')).toHaveAttribute('translate', 'no')
    expect(screen.getByText('Website')).not.toHaveAttribute('translate')
  })
})

describe('SocialLink with a stored value', () => {
  it('always links a handle to its profile', () => {
    render(<SocialLink platform="telegram" value="foo" />)
    expect(screen.getByRole('link', { name: 'foo' })).toHaveAttribute('href', 'https://t.me/foo')
  })

  it('shows a value without a profile URL as text to copy', () => {
    render(<SocialLink platform="discord" value="foo.bar" />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('foo.bar')).toBeInTheDocument()
  })
})

describe('SocialLinksInput uniquePlatforms, placeholders, store', () => {
  const rows = () => JSON.parse(document.querySelector('output')!.textContent!) as SocialLinkValue[]

  it('flags a second row of the same platform inline, and clears it when removed', async () => {
    render(<Links uniquePlatforms initial={[{ platform: 'x', value: 'a' }, { platform: 'x', value: 'b' }]} />)
    expect(screen.getByRole('alert')).toHaveTextContent('X is already in the list')
    expect(screen.getByLabelText('Socials 1')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText('Socials 2')).toHaveAttribute('aria-invalid', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Remove link 2' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not flag duplicates without the option', () => {
    render(<Links initial={[{ platform: 'x', value: 'a' }, { platform: 'x', value: 'b' }]} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('takes a placeholder per platform', () => {
    render(<Links placeholders={{ x: 'x.com/yourname' }} initial={[{ platform: 'x', value: 'a' }, { platform: 'github', value: 'b' }]} />)
    expect(screen.getByLabelText('Socials 1')).toHaveAttribute('placeholder', 'x.com/yourname')
    expect(screen.getByLabelText('Socials 2')).not.toHaveAttribute('placeholder', 'x.com/yourname')
  })

  it('store="url" keeps the full profile URL in the row, handle is the default', async () => {
    const { unmount } = render(<Links store="url" initial={[]} />)
    await userEvent.click(screen.getByLabelText('Add to Socials'))
    await userEvent.paste('https://t.me/foo')
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'telegram', value: 'https://t.me/foo' }])
    unmount()
    render(<Links initial={[]} />)
    await userEvent.click(screen.getByLabelText('Add to Socials'))
    await userEvent.paste('https://t.me/foo')
    await userEvent.tab()
    expect(rows()).toEqual([{ platform: 'telegram', value: 'foo' }])
  })
})

describe('SocialHandleInput name', () => {
  it('shows a Form-style field error by name and submits only the canonical value', async () => {
    const { FieldErrorsContext } = await import('../src/field')
    render(
      <FieldErrorsContext value={{ handle: 'Handle is taken' }}>
        <form data-testid="f">
          <SocialHandleInput platform="x" name="handle" defaultValue="@Ada" />
        </form>
      </FieldErrorsContext>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Handle is taken')
    const data = new FormData(screen.getByTestId('f') as HTMLFormElement)
    expect(data.getAll('handle')).toEqual(['Ada'])
  })
})
