import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from '../src/data-table'
import { RowActions } from '../src/row-actions'

describe('RowActions', () => {
  it('names both buttons after the item and calls the handlers', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(<RowActions name="Ada" onEdit={onEdit} onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: 'Edit Ada' }))
    await user.click(screen.getByRole('button', { name: 'Delete Ada' }))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('renders only the buttons whose handler is given, children first, merges className and labels', () => {
    const { container } = render(
      <RowActions name="Ada" onEdit={() => {}} className="extra" data-testid="w" labels={{ edit: (n) => `Bearbeiten ${n}` }}>
        <button type="button">Extra</button>
      </RowActions>,
    )
    expect(screen.queryByRole('button', { name: /Delete/ })).not.toBeInTheDocument()
    const buttons = screen.getAllByRole('button')
    expect(buttons.map((b) => b.textContent || b.getAttribute('aria-label'))).toEqual(['Extra', 'Bearbeiten Ada'])
    expect(container.firstChild).toHaveClass('extra')
    expect(screen.getByTestId('w')).toBe(container.firstChild)
  })

  it('confirms before deleting: cancel does not delete, confirm does', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<RowActions name="Ada" onDelete={onDelete} confirmDelete />)
    const trigger = screen.getByRole('button', { name: 'Delete Ada' })
    await user.click(trigger)
    expect(await screen.findByRole('alertdialog', { name: 'Delete Ada?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(onDelete).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())

    await user.click(trigger)
    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })

  it('shows a pending state, then an announced error when onDelete rejects', async () => {
    const user = userEvent.setup()
    let reject!: (e: Error) => void
    const onDelete = vi.fn(() => new Promise<void>((_, r) => (reject = r)))
    render(<RowActions name="Ada" onDelete={onDelete} />)
    const button = screen.getByRole('button', { name: 'Delete Ada' })
    await user.click(button)
    expect(button).toHaveAttribute('aria-busy', 'true')
    reject(new Error('boom'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete Ada. Try again.')
    expect(button).not.toHaveAttribute('aria-busy')
  })

  it('keeps the confirm dialog open with an announced error when onDelete rejects', async () => {
    const user = userEvent.setup()
    render(<RowActions name="Ada" onDelete={() => Promise.reject(new Error('boom'))} confirmDelete />)
    await user.click(screen.getByRole('button', { name: 'Delete Ada' }))
    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete Ada. Try again.')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('does not trigger the DataTable row click', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    const rows = [{ id: '1', name: 'Ada' }]
    render(
      <DataTable
        data={rows}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'actions', label: 'Actions', render: (r) => <RowActions name={r.name} onEdit={onEdit} onDelete={onDelete} confirmDelete /> },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Edit Ada' }))
    await user.click(screen.getByRole('button', { name: 'Delete Ada' }))
    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
    await user.click(screen.getByRole('cell', { name: 'Ada' }))
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })

  it('does not trigger the DataTable row click from the error text', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    render(
      <DataTable
        data={[{ id: '1', name: 'Ada' }]}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'actions', label: 'Actions', render: (r) => <RowActions name={r.name} onDelete={() => Promise.reject(new Error('no'))} /> },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Delete Ada' }))
    await user.click(await screen.findByRole('alert'))
    expect(onRowClick).not.toHaveBeenCalled()
  })
})
