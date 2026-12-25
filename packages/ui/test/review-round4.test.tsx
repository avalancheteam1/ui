import { fireEvent, render, screen, waitFor, act, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { expect, test, vi } from 'vitest'
import { CommandPalette } from '../src/command-palette'
import { AsyncSearchSelect } from '../src/async-search-select'
import { LineChart } from '../src/chart'
import { CheckboxList } from '../src/checkbox-list'
import { CommentThread } from '../src/comment-thread'
import { DataTable } from '../src/data-table'
import { Field } from '../src/field'
import { FileUpload } from '../src/file-upload'
import { Form } from '../src/form'
import { InlineEdit } from '../src/inline-edit'
import { MonthPicker } from '../src/month-picker'
import { NotificationBell } from '../src/notification-bell'
import { DatePicker } from '../src/date-picker'
import { DateTimeInput } from '../src/date-time-input'
import { MultiSelectFilter } from '../src/multi-select-filter'
import { NumberInput } from '../src/number-input'
import { Poll } from '../src/poll'
import { Rating } from '../src/rating'
import { RecurrenceField } from '../src/recurrence-field'
import { SecretLinkField } from '../src/secret-link-field'
import { TileGroup } from '../src/tile-group'
import { ToggleChipGroup } from '../src/toggle-chip-group'

const form = () => document.querySelector('form')!
const data = (n: string) => new FormData(form()).getAll(n)
const dupIds = () => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i) }
const opts = Array.from({ length: 9 }, (_, i) => ({ value: `v${i}`, label: `Label ${i}` }))

test('MonthPicker in Field submits once', () => {
  render(<form><Field label="Start" name="m"><MonthPicker defaultValue="2026-03" /></Field></form>)
  expect(data('m')).toEqual(['2026-03'])
})
test('MonthPicker in Field unique ids', () => {
  render(<Field label="Start" name="m"><MonthPicker defaultValue="2026-03" /></Field>)
  expect(dupIds()).toEqual([])
})
test('MonthPicker follows an outside reset after partial typing', () => {
  function T() { const [v, s] = useState('2026-03'); return <><MonthPicker aria-label="x" value={v} onValueChange={s} /><button onClick={() => s('2025-01')}>reset</button></> }
  render(<T />)
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '20' } })
  fireEvent.click(screen.getByText('reset'))
  expect((screen.getByRole('spinbutton') as HTMLInputElement).value).toBe('2025')
})
test('FileUpload rejected pick does not re-emit', () => {
  const on = vi.fn()
  const { container } = render(<FileUpload variant="button" accept=".csv" onValueChange={on} aria-label="Import" />)
  const input = container.querySelector('input')!
  const pick = (n: string) => fireEvent.change(input, { target: { files: [new File(['a'], n)] } })
  pick('good.csv'); expect(on).toHaveBeenCalledTimes(1)
  pick('bad.pdf'); expect(on).toHaveBeenCalledTimes(1)
})
test('AsyncSearchSelect late selectedOption', async () => {
  const load = async () => []
  const { rerender } = render(<AsyncSearchSelect aria-label="m" loadOptions={load} value={null} />)
  await act(async () => {})
  rerender(<AsyncSearchSelect aria-label="m" loadOptions={load} value="u1" selectedOption={{ value: 'u1', label: 'Ada' }} />)
  expect(screen.getByRole('combobox').textContent).toContain('Ada')
})
test('CommentThread edit moves focus into editor', async () => {
  render(<CommentThread comments={[{ id: '1', author: { name: 'A' }, body: 'hi', text: 'hi', createdAt: new Date(), canEdit: true }]} onReply={async () => {}} onEdit={async () => {}} />)
  await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
  expect(document.activeElement).not.toBe(document.body)
})
test('CommentThread failed delete is shown', async () => {
  render(<CommentThread canPost={false} comments={[{ id: '1', author: { name: 'A' }, body: 'hi', createdAt: new Date(), canDelete: true }]} onReply={async () => {}} onDelete={async () => { throw new Error('nope') }} />)
  await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
  const b = await screen.findAllByRole('button', { name: 'Delete' })
  await userEvent.click(b.at(-1)!)
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete')
})
test('portal input does not dirty outer Form', () => {
  const dirty = vi.fn()
  render(<Form onSubmit={() => {}} onDirtyChange={dirty}><input name="a" />{createPortal(<form><input aria-label="inner" /></form>, document.body)}</Form>)
  fireEvent.input(screen.getByLabelText('inner'), { target: { value: 'x' } })
  expect(dirty).not.toHaveBeenCalled()
})
test('nested form reset keeps outer dirty', () => {
  const dirty = vi.fn()
  render(<Form onSubmit={() => {}} onDirtyChange={dirty}><input aria-label="a" />{createPortal(<form data-testid="in" />, document.body)}</Form>)
  fireEvent.input(screen.getByLabelText('a'), { target: { value: 'x' } })
  fireEvent.reset(screen.getByTestId('in'))
  expect(dirty).toHaveBeenLastCalledWith(true)
})
test('Poll in Field: error reaches the group', () => {
  render(<Field label="Q" error="Pick one" name="p"><Poll legend="Q" options={[{ id: 'a', label: 'A' }]} /></Field>)
  expect(screen.getByRole('group').getAttribute('aria-describedby')).toBeTruthy()
})
test('unnamed Poll adds nothing to the form', () => {
  render(<form><Poll legend="Q" defaultValue="a" options={[{ id: 'a', label: 'A' }]} /></form>)
  expect([...new FormData(form()).keys()]).toEqual([])
})
test('RecurrenceField in Field unique ids', () => {
  render(<Field label="Repeat"><RecurrenceField value="FREQ=MONTHLY;INTERVAL=1;COUNT=2" onValueChange={() => {}} /></Field>)
  expect(dupIds()).toEqual([])
})
test('chart table shows a gap, not 0', () => {
  render(<LineChart aria-label="c" xKey="x" data={[{ x: 'a', v: null as unknown as number }]} series={[{ key: 'v', label: 'V' }]} />)
  expect(document.querySelector('tbody td')!.textContent).not.toBe('0')
})
test('TileGroup multiple submits', () => {
  render(<form><TileGroup multiple name="t" aria-label="t" defaultValue={['a']} options={[{ value: 'a', title: 'A' }]} /></form>)
  expect(data('t')).toEqual(['a'])
})
test('InlineEdit returns focus after save', async () => {
  render(<InlineEdit label="Name" value="x" onSave={() => {}} />)
  await userEvent.click(screen.getByRole('button'))
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
  expect(document.activeElement).not.toBe(document.body)
})
test('CheckboxList keeps filtered selections in the form', () => {
  render(<form><CheckboxList aria-label="l" name="c" options={opts} defaultValue={['v0', 'v1']} /></form>)
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Label 1' } })
  expect(data('c')).toEqual(['v0', 'v1'])
})
test('CheckboxList search text is not submitted in a Field', () => {
  render(<form><Field label="l" name="c"><CheckboxList options={opts} defaultValue={['v0']} /></Field></form>)
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Label' } })
  expect(data('c')).toEqual(['v0'])
})
test('bell: unread is named for screen readers', async () => {
  render(<NotificationBell open items={[{ id: '1', title: 'T', at: new Date(), read: false }]} />)
  expect(screen.getByRole('button', { name: /^(?!.*\(1\)).*T/ }).textContent).toMatch(/unread/i)
})
test('DataTable survives a null stored layout', () => {
  localStorage.setItem('t1-table-layout:k', 'null')
  expect(() => render(<DataTable layoutKey="k" columns={[{ key: 'n', label: 'N' }]} data={[{ n: 1 }]} />)).not.toThrow()
})
test('failed regenerate shows its error inside the dialog', async () => {
  render(<SecretLinkField url="https://x.test/s" onCreate={async () => {}} onRegenerate={async () => { throw new Error('nope') }} onDisable={async () => {}} />)
  await userEvent.click(screen.getByRole('button', { name: 'Regenerate' }))
  const dialog = await screen.findByRole('alertdialog')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Regenerate' }))
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('Something went wrong')
})
test('CommandPalette scrolls the highlighted item into view', async () => {
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  render(<CommandPalette open items={opts.map((o) => ({ id: o.value, label: o.label, onSelect: () => {} }))} />)
  await userEvent.type(await screen.findByRole('combobox'), '{ArrowDown}')
  delete (Element.prototype as Partial<Element>).scrollIntoView
  expect((scroll.mock.contexts[0] as HTMLElement).textContent).toBe('Label 1')
})
test('CommentThread keeps a reply whose parent is missing, and Cancel returns the focus to Edit', async () => {
  render(<CommentThread canPost={false} comments={[{ id: '2', parentId: 'gone', author: { name: 'A' }, body: 'orphan', text: 'orphan', createdAt: new Date(), canEdit: true }]} onReply={async () => {}} onEdit={async () => {}} />)
  expect(screen.getByText('orphan')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
  expect(screen.getByRole('textbox')).toHaveFocus()
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus()
})
test('InlineEdit gives the focus back to the input after a failed save', async () => {
  render(<InlineEdit label="Name" value="x" onSave={async () => 'Taken'} />)
  await userEvent.click(screen.getByRole('button'))
  await userEvent.keyboard('y{Enter}')
  await screen.findByText('Taken')
  expect(screen.getByRole('textbox')).toHaveFocus()
})
test('typing a year digit by digit commits no year below 1000 and keeps the typed text', async () => {
  const on = vi.fn()
  render(<DatePicker aria-label="Day" value={new Date(2026, 0, 5)} min={new Date(2020, 0, 1)} onValueChange={on} />)
  await userEvent.click(screen.getByRole('button', { name: /Day/ }))
  const input = document.querySelector<HTMLInputElement>('input[type=date]')!
  fireEvent.change(input, { target: { value: '0002-01-05' } })
  expect(on).not.toHaveBeenCalled()
  expect(input.value).toBe('0002-01-05')
  fireEvent.change(input, { target: { value: '2025-01-05' } })
  expect(on).toHaveBeenCalledTimes(1)
  expect(input.value).toBe('2026-01-05')
})

// Guard: a control built from other controls must hide the Field from them (FieldReset), or they all take its id and name.
test.each<[string, ReactElement, string[]]>([
  ['CheckboxList', <CheckboxList options={opts} defaultValue={['v0']} />, ['v0']],
  ['DatePicker', <DatePicker defaultValue={new Date(2026, 0, 5)} />, ['2026-01-05']],
  ['DateTimeInput', <DateTimeInput />, ['']],
  ['MonthPicker', <MonthPicker defaultValue="2026-03" />, ['2026-03']],
  ['MultiSelectFilter', <MultiSelectFilter label="L" options={opts} defaultValue={['v0', 'v1']} />, ['v0', 'v1']],
  ['NumberInput', <NumberInput defaultValue={4} />, ['4']],
  ['Poll', <Poll legend="Q" defaultValue="a" options={[{ id: 'a', label: 'A' }]} />, ['a']],
  ['Rating', <Rating defaultValue={3} />, ['3']],
  ['RecurrenceField', <RecurrenceField value="FREQ=WEEKLY;INTERVAL=2;COUNT=3" onValueChange={() => {}} />, ['FREQ=WEEKLY;INTERVAL=2;COUNT=3']],
  ['TileGroup', <TileGroup defaultValue="a" options={[{ value: 'a', title: 'A' }]} />, ['a']],
  ['TileGroup multiple', <TileGroup multiple defaultValue={['a']} options={[{ value: 'a', title: 'A' }]} />, ['a']],
  ['ToggleChipGroup', <ToggleChipGroup options={['a', 'b']} defaultValue={['b']} />, ['b']],
])('%s in a Field submits its value once, under one id', (_name, control, expected) => {
  render(<form><Field label="L" name="f">{control}</Field></form>)
  expect(data('f')).toEqual(expected)
  expect(dupIds()).toEqual([])
})
