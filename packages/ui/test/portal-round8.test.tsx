import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CheckboxList } from '../src/checkbox-list'
import { ColorPicker } from '../src/color-picker'
import { Combobox } from '../src/combobox'
import { DatePicker } from '../src/date-picker'
import { DateRangePicker } from '../src/date-range-picker'
import { DateTimeInput } from '../src/date-time-input'
import { Dialog } from '../src/dialog'
import { Field } from '../src/field'
import { Form, FormSubmit } from '../src/form'
import { FormDialog } from '../src/form-dialog'
import { InlineEdit } from '../src/inline-edit'
import { KanbanBoard } from '../src/kanban-board'
import { MultiSelectFilter } from '../src/multi-select-filter'
import { NumberInput } from '../src/number-input'
import { RadioGroup } from '../src/radio-group'
import { Rating } from '../src/rating'
import { RecurrenceField } from '../src/recurrence-field'
import { SearchSelect } from '../src/search-select'
import { SegmentedControl } from '../src/segmented-control'
import { Select } from '../src/select'
import { SocialLinksInput, type SocialLinkValue } from '../src/social-links-input'
import { SortableList } from '../src/sortable-list'
import { Switch } from '../src/switch'
import { TileGroup } from '../src/tile-group'
import { ToggleChipGroup } from '../src/toggle-chip-group'

const options = [
  { value: 'at', label: 'Vienna' },
  { value: 'ng', label: 'Lagos' },
]
type User = ReturnType<typeof userEvent.setup>

describe('Combobox single keeps its value until the user picks or clears', () => {
  it('Escape while closed keeps the value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="City" options={options} defaultValue="at" onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'City' })
    input.focus()
    await user.keyboard('{Escape}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('Vienna')
  })

  it('emptying the text only starts a new search; leaving brings the label back', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<><Combobox aria-label="City" options={options} defaultValue="at" onValueChange={onValueChange} /><button>next</button></>)
    const input = screen.getByRole('combobox', { name: 'City' })
    input.focus()
    await user.clear(input)
    expect(input).toHaveValue('')
    expect(await screen.findByRole('option', { name: 'Lagos' })).toBeInTheDocument()
    await user.click(screen.getByText('next'))
    await waitFor(() => expect(input).toHaveValue('Vienna'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('emptying the text and picking another option reports only the pick; the clear button still clears', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="City" options={options} defaultValue="at" onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'City' })
    await user.clear(input)
    await user.type(input, 'lag')
    await user.click(await screen.findByRole('option', { name: 'Lagos' }))
    expect(onValueChange.mock.calls).toEqual([['ng']])
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(input).toHaveValue('')
  })
})

describe('Escape inside a dialog cancels only the inner interaction', () => {
  const inDialog = (children: ReactNode) => {
    const onOpenChange = vi.fn()
    render(<Dialog open title="Outer" onOpenChange={onOpenChange}>{children}</Dialog>)
    return onOpenChange
  }

  it('InlineEdit', async () => {
    const user = userEvent.setup()
    const onOpenChange = inDialog(<InlineEdit label="Name" value="Old" onSave={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalled()
  })

  it('SortableList', async () => {
    const user = userEvent.setup()
    const onOpenChange = inDialog(<SortableList aria-label="Rows" defaultValue={[{ id: 'a' }, { id: 'b' }]} itemLabel={(i) => i.id} renderItem={(i) => <span>row {i.id}</span>} />)
    screen.getByText('row a').closest('li')!.focus()
    await user.keyboard(' {Escape}')
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalled()
  })

  it('KanbanBoard', async () => {
    const user = userEvent.setup()
    const onOpenChange = inDialog(<KanbanBoard columns={[{ id: 'a', title: 'Todo' }]} items={[{ id: '1', columnId: 'a' }]} renderCard={() => 'One'} onMove={() => {}} />)
    screen.getByText('One').focus()
    await user.keyboard(' {Escape}')
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalled()
  })
})

function Recurrence() {
  const [value, setValue] = useState<string | null>('FREQ=WEEKLY')
  return <RecurrenceField value={value} onValueChange={setValue} />
}
function Links() {
  const [value, setValue] = useState<SocialLinkValue[]>([{ platform: 'website', value: 'https://a.io' }])
  return <SocialLinksInput label="Links" value={value} onValueChange={setValue} />
}

const pickOption = (name: string) => async (user: User) => {
  await user.click(screen.getByRole('combobox', { name: 'X' }))
  await user.click(await screen.findByRole('option', { name }))
}
const press = (role: string, name: string | RegExp) => async (user: User) => user.click(screen.getByRole(role, { name }))

const controls: [string, ReactNode, (user: User) => Promise<unknown>][] = [
  ['SearchSelect', <SearchSelect aria-label="X" options={options} />, pickOption('Lagos')],
  ['Combobox', <Combobox aria-label="X" options={options} />, pickOption('Lagos')],
  ['Combobox clear', <Combobox aria-label="X" options={options} defaultValue="at" />, press('button', 'Clear')],
  ['Combobox multiple', <Combobox multiple aria-label="X" options={options} />, pickOption('Lagos')],
  ['Select', <Select aria-label="X" options={options} />, async (user) => user.selectOptions(screen.getByRole('combobox'), 'ng')],
  ['NumberInput', <NumberInput aria-label="X" defaultValue={1} />, press('button', 'Increase')],
  ['CheckboxList', <CheckboxList aria-label="X" options={options} />, press('checkbox', 'Lagos')],
  ['ToggleChipGroup', <ToggleChipGroup aria-label="X" options={['Tag']} />, press('button', 'Tag')],
  ['SegmentedControl', <SegmentedControl aria-label="X" options={options} />, press('button', 'Lagos')],
  ['RadioGroup', <RadioGroup aria-label="X" options={options} />, press('radio', 'Lagos')],
  ['TileGroup', <TileGroup aria-label="X" options={[{ value: 'a', title: 'Pro' }]} />, press('radio', 'Pro')],
  ['Rating', <Rating aria-label="X" />, async (user) => user.click(screen.getAllByRole('radio')[2]!)],
  ['Switch', <Switch aria-label="X" />, press('switch', 'X')],
  ['ColorPicker', <ColorPicker value="#ffffff" onValueChange={() => {}} />, async (user) => user.click(screen.getAllByRole('button')[0]!)],
  ['RecurrenceField', <Recurrence />, async (user) => user.click(screen.getAllByRole('button')[0]!)],
  ['SocialLinksInput remove', <Links />, press('button', /remove/i)],
  ['DatePicker', <DatePicker aria-label="X" />, async (user) => {
    await user.click(screen.getByRole('button'))
    await user.click((await screen.findAllByRole('button', { name: /15/ }))[0]!)
  }],
  ['DateRangePicker', <DateRangePicker aria-label="X" />, async (user) => {
    await user.click(screen.getByRole('button'))
    await user.click((await screen.findAllByRole('button', { name: /15/ }))[0]!)
  }],
  ['DateTimeInput', <DateTimeInput aria-label="X" />, async (user) => {
    await user.click(screen.getAllByRole('button')[0]!)
    await user.click((await screen.findAllByRole('button', { name: /15/ }))[0]!)
  }],
  ['MultiSelectFilter preset', <MultiSelectFilter label="X" options={options} presets={[{ label: 'All cities', value: ['at', 'ng'] }]} />, async (user) => {
    await user.click(screen.getByRole('button', { name: 'X' }))
    await user.click(await screen.findByRole('button', { name: 'All cities' }))
  }],
  ['SortableList', <SortableList aria-label="X" defaultValue={[{ id: 'a' }, { id: 'b' }]} itemLabel={(i) => i.id} renderItem={(i) => <span>{i.id}</span>} />, press('button', 'Move a down')],
]

describe('Form counts a pick as an edit, with or without a name', () => {
  it.each(controls)('%s', async (_name, control, act) => {
    const user = userEvent.setup()
    const onDirtyChange = vi.fn()
    render(<Form onSubmit={() => {}} onDirtyChange={onDirtyChange}>{control}</Form>)
    expect(onDirtyChange).not.toHaveBeenCalled()
    await act(user)
    await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(true))
  })

  it.each([
    ['SearchSelect', <SearchSelect options={options} />],
    ['Combobox', <Combobox options={options} />],
  ])('%s: a pick clears the field error', async (_name, control) => {
    const user = userEvent.setup()
    const schema = { '~standard': { validate: () => ({ issues: [{ message: 'Pick a city', path: ['city'] }] }) } }
    render(<Form schema={schema} onSubmit={() => {}}><Field label="X" name="city">{control}</Field><FormSubmit>Save</FormSubmit></Form>)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Pick a city')).toBeInTheDocument()
    await pickOption('Lagos')(user)
    await waitFor(() => expect(screen.queryByText('Pick a city')).not.toBeInTheDocument())
  })

  it('a value the app sets itself is not an edit', async () => {
    const onDirtyChange = vi.fn()
    const view = (value: string | null) => <Form onSubmit={() => {}} onDirtyChange={onDirtyChange}><SearchSelect aria-label="X" options={options} value={value} /></Form>
    const { rerender } = render(view(null))
    rerender(view('at'))
    expect(onDirtyChange).not.toHaveBeenCalled()
  })

  it('FormDialog asks before discarding a pick', async () => {
    const user = userEvent.setup()
    render(<FormDialog open title="New" onSubmit={() => {}}><SearchSelect aria-label="X" options={options} /></FormDialog>)
    await pickOption('Lagos')(user)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument()
  })
})
