import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SortableList } from '../src/sortable-list'

const items = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
  { id: 'c', name: 'Gamma' },
]
const setup = (props: Partial<Parameters<typeof SortableList<(typeof items)[number]>>[0]> = {}) =>
  render(<SortableList aria-label="Speakers" defaultValue={items} itemLabel={(i) => i.name} renderItem={(i) => <span>{i.name}</span>} {...props} />)
const order = () => within(screen.getByRole('list', { name: 'Speakers' })).getAllByRole('listitem').map((li) => li.textContent)

describe('SortableList', () => {
  it('moves an item with the keyboard and commits on drop', async () => {
    const onValueChange = vi.fn()
    setup({ onValueChange })
    const alpha = screen.getByText('Alpha').closest('li')!
    alpha.focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('status')).toHaveTextContent('Alpha picked up. Position 1 of 3')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(order()).toEqual(['Beta', 'Gamma', 'Alpha'])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByText('Alpha').closest('li'))
    await userEvent.keyboard(' ')
    expect(onValueChange).toHaveBeenCalledWith([items[1], items[2], items[0]])
    expect(screen.getByRole('status')).toHaveTextContent('Alpha dropped. Position 3 of 3')
  })

  it('Escape puts the item back without a change', async () => {
    const onValueChange = vi.fn()
    setup({ onValueChange })
    screen.getByText('Gamma').closest('li')!.focus()
    await userEvent.keyboard(' {Home}')
    expect(order()).toEqual(['Gamma', 'Alpha', 'Beta'])
    await userEvent.keyboard('{Escape}')
    expect(order()).toEqual(['Alpha', 'Beta', 'Gamma'])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('Move cancelled. Gamma is back in place.')
  })

  it('ignores Space from controls inside an item', async () => {
    const onValueChange = vi.fn()
    setup({ onValueChange, renderItem: (i) => <button type="button">{i.name}</button> })
    screen.getByRole('button', { name: 'Alpha' }).focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('move buttons reorder, disable at the ends and keep focus', async () => {
    const onValueChange = vi.fn()
    setup({ onValueChange })
    expect(screen.getByRole('button', { name: 'Move Alpha up' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Move Gamma down' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Move Beta up' }))
    expect(onValueChange).toHaveBeenLastCalledWith([items[1], items[0], items[2]])
    expect(order()).toEqual(['Beta', 'Alpha', 'Gamma'])
    // Beta is first now, so its up button is disabled: focus falls back to the row.
    expect(document.activeElement).toBe(screen.getByText('Beta').closest('li'))
    await userEvent.click(screen.getByRole('button', { name: 'Move Alpha down' }))
    expect(order()).toEqual(['Beta', 'Gamma', 'Alpha'])
  })

  it('stays controlled: shows `value` until the parent updates it', async () => {
    const onValueChange = vi.fn()
    setup({ value: items, defaultValue: undefined, onValueChange })
    await userEvent.click(screen.getByRole('button', { name: 'Move Beta up' }))
    expect(onValueChange).toHaveBeenCalled()
    expect(order()).toEqual(['Alpha', 'Beta', 'Gamma'])
  })

  it('drags by the handle and drops on the list', () => {
    const onValueChange = vi.fn()
    setup({ onValueChange })
    const [alpha, , gamma] = screen.getAllByRole('listitem')
    const handle = alpha!.querySelector('[draggable="true"]')!
    expect(alpha).not.toHaveAttribute('draggable')
    fireEvent.dragStart(handle, { dataTransfer: { setData: () => {}, setDragImage: () => {}, effectAllowed: '' } })
    fireEvent.dragEnter(gamma!)
    expect(order()).toEqual(['Beta', 'Gamma', 'Alpha'])
    fireEvent.drop(screen.getByRole('list', { name: 'Speakers' }))
    expect(onValueChange).toHaveBeenCalledWith([items[1], items[2], items[0]])
  })

  it('a drag that ends without a drop changes nothing', () => {
    const onValueChange = vi.fn()
    setup({ onValueChange })
    const [alpha, beta] = screen.getAllByRole('listitem')
    const handle = alpha!.querySelector('[draggable="true"]')!
    fireEvent.dragStart(handle, { dataTransfer: { setData: () => {}, setDragImage: () => {}, effectAllowed: '' } })
    fireEvent.dragEnter(beta!)
    fireEvent.dragEnd(handle)
    expect(order()).toEqual(['Alpha', 'Beta', 'Gamma'])
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('shows the empty text, and no move buttons for a single item', () => {
    const { rerender } = setup({ defaultValue: [] })
    expect(screen.getByText('No items')).toBeInTheDocument()
    rerender(<SortableList aria-label="Speakers" defaultValue={[items[0]!]} itemLabel={(i) => i.name} renderItem={(i) => i.name} labels={{ empty: 'Leer' }} />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('passes the remaining props to the empty text', () => {
    setup({ defaultValue: [], id: 'speakers' })
    expect(screen.getByText('No items')).toHaveAttribute('id', 'speakers')
  })

  it('merges className and announces with custom labels', async () => {
    setup({ className: 'extra', labels: { pickedUp: (item, pos) => `${item} aufgenommen, ${pos}`, position: (i, n) => `${i}/${n}` } })
    expect(screen.getByRole('list', { name: 'Speakers' })).toHaveClass('extra')
    screen.getByText('Beta').closest('li')!.focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('status')).toHaveTextContent('Beta aufgenommen, 2/3')
  })
})
