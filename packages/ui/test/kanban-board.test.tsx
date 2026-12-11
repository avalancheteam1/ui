import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { KanbanBoard } from '../src/kanban-board'

const columns = [
  { id: 'a', title: 'Todo' },
  { id: 'b', title: 'Done' },
]
const items = [
  { id: '1', columnId: 'a', t: 'One' },
  { id: '2', columnId: 'a', t: 'Two' },
  { id: '3', columnId: 'b', t: 'Three' },
]

describe('KanbanBoard', () => {
  it('moves a card with the keyboard and announces it', async () => {
    const onMove = vi.fn()
    render(<KanbanBoard columns={columns} items={items} renderCard={(i) => i.t} onMove={onMove} />)
    expect(screen.getByRole('region', { name: 'Todo' })).toHaveTextContent('2')
    screen.getByText('One').focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('status')).toHaveTextContent('Picked up. Todo, position 1 of 2')
    await userEvent.keyboard('{ArrowRight}{ArrowDown}')
    expect(screen.getByRole('status')).toHaveTextContent('Done, position 2 of 2')
    await userEvent.keyboard(' ')
    expect(onMove).toHaveBeenCalledWith('1', 'b', 1)
  })

  it('cancels with Escape', async () => {
    const onMove = vi.fn()
    render(<KanbanBoard columns={columns} items={items} renderCard={(i) => i.t} onMove={onMove} />)
    screen.getByText('One').focus()
    await userEvent.keyboard(' {ArrowRight}{Escape} ')
    expect(onMove).not.toHaveBeenCalled()
  })

  it('renders column meta', () => {
    render(<KanbanBoard columns={[{ ...columns[0]!, meta: '$12k total' }, columns[1]!]} items={items} renderCard={(i) => i.t} onMove={vi.fn()} />)
    expect(screen.getByText('$12k total')).toBeInTheDocument()
  })

  it('moves a card with the Move to menu', async () => {
    const onMove = vi.fn()
    render(<KanbanBoard columns={columns} items={items} renderCard={(i) => i.t} onMove={onMove} />)
    await userEvent.click(screen.getAllByRole('button', { name: 'Move to…' })[0]!)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Done' }))
    expect(onMove).toHaveBeenCalledWith('1', 'b', 1)
    expect(screen.getByRole('status')).toHaveTextContent('Dropped. Done, position 2 of 2')
  })

  it('hides the menu with moveMenu={false}', () => {
    render(<KanbanBoard columns={columns} items={items} renderCard={(i) => i.t} onMove={vi.fn()} moveMenu={false} />)
    expect(screen.queryByRole('button', { name: 'Move to…' })).toBeNull()
  })
})
