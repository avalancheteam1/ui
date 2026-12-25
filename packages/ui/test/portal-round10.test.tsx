import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AsyncSearchSelect } from '../src/async-search-select'
import { Combobox } from '../src/combobox'
import { CountrySelect } from '../src/country-select'
import { DateRangePicker } from '../src/date-range-picker'
import { Field } from '../src/field'
import { SearchSelect } from '../src/search-select'

const alice = [{ value: 'a', label: 'Alice' }]

describe('Enter never picks an option of an earlier search', () => {
  it.each([
    ['Combobox', false],
    ['Combobox multiple', true],
  ])('%s while loading', async (_, multiple) => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const ui = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <Combobox {...({ multiple } as { multiple: false })} aria-label="People" options={alice} filter={false} loading={loading} onValueChange={onValueChange} />
        <button>Go</button>
      </form>
    )
    const { rerender } = render(ui(false))
    await user.type(screen.getByRole('combobox'), 'al')
    await screen.findByRole('option', { name: 'Alice' })
    await user.keyboard('{ArrowDown}')
    rerender(ui(true))
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
    rerender(ui(false))
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('SearchSelect during its own searchDelay', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onSearchChange = vi.fn()
    render(<SearchSelect aria-label="Org" options={alice} filter={false} searchDelay={80} onSearchChange={onSearchChange} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Org' }))
    await user.type(await screen.findByPlaceholderText(/search/i), 'alx{Enter}')
    expect(onSearchChange).not.toHaveBeenCalled()
    expect(onValueChange).not.toHaveBeenCalled()
    await act(() => new Promise((r) => setTimeout(r, 120)))
    expect(onSearchChange).toHaveBeenCalledWith('alx')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('a')
  })

  it('AsyncSearchSelect until the answer is there', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    let answer: (o: typeof alice) => void = () => {}
    const loadOptions = vi.fn((q: string) => (q ? new Promise<typeof alice>((r) => { answer = r }) : Promise.resolve(alice)))
    render(<AsyncSearchSelect aria-label="Org" searchDelay={0} loadOptions={loadOptions} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Org' }))
    await screen.findByRole('option', { name: 'Alice' })
    await user.keyboard('b{ArrowDown}{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    await act(async () => answer([{ value: 'b', label: 'Bob' }]))
    await user.click(await screen.findByRole('option', { name: 'Bob' }))
    expect(onValueChange).toHaveBeenCalledWith('b')
  })
})

it('the Field label names a picker, not its own aria-label', () => {
  render(
    <>
      <Field label="Lead"><Combobox aria-label="Search members" options={alice} /></Field>
      <Field label="Organization"><SearchSelect aria-label="Pick" options={alice} /></Field>
    </>,
  )
  expect(screen.getByRole('combobox', { name: 'Lead' })).toBeInTheDocument()
  expect(screen.getByRole('combobox', { name: 'Organization' })).toBeInTheDocument()
})

it('DateRangePicker reports opening and closing, also after the last pick', async () => {
  const user = userEvent.setup()
  const onOpenChange = vi.fn()
  render(<DateRangePicker aria-label="Period" defaultMonth={new Date(2026, 2, 1)} onOpenChange={onOpenChange} />)
  await user.click(screen.getByRole('button', { name: /Period/ }))
  expect(onOpenChange.mock.calls).toEqual([[true]])
  await user.click(await screen.findByRole('button', { name: /March 10/ }))
  await user.click(screen.getByRole('button', { name: /March 12/ }))
  expect(onOpenChange.mock.calls).toEqual([[true], [false]])
})

describe("an empty string value means nothing is chosen, as null does", () => {
  it.each([
    ['CountrySelect', () => <CountrySelect aria-label="Pick" value="" clearable />],
    ['Combobox', () => <Combobox aria-label="Pick" value="" options={alice} leading={() => <i />} />],
    ['Combobox by default', () => <Combobox aria-label="Pick" defaultValue="" options={alice} leading={() => <i />} />],
    ['SearchSelect', () => <SearchSelect aria-label="Pick" value="" options={alice} clearable />],
  ])('%s', (_, ui) => {
    const { container } = render(ui())
    expect(container.querySelector('[data-leading]')).toBeNull()
    expect(screen.queryByRole('button', { name: /clear/i })).toBeNull()
  })

  it('unless there is an option for it', () => {
    render(<Combobox aria-label="Pick" value="" options={[{ value: '', label: 'Anyone' }, ...alice]} />)
    expect(screen.getByRole('combobox')).toHaveValue('Anyone')
  })
})
