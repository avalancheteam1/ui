import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { Checkbox } from '../src/checkbox'
import { CommentThread } from '../src/comment-thread'
import { ConfirmDialog } from '../src/confirm-dialog'
import { CopyField } from '../src/copy-field'
import { CountrySelect } from '../src/country-select'
import { DatePicker } from '../src/date-picker'
import { DateRangePicker } from '../src/date-range-picker'
import { LabelsProvider } from '../src/labels'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../src/menu'
import { DataTable } from '../src/data-table'
import { DateTile } from '../src/date-tile'
import { DetailItem, DetailList } from '../src/detail-list'
import { Field } from '../src/field'
import { Form } from '../src/form'
import { KanbanBoard } from '../src/kanban-board'
import { MonthCalendar } from '../src/month-calendar'
import { NotificationBell } from '../src/notification-bell'
import { RecurrenceField, summarizeRRule } from '../src/recurrence-field'
import { Switch } from '../src/switch'
import { Timeline } from '../src/timeline'
import { ToggleChipGroup } from '../src/toggle-chip-group'
import { WorldMap } from '../src/world-map'

describe('DetailList', () => {
  it('puts className, ref and rest props on the dl itself, with no wrapper and no container query for grid', () => {
    const { container } = render(
      <DetailList layout="grid" className="max-w-xl [&>div]:p-1" data-x="1">
        <DetailItem label="A">1</DetailItem>
      </DetailList>,
    )
    const dl = container.firstElementChild!
    expect(dl.tagName).toBe('DL')
    expect(dl).toHaveClass('max-w-xl', 'gap-x-6')
    expect(dl).toHaveAttribute('data-x', '1')
    expect(dl.className).toContain('auto-fill')
    expect(dl.className).not.toContain('@container')
    expect(dl.firstElementChild!.tagName).toBe('DIV')
  })
  it('rows layout queries the dl as container', () => {
    const { container } = render(<DetailList items={[{ label: 'A', value: '1' }]} />)
    expect(container.firstElementChild).toHaveClass('@container', 'divide-y')
  })
})

describe('MonthCalendar', () => {
  it('names a day with its number of events', () => {
    render(<MonthCalendar defaultMonth={new Date(2024, 2, 1)} locale="en-US" events={[{ id: '1', date: new Date(2024, 2, 5), label: 'X' }, { id: '2', date: new Date(2024, 2, 5), label: 'Y' }]} />)
    expect(screen.getByRole('button', { name: 'Tuesday, March 5, 2024, 2 events' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Wednesday, March 6, 2024' })).toBeTruthy()
  })
  it('survives an event with an invalid date', () => {
    render(<MonthCalendar defaultMonth={new Date(2024, 2, 1)} locale="en-US" events={[{ id: '1', date: new Date('nope'), label: 'X' }, { id: '2', date: new Date(2024, 2, 5), label: 'Y' }]} />)
    expect(screen.getByRole('button', { name: 'Tuesday, March 5, 2024, 1 event' })).toBeTruthy()
  })
  it('survives an invalid month and defaultMonth', () => {
    render(<MonthCalendar month={new Date('nope')} events={[]} />)
    expect(screen.getByRole('grid')).toBeTruthy()
    render(<MonthCalendar events={[]} defaultMonth={new Date('nope')} selectedDate={new Date('nope')} />)
    expect(screen.getAllByRole('grid')).toHaveLength(2)
  })
  it('describes a day with its event titles (reachable when the chips are hidden on phones)', () => {
    render(<MonthCalendar defaultMonth={new Date(2024, 2, 1)} locale="en-US" events={[{ id: '1', date: new Date(2024, 2, 5), label: 'Yoga' }, { id: '2', date: new Date(2024, 2, 5), label: 'Pilates' }]} />)
    expect(screen.getByRole('button', { name: /March 5, 2024, 2 events/ })).toHaveAccessibleDescription('Yoga, Pilates')
  })
})

describe('WorldMap pinOnClick', () => {
  it('pins the tooltip when a country is chosen in the keyboard select, without onSelect', async () => {
    render(<WorldMap values={{ AT: 3, FR: 1 }} pinOnClick renderTooltip={(code) => <a href="/x">{`Open ${code}`}</a>} />)
    await userEvent.selectOptions(screen.getByRole('combobox'), 'AT')
    expect(screen.getByRole('dialog', { name: 'Austria' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open AT' })).toBeTruthy()
  })
})

describe('KanbanBoard keyboard', () => {
  it('cancels the pick-up when focus moves to another card, so Space there moves nothing', async () => {
    const onMove = vi.fn()
    const columns = [{ id: 'a', title: 'Todo' }, { id: 'b', title: 'Done' }]
    const items = [{ id: '1', columnId: 'a', t: 'One' }, { id: '2', columnId: 'a', t: 'Two' }]
    render(<KanbanBoard columns={columns} items={items} renderCard={(i) => i.t} onMove={onMove} />)
    screen.getByText('One').focus()
    await userEvent.keyboard(' {ArrowRight}')
    screen.getByText('Two').focus()
    await userEvent.keyboard(' ')
    expect(onMove).not.toHaveBeenCalled()
  })
})

describe('RecurrenceField', () => {
  it('lets the interval be cleared and retyped, and the end date be cleared', async () => {
    const onValueChange = vi.fn()
    render(<RecurrenceField value="FREQ=DAILY;INTERVAL=1;UNTIL=20250101" onValueChange={onValueChange} />)
    const interval = screen.getByLabelText('Repeat every')
    await userEvent.clear(interval)
    expect(interval).toHaveValue(null)
    await userEvent.type(interval, '5')
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=DAILY;INTERVAL=5;UNTIL=20250101')
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '' } })
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=DAILY;INTERVAL=1')
  })
  it('builds the summary from labels', () => {
    expect(summarizeRRule('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO', 'en-US')).toBe('Every 2 weeks on Mon')
    const labels = { none: 'Keine', summary: (r: { interval: number }) => `alle ${r.interval}` }
    expect(summarizeRRule('FREQ=DAILY;INTERVAL=3', 'en-US', labels)).toBe('alle 3')
    expect(summarizeRRule(null, 'en-US', labels)).toBe('Keine')
  })
})

describe('invalid dates', () => {
  it('Timeline, DateTile and NotificationBell render instead of throwing', async () => {
    const bad = new Date('nope')
    render(<Timeline items={[{ id: '1', title: 'T', at: bad }]} />)
    expect(screen.getByText('T')).toBeTruthy()
    expect(document.querySelector('time')).not.toHaveAttribute('datetime')
    render(<DateTile date={bad} />)
    render(<NotificationBell items={[{ id: '1', title: 'N', at: bad, read: false }]} />)
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }))
    expect(screen.getByText('N')).toBeTruthy()
  })
})

describe('DataTable row click', () => {
  it('ignores clicks that start inside a button in a cell', async () => {
    const onRowClick = vi.fn()
    const inner = vi.fn()
    render(
      <DataTable
        columns={[{ key: 'name', label: 'Name', render: (r: { id: string }) => <button onClick={inner}>Act {r.id}</button> }]}
        data={[{ id: 'a', name: 'A' }]}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Act a' }))
    expect(inner).toHaveBeenCalled()
    expect(onRowClick).not.toHaveBeenCalled()
    await userEvent.click(screen.getAllByRole('cell')[0]!)
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })
})

describe('Form', () => {
  it('runs onSubmit once while a submit is pending, and clears dirty on reset', async () => {
    let release!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((r) => (release = r)))
    const onDirtyChange = vi.fn()
    render(
      <Form onSubmit={onSubmit} onDirtyChange={onDirtyChange} aria-label="f">
        <input aria-label="x" name="x" />
        <button type="reset">Reset</button>
      </Form>,
    )
    await userEvent.type(screen.getByLabelText('x'), 'a{Enter}{Enter}')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    release()
    await userEvent.type(screen.getByLabelText('x'), 'b')
    expect(onDirtyChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(onDirtyChange).toHaveBeenLastCalledWith(false)
  })

  it('dispatches input when the list empties', async () => {
    const onDirtyChange = vi.fn()
    function Harness() {
      return (
        <Form onSubmit={vi.fn()} onDirtyChange={onDirtyChange}>
          <ToggleChipGroup aria-label="Tags" name="tags" options={['a']} defaultValue={['a']} />
        </Form>
      )
    }
    render(<Harness />)
    const seen: string[] = []
    document.querySelector('form')!.addEventListener('input', (e) => seen.push((e.target as HTMLInputElement).name))
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    // The emptied list still fires `input` (from the disabled anchor), so Form sees the change.
    expect(seen).toContain('tags')
    expect(onDirtyChange).toHaveBeenCalledWith(true)
    const anchor = document.querySelector('input[name="tags"]') as HTMLInputElement
    expect(anchor.disabled).toBe(true)
    expect(new FormData(document.querySelector('form')!).getAll('tags')).toEqual([])
  })
})

describe('Checkbox and Switch with a label inside a Field', () => {
  it.each([
    ['Checkbox', (p: object) => <Checkbox label="Accept" {...p} />, 'checkbox'],
    ['Switch', (p: object) => <Switch label="Accept" {...p} />, 'switch'],
  ])('%s keeps description, invalid, required and disabled but its own name', (_n, make, role) => {
    render(
      <Field label="Terms" description="Read first" error="Required" required disabled>
        {make({})}
      </Field>,
    )
    const control = screen.getByRole(role)
    expect(control).toHaveAccessibleName('Accept')
    expect(control).toHaveAccessibleDescription(/Read first/)
    expect(control).toHaveAttribute('aria-invalid', 'true')
    expect(control).toHaveAttribute('aria-required', 'true')
    expect(control).toHaveAttribute('data-disabled')
    // Dimmed once: by the wrapper, not also by the box.
    expect(control.className).not.toContain('data-disabled:opacity-50')
  })
})

describe('labels that are only forwarded', () => {
  it("CopyField takes a provider's copyButton.copied", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    render(
      <LabelsProvider labels={{ copyButton: { copied: 'Kopiert' } }}>
        <CopyField label="Link" value="x" writeText={writeText} />
      </LabelsProvider>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(await screen.findByText('Kopiert')).toBeTruthy()
  })
  it("ConfirmDialog: labels.close wins over the provider's dialog.close, an unset one lets it through", async () => {
    const ui = (labels?: { close?: string }) => (
      <LabelsProvider labels={{ dialog: { close: 'Schliessen' } }}>
        <ConfirmDialog title="T" onConfirm={() => {}} trigger={<button>Open</button>} labels={labels} />
      </LabelsProvider>
    )
    const { unmount } = render(ui({ close: 'Close' }))
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
    unmount()
    render(ui())
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Schliessen' })).toBeTruthy()
  })
})

describe('RecurrenceField end mode', () => {
  function Harness({ initial }: { initial: string | null }) {
    const [v, setV] = useState<string | null>(initial)
    return (
      <>
        <RecurrenceField value={v} onValueChange={setV} />
        <button onClick={() => setV('FREQ=DAILY;INTERVAL=2')}>outside</button>
      </>
    )
  }
  it('keeps the date input after clearing a loaded UNTIL, and drops it on an outside change', async () => {
    render(<Harness initial="FREQ=DAILY;INTERVAL=1;UNTIL=20250101" />)
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '' } })
    expect(screen.getByLabelText('End date')).toBeTruthy()
    expect(screen.getByLabelText('Ends')).toHaveValue('until')
    await userEvent.click(screen.getByRole('button', { name: 'outside' }))
    expect(screen.getByLabelText('Ends')).toHaveValue('never')
    expect(screen.queryByLabelText('End date')).toBeNull()
  })
  it('names each end option with one label', () => {
    render(<RecurrenceField value="FREQ=DAILY;INTERVAL=1" onValueChange={() => {}} />)
    expect(screen.getByRole('option', { name: 'Ends: On date' })).toBeTruthy()
  })
  it('restores the committed number on blur and clamps On day to 31', async () => {
    const onValueChange = vi.fn()
    render(<RecurrenceField value="FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=5" onValueChange={onValueChange} />)
    const every = screen.getByLabelText('Repeat every')
    await userEvent.clear(every)
    await userEvent.tab()
    expect(every).toHaveValue(3)
    await userEvent.clear(screen.getByLabelText('On day'))
    await userEvent.type(screen.getByLabelText('On day'), '45')
    expect(onValueChange).toHaveBeenLastCalledWith(expect.stringContaining('BYMONTHDAY=31'))
  })
})

describe('DataTable row click with a menu in a cell', () => {
  it('ignores a click on a portalled menu item', async () => {
    const onRowClick = vi.fn()
    const act = vi.fn()
    render(
      <DataTable
        columns={[
          {
            key: 'name',
            label: 'Name',
            render: () => (
              <Menu>
                <MenuTrigger>Actions</MenuTrigger>
                <MenuContent>
                  <MenuItem onClick={act}>Edit</MenuItem>
                </MenuContent>
              </Menu>
            ),
          },
        ]}
        data={[{ id: 'a', name: 'A' }]}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    expect(act).toHaveBeenCalled()
    expect(onRowClick).not.toHaveBeenCalled()
  })
})

describe('WorldMap pinOnClick without values', () => {
  it('lists every country, follows the pinned one, and Tab reaches the card', async () => {
    render(<WorldMap pinOnClick renderTooltip={(code) => <a href="/x">{`Open ${code}`}</a>} />)
    const select = screen.getByRole('combobox')
    expect(select.querySelectorAll('option').length).toBeGreaterThan(100)
    await userEvent.selectOptions(select, 'AT')
    expect(select).toHaveValue('AT')
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Open AT' })).toHaveFocus()
  })
})

describe('KanbanBoard self-drop', () => {
  it('does not move the card and prevents the default drop', () => {
    const onMove = vi.fn()
    render(<KanbanBoard columns={[{ id: 'a', title: 'Todo' }]} items={[{ id: '1', columnId: 'a', t: 'One' }]} renderCard={(i) => i.t} onMove={onMove} />)
    const card = screen.getByText('One').closest('[draggable="true"]') ?? screen.getByText('One')
    fireEvent.dragStart(card, { dataTransfer: { setData() {}, effectAllowed: '' } })
    const notPrevented = fireEvent.drop(card)
    expect(notPrevented).toBe(false)
    expect(onMove).not.toHaveBeenCalled()
  })
})

describe('invalid data does not crash', () => {
  it('CountrySelect with a malformed locale', () => {
    render(<CountrySelect locale="en_US" aria-label="Country" />)
    expect(screen.getByRole('combobox')).toBeTruthy()
  })
  it('DatePicker and DateRangePicker open with an invalid value', async () => {
    const bad = new Date('nope')
    const { unmount } = render(<DatePicker value={bad} aria-label="Day" />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('grid')).toBeTruthy()
    unmount()
    render(<DateRangePicker value={{ from: bad, to: bad }} aria-label="Range" />)
    await userEvent.click(screen.getByRole('button', { name: /Range/ }))
    expect(screen.getByRole('grid')).toBeTruthy()
  })
  it('DateTile is not an unnamed image', () => {
    render(<DateTile date={new Date('nope')} data-testid="t" />)
    expect(screen.getByTestId('t')).not.toHaveAttribute('role')
  })
  it('CommentThread shows no "now" or "Invalid Date" for an invalid date', () => {
    render(<CommentThread comments={[{ id: '1', author: { name: 'A' }, body: 'hi', createdAt: new Date('nope') }]} onReply={async () => {}} />)
    const time = document.querySelector('time')!
    expect(time).not.toHaveAttribute('title')
    expect(time.textContent).toBe('')
  })
  it('Timeline does not call a custom formatAt with an invalid date', () => {
    const formatAt = vi.fn(() => 'x')
    render(<Timeline items={[{ id: '1', title: 'T', at: new Date('nope') }]} formatAt={formatAt} />)
    expect(formatAt).not.toHaveBeenCalled()
  })
})

describe('Form reset', () => {
  const schema = { '~standard': { version: 1, vendor: 't', validate: () => ({ issues: [{ message: 'Required', path: ['x'] }] }) } }
  it('clears validation errors, unless the reset is cancelled', async () => {
    const onReset = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    const { rerender } = render(
      <Form onSubmit={vi.fn()} schema={schema as never} aria-label="f">
        <Field label="X" name="x"><input /></Field>
        <button type="submit">Go</button>
        <button type="reset">Reset</button>
      </Form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    rerender(
      <Form onSubmit={vi.fn()} schema={schema as never} onReset={onReset} aria-label="f">
        <Field label="X" name="x"><input /></Field>
        <button type="submit">Go</button>
        <button type="reset">Reset</button>
      </Form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})
