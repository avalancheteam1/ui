import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Camera } from 'lucide-react'
import userEvent from '@testing-library/user-event'
import { useEffect, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Badge } from '../src/badge'
import { Button } from '../src/button'
import { Combobox } from '../src/combobox'
import { CommandPalette } from '../src/command-palette'
import { CommentThread } from '../src/comment-thread'
import { ConfirmDialog } from '../src/confirm-dialog'
import { DataTable } from '../src/data-table'
import { DatePicker } from '../src/date-picker'
import { Dialog } from '../src/dialog'
import { Field } from '../src/field'
import { Form } from '../src/form'
import { FormDialog } from '../src/form-dialog'
import { Heading } from '../src/heading'
import { IconButton } from '../src/icon-button'
import { IconPicker } from '../src/icon-picker'
import { InlineEdit } from '../src/inline-edit'
import { Input } from '../src/input'
import { KanbanBoard } from '../src/kanban-board'
import { ListState } from '../src/list-state'
import { ModalFooter } from '../src/modal-footer'
import { Pagination } from '../src/pagination'
import { SocialHandleInput } from '../src/social-handle-input'
import { SortableList } from '../src/sortable-list'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const options = [{ value: 'a', label: 'Ada' }, { value: 'b', label: 'Bob' }, { value: 'c', label: 'Cleo' }]

describe('InlineEdit', () => {
  it('opens on a click on the value or the placeholder, but not on a link in it', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<InlineEdit label="Name" value="Old" onSave={() => {}} />)
    await user.click(screen.getByText('Old'))
    expect(screen.getByRole('textbox')).toHaveFocus()
    await user.keyboard('{Escape}')
    rerender(<InlineEdit label="Name" value="" placeholder="Add a name" onSave={() => {}} />)
    await user.click(screen.getByText('Add a name'))
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    rerender(<InlineEdit label="Name" value="x" display={() => <a href="#x">site</a>} onSave={() => {}} />)
    await user.click(screen.getByRole('link'))
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('does not call onSave for an unchanged value, and says how a multiline text is saved', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit label="Notes" value="Old" multiline onSave={onSave} />)
    await user.click(button('Edit Notes'))
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Ctrl/Cmd+Enter to save')
    await user.click(button('Save'))
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('keeps the focus in the input while Cancel is pressed, so saveOnBlur does not save in Safari', async () => {
    const user = userEvent.setup()
    render(<InlineEdit label="Name" value="Old" saveOnBlur onSave={() => {}} />)
    await user.click(button('Edit Name'))
    // false: default prevented, which is what keeps the focus where it is.
    expect(fireEvent.mouseDown(button('Cancel'))).toBe(false)
  })
})

describe('Dialog busy and onDiscard', () => {
  it('cannot be closed while busy', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Dialog open busy dirty title="Edit" onOpenChange={onOpenChange}>
        <ModalFooter onCancel={() => onOpenChange('cancel')} />
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    await user.click(button('Cancel'))
    expect(button('Close')).toBeDisabled()
    expect(screen.queryByText('Discard changes?')).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it.each([
    ['Dialog', (p: object) => <Dialog open dirty title="Edit" {...p} />],
    ['FormDialog', (p: object) => <FormDialog open dirty title="Edit" onSubmit={() => {}} {...p} />],
  ])('%s calls onDiscard only when the user confirms, before it closes', async (_, ui) => {
    const user = userEvent.setup()
    const calls: string[] = []
    render(ui({ onDiscard: () => calls.push('discard'), onOpenChange: () => calls.push('close') }))
    await user.keyboard('{Escape}')
    await user.click(await screen.findByRole('button', { name: 'Keep editing' }))
    expect(calls).toEqual([])
    await user.keyboard('{Escape}')
    await user.click(await screen.findByRole('button', { name: 'Discard' }))
    expect(calls).toEqual(['discard', 'close'])
  })

  it('FormDialog closes after a save even when the form was touched meanwhile, and gives the focus back after a failure', async () => {
    const user = userEvent.setup()
    let fail!: (e: Error) => void
    render(
      <FormDialog defaultOpen title="New" onSubmit={() => new Promise((_, reject) => { fail = reject })}>
        <Field label="Name" name="name"><Input /></Field>
      </FormDialog>,
    )
    const input = screen.getByRole('textbox')
    await user.type(input, 'A{Enter}')
    // What a browser does with the focus inside an element that turns inert.
    act(() => input.blur())
    await act(async () => fail(new Error('Taken')))
    expect(await screen.findByRole('alert')).toHaveTextContent('Taken')
    expect(input).toHaveFocus()
  })
})

describe('ConfirmDialog errors', () => {
  it('shows an error passed in, and clears nothing else', async () => {
    const user = userEvent.setup()
    function Subject() {
      const [error, setError] = useState('')
      return <ConfirmDialog defaultOpen title="Delete?" error={error} onError={() => setError('In use')} onConfirm={() => Promise.reject(new Error('409'))} />
    }
    render(<Subject />)
    await user.click(await screen.findByRole('button', { name: 'Confirm' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('In use')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })
})

describe('KanbanBoard', () => {
  const columns = [{ id: 'a', title: 'Open', color: '#123456' }]
  const items = [{ id: '1', columnId: 'a' }]
  it('offers moveTargets that are not on the board and uses the column colour', async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    const { container } = render(<KanbanBoard columns={columns} items={items} moveTargets={[{ id: 'won', title: 'Won' }]} renderCard={() => 'Deal'} onMove={onMove} />)
    expect(container.querySelector('[style*="background-color"]')).toHaveStyle({ backgroundColor: '#123456' })
    await user.click(button('Move to…'))
    await user.click(await screen.findByRole('menuitem', { name: 'Won' }))
    expect(onMove).toHaveBeenCalledWith('1', 'won', 0)
    expect(screen.getByText('Dropped. Won, position 1 of 1')).toBeInTheDocument()
  })
})

describe('DataTable', () => {
  const columns = [{ key: 'name', label: 'Name' }, { key: 'city', label: 'City', hideBelow: 'md' as const }]
  it('a click on a column edge does not freeze the widths', () => {
    render(<DataTable columns={columns} data={[{ name: 'Ada' }]} layoutKey="edge" />)
    const edge = screen.getAllByRole('separator')[0]!
    fireEvent.pointerDown(edge)
    fireEvent(edge, new Event('lostpointercapture'))
    expect(screen.getByRole('table')).not.toHaveClass('table-fixed')
    expect(localStorage.getItem('edge') ?? '').not.toContain('widths')
  })

  it('manual mode goes to the last page when the page is past the end', () => {
    const onPageChange = vi.fn()
    const table = (loading: boolean) => <DataTable manual columns={columns} data={[]} totalRows={15} pageSize={10} page={5} loading={loading} onPageChange={onPageChange} />
    const { rerender } = render(table(true))
    expect(onPageChange).not.toHaveBeenCalled()
    rerender(table(false))
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  it('the skeleton hides the same columns as the rows, and a sticky header has a background', () => {
    const { container } = render(<DataTable columns={columns} data={[]} loading stickyHeader pageSize={1} />)
    expect(container.querySelectorAll('tbody td')[1]!.className).toContain('max-md:hidden')
    expect(container.querySelector('thead tr')).toHaveClass('bg-surface')
  })
})

describe('focus is not lost', () => {
  it('on the pagination button that reaches the end', async () => {
    const user = userEvent.setup()
    function Subject() {
      const [page, setPage] = useState(1)
      return <Pagination page={page} pageCount={2} onPageChange={setPage} />
    }
    render(<Subject />)
    const next = button('Next page')
    await user.click(next)
    expect(next).toHaveAttribute('aria-disabled', 'true')
    expect(next).toHaveFocus()
  })

  it('on a pagination link that turns into a disabled button', async () => {
    const user = userEvent.setup()
    function Subject() {
      const [page, setPage] = useState(1)
      const [last, setLast] = useState(false)
      return (
        <>
          <Pagination page={page} hasMore={!last} renderLink={(p) => <a href={`#${p}`} onClick={() => setPage(p)} />} />
          <button onClick={() => setLast(true)}>loaded</button>
        </>
      )
    }
    render(<Subject />)
    await user.click(screen.getByRole('link', { name: 'Next page' }))
    // The app learns only after loading the page that it is the last one.
    act(() => screen.getByText('loaded').click())
    expect(button('Next page')).toHaveFocus()
    await user.click(screen.getByRole('link', { name: 'Previous page' }))
    expect(button('Previous page')).toHaveFocus()
  })

  it('when a chip is removed', async () => {
    const user = userEvent.setup()
    render(<Combobox multiple aria-label="People" options={options} defaultValue={['a', 'b']} />)
    await user.click(button('Remove Ada'))
    expect(button('Remove Bob')).toHaveFocus()
    await user.click(button('Remove Bob'))
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  it('when a date is cleared', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Day" defaultValue={new Date(2026, 0, 5)} />)
    await user.click(button(/Day/))
    await user.click(await screen.findByRole('button', { name: 'Clear' }))
    expect(document.activeElement).toHaveAttribute('data-day', '2026-0-5')
  })
})

it('DatePicker marks the day of a value that has a time', async () => {
  render(<DatePicker aria-label="Day" value={new Date(2026, 0, 5, 14, 30)} />)
  await userEvent.click(button(/Day/))
  expect(await screen.findByRole('gridcell', { selected: true })).toHaveTextContent('5')
})

it('CommandPalette leaves a shortcut alone that was handled already', () => {
  const onOpenChange = vi.fn()
  render(<><input onKeyDown={(e) => e.preventDefault()} /><CommandPalette items={[]} onOpenChange={onOpenChange} /></>)
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'k', ctrlKey: true })
  expect(onOpenChange).not.toHaveBeenCalled()
  fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
  expect(onOpenChange).toHaveBeenCalledWith(true)
})

describe('browser translation', () => {
  /** What Google Translate does: every text node is replaced by a <font> element. */
  function translate(root: Element) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes: Node[] = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    for (const node of nodes) {
      const font = document.createElement('font')
      font.textContent = `[${node.textContent}]`
      node.parentNode!.replaceChild(font, node)
    }
  }
  it.each([
    ['Badge', (n: number) => <Badge>{n > 1 && <svg />}{n} open</Badge>, '2 open'],
    ['Heading', (n: number) => <Heading>{n > 1 ? 'Done!' : 'Open'}</Heading>, 'Done!'],
    ['Field label', (n: number) => <Field label={n > 1 ? 'Second' : 'First'} required={n > 1}><Input /></Field>, 'Second *'],
  ])('%s still updates', (_, ui, expected) => {
    const { container, rerender } = render(ui(1))
    translate(container)
    rerender(ui(2))
    expect(container).toHaveTextContent(expected)
    expect(container.textContent).not.toContain('[')
  })
})

describe('Combobox', () => {
  it('clearOnSelect reports the pick and empties the field for the next one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Add member" options={options} clearOnSelect onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox')
    await user.type(input, 'bo')
    await user.click(await screen.findByRole('option', { name: 'Bob' }))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('b')
    expect(input).toHaveValue('')
    await user.type(input, 'ada')
    await user.click(await screen.findByRole('option', { name: 'Ada' }))
    expect(onValueChange).toHaveBeenLastCalledWith('a')
    expect(input).toHaveValue('')
  })

  it('highlights nothing while the results are loading, so Enter picks no stale row', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Member" filter={false} loading options={options.slice(0, 1)} onValueChange={onValueChange} />)
    await user.type(screen.getByRole('combobox'), 'zoe{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
  })
})

it('IconButton shows the spinner instead of the icon while loading', () => {
  render(<IconButton aria-label="Save" loading><svg data-testid="icon" /></IconButton>)
  expect(screen.queryByTestId('icon')).toBeNull()
  expect(button('Save')).toHaveAttribute('aria-busy', 'true')
})

it('a loading submit button does not submit the form', async () => {
  const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
  render(<form onSubmit={onSubmit}><input /><Button type="submit" loading>Save</Button></form>)
  await userEvent.type(screen.getByRole('textbox'), 'x{Enter}')
  await userEvent.click(button('Save'))
  expect(onSubmit).not.toHaveBeenCalled()
})

it('ListState keepContent does not remount the list on a refetch', () => {
  const mounted = vi.fn()
  function List() {
    useEffect(() => { mounted() }, [])
    return <input aria-label="Filter" />
  }
  const ui = (loading: boolean) => <ListState keepContent loading={loading}><List /></ListState>
  const { rerender } = render(ui(false))
  screen.getByRole('textbox').focus()
  rerender(ui(true))
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  rerender(ui(false))
  expect(mounted).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('textbox')).toHaveFocus()
})

it('ListState frame="empty" frames only the empty state', () => {
  const { container, rerender } = render(<ListState frame="empty">rows</ListState>)
  expect(container.querySelector('.border')).toBeNull()
  rerender(<ListState frame="empty" empty>rows</ListState>)
  expect(container.querySelector('.border-dashed')).not.toBeNull()
})

it('SocialHandleInput passes labelExtra to the label row', () => {
  render(<SocialHandleInput platform="telegram" labelExtra={<button type="button">Members only</button>} />)
  expect(button('Members only').closest('label')).toBeNull()
})

it('CommentThread reports drafts and can put the composer below', async () => {
  const user = userEvent.setup()
  const onDraftChange = vi.fn()
  const comments = [{ id: '1', author: { name: 'Ada' }, body: 'First', createdAt: new Date() }]
  render(<CommentThread comments={comments} composerPosition="bottom" onDraftChange={onDraftChange} onReply={async () => {}} />)
  const composer = screen.getByRole('textbox')
  expect(screen.getByText('First').compareDocumentPosition(composer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  await user.type(composer, 'a')
  expect(onDraftChange).toHaveBeenLastCalledWith('a', null)
  await user.click(button('Post'))
  await waitFor(() => expect(onDraftChange).toHaveBeenLastCalledWith('', null))
  await user.click(button('Reply'))
  await user.keyboard('b')
  expect(onDraftChange).toHaveBeenLastCalledWith('b', '1')
  await user.click(button('Cancel'))
  expect(onDraftChange).toHaveBeenLastCalledWith('', '1')
})

describe('with browser APIs jsdom lacks', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('SortableList reorders by touch', () => {
    const onValueChange = vi.fn()
    render(<SortableList defaultValue={[{ id: '1' }, { id: '2' }, { id: '3' }]} itemLabel={(i) => i.id} renderItem={(i) => `Item ${i.id}`} onValueChange={onValueChange} />)
    const rows = () => screen.getAllByRole('listitem')
    document.elementFromPoint = () => rows()[2]!
    fireEvent.pointerDown(rows()[0]!.querySelector('[draggable]')!, { pointerType: 'touch', pointerId: 7 })
    fireEvent.pointerMove(document, { pointerId: 7 })
    expect(rows()[2]).toHaveTextContent('Item 1')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.pointerUp(document, { pointerId: 7 })
    expect(onValueChange.mock.calls[0]![0].map((i: { id: string }) => i.id)).toEqual(['2', '3', '1'])
  })

  it('Dialog moves above the on-screen keyboard and back', () => {
    const vv = Object.assign(new EventTarget(), { offsetTop: 0, height: window.innerHeight, scale: 1 })
    vi.stubGlobal('visualViewport', vv)
    render(<Dialog open title="Edit" />)
    const popup = screen.getByRole('dialog')
    expect(popup.style.getPropertyValue('--keyboard-height')).toBe('')
    vv.height = window.innerHeight - 300
    act(() => void vv.dispatchEvent(new Event('resize')))
    expect(popup.style.getPropertyValue('--keyboard-height')).toBe(`${vv.height}px`)
    expect(popup.style.getPropertyValue('--keyboard-bottom')).toBe('300px')
    vv.height = window.innerHeight
    act(() => void vv.dispatchEvent(new Event('resize')))
    expect(popup.style.getPropertyValue('--keyboard-height')).toBe('')
  })
})

it('SortableList: a finger over a list inside a row still counts as that row', async () => {
  const onValueChange = vi.fn()
  render(<SortableList aria-label="Rows" defaultValue={[{ id: 'a' }, { id: 'b' }]} onValueChange={onValueChange} itemLabel={(i) => i.id} renderItem={(i) => <ul><li>{`nested ${i.id}`}</li></ul>} />)
  const original = document.elementFromPoint
  document.elementFromPoint = () => screen.getByText('nested b')
  const handle = document.querySelector('[draggable="true"]')!
  fireEvent.pointerDown(handle, { pointerId: 1, pointerType: 'touch' })
  fireEvent.pointerMove(document, { pointerId: 1, pointerType: 'touch' })
  fireEvent.pointerUp(document, { pointerId: 1, pointerType: 'touch' })
  document.elementFromPoint = original
  expect(onValueChange).toHaveBeenCalledWith([{ id: 'b' }, { id: 'a' }])
})

it('IconPicker: a pick marks the surrounding form as edited', async () => {
  const user = userEvent.setup()
  const onDirtyChange = vi.fn()
  render(<Form onSubmit={() => {}} onDirtyChange={onDirtyChange}><IconPicker icons={{ Camera }} /></Form>)
  await user.click(screen.getByRole('button'))
  await user.click(await screen.findByRole('button', { name: /camera/i }))
  expect(onDirtyChange).toHaveBeenCalledWith(true)
})
