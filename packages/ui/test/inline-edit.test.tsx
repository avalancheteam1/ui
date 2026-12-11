import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { InlineEdit } from '../src/inline-edit'

describe('InlineEdit', () => {
  it('saves on Enter, cancels on Escape', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<InlineEdit label="Name" value="Old" onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    const input = screen.getByRole('textbox', { name: 'Name' })
    await user.clear(input)
    await user.type(input, 'New{Enter}')
    expect(onSave).toHaveBeenCalledWith('New')
    await waitFor(() => expect(screen.queryByRole('textbox')).not.toBeInTheDocument())
  })

  it('shows the error and stays in edit mode when saving fails', async () => {
    const user = userEvent.setup()
    render(<InlineEdit label="Name" value="" placeholder="None" onSave={() => Promise.reject(new Error('Taken'))} />)
    expect(screen.getByText('None')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'x{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Taken')
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument()
  })
})

describe('IME composition', () => {
  it('Enter during composition does not save', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<InlineEdit label="Name" value="Old" onSave={onSave} />)
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name' }))
    const input = screen.getByRole('textbox', { name: 'Name' })
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
    expect(onSave).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSave).toHaveBeenCalled()
  })
})
