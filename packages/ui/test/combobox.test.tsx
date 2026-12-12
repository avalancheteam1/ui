import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Combobox } from '../src/combobox'
import { Field } from '../src/field'
import { CountrySelect } from '../src/country-select'
import { flagEmoji } from '../src/country-select/countries'
import { IconPicker } from '../src/icon-picker'
import { SearchInput } from '../src/search-input'
import { SearchSelect } from '../src/search-select'

const options = [
  { value: 'at', label: 'Vienna' },
  { value: 'br', label: 'Sao Paulo' },
  { value: 'ng', label: 'Lagos' },
]

describe('Combobox single', () => {
  it('type, ArrowDown, Enter selects and calls onValueChange', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="City" options={options} onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'City' })
    await user.click(input)
    await user.keyboard('lag')
    await screen.findByRole('option', { name: 'Lagos' })
    expect(screen.queryByRole('option', { name: 'Vienna' })).not.toBeInTheDocument()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('ng')
    await waitFor(() => expect(input).toHaveValue('Lagos'))
  })

  it('shows the empty text when nothing matches', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="City" options={options} emptyText="Nothing here" />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    await user.keyboard('zzz')
    expect(await screen.findByText('Nothing here')).toBeInTheDocument()
  })
})

function Multi({ onValueChange }: { onValueChange: (v: string[]) => void }) {
  const [value, setValue] = useState<string[]>(['at'])
  return (
    <Combobox
      multiple
      aria-label="Cities"
      options={options}
      value={value}
      onValueChange={(v) => {
        setValue(v)
        onValueChange(v)
      }}
    />
  )
}

describe('Combobox multi', () => {
  it('Enter adds, Backspace on empty input removes the last chip, Escape closes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Multi onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Cities' })
    expect(screen.getByText('Vienna')).toBeInTheDocument()

    await user.click(input)
    await user.keyboard('lag')
    await screen.findByRole('option', { name: 'Lagos' })
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith(['at', 'ng'])
    expect(screen.getByRole('button', { name: 'Remove Lagos' })).toBeInTheDocument()

    await user.clear(input)
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith(['at'])
    expect(screen.queryByRole('button', { name: 'Remove Lagos' })).not.toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  })

  it('removes a chip with the mouse and with Enter on its remove button', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Multi onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Remove Vienna' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])

    await user.click(screen.getByRole('combobox', { name: 'Cities' }))
    await user.keyboard('sao{ArrowDown}{Enter}{Escape}')
    screen.getByRole('button', { name: 'Remove Sao Paulo' }).focus()
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })
})

describe('Combobox keyboard chips and Field', () => {
  it('ArrowLeft focuses the last chip, Backspace removes it; Escape while closed keeps chips', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Multi onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Cities' })
    await user.click(input)
    await user.keyboard('{Escape}{Escape}')
    expect(screen.getByRole('button', { name: 'Remove Vienna' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Vienna'))
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('takes its label from a surrounding Field', () => {
    render(
      <Field label="City" error="Required">
        <Combobox options={options} />
      </Field>,
    )
    const input = screen.getByRole('combobox', { name: 'City' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('SearchSelect', () => {
  it('opens from the trigger, filters with the search box and selects', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SearchSelect aria-label="City" options={options} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus())
    await user.keyboard('sao')
    await screen.findByRole('option', { name: 'Sao Paulo' })
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('br')
  })
})

describe('SearchInput', () => {
  it('is type=search and the clear button empties it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SearchInput defaultValue="abc" onValueChange={onValueChange} />)
    const input = screen.getByRole('searchbox', { name: 'Search' })
    expect(input).toHaveAttribute('type', 'search')
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(input).toHaveValue('')
    expect(onValueChange).toHaveBeenLastCalledWith('')
    expect(input).toHaveFocus()
  })
})

describe('CountrySelect', () => {
  it('selects by name and returns the alpha-2 code', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<CountrySelect aria-label="Country" onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    await user.keyboard('austri')
    await screen.findByRole('option', { name: /Austria/ })
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('AT')
  })

  it('Enter does not guess among several matches', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<CountrySelect aria-label="Country" onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    await user.keyboard('ger')
    await screen.findByRole('option', { name: /Algeria/ })
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('Enter picks the only match without ArrowDown', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<CountrySelect aria-label="Country" onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    await user.keyboard('germ')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('DE')
  })

  it('shows the flag of the selected country before the input text', () => {
    const { container, rerender } = render(<CountrySelect aria-label="Country" value="AT" />)
    expect(container.querySelector('[data-leading]')?.textContent).toBe(flagEmoji('AT'))
    rerender(<CountrySelect aria-label="Country" value={null} />)
    expect(container.querySelector('[data-leading]')).toBeNull()
    rerender(<CountrySelect aria-label="Country" multiple value={['AT']} />)
    expect(container.querySelector('[data-leading]')).toBeNull()
  })

  it('flagEmoji maps codes to regional indicators', () => {
    expect(flagEmoji('at')).toBe('\u{1F1E6}\u{1F1F9}')
    expect(flagEmoji('x')).toBe('')
  })
})

describe('IconPicker', () => {
  it('searches lucide icons in a dialog and selects one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<IconPicker value={null} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Choose icon' }))
    await screen.findByRole('dialog', { name: 'Choose an icon' })
    await user.type(screen.getByRole('searchbox', { name: 'Search icons' }), 'camera-off')
    await user.click(await screen.findByRole('button', { name: 'CameraOff' }))
    expect(onValueChange).toHaveBeenLastCalledWith('CameraOff')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('also searches simple-icons brands, including the inlined LinkedIn glyph', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<IconPicker value={null} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Choose icon' }))
    const search = await screen.findByRole('searchbox', { name: 'Search icons' })
    await user.type(search, 'github')
    expect(await screen.findByRole('button', { name: 'GitHub' })).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, 'linkedin')
    await user.click(await screen.findByRole('button', { name: 'LinkedIn' }))
    expect(onValueChange).toHaveBeenLastCalledWith('siLinkedin')
  })
})
