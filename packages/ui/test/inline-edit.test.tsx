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
    await userEvent.type(input, '!')
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
    expect(onSave).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSave).toHaveBeenCalled()
  })
})

describe('InlineEdit display, multiline, saveOnBlur', () => {
  it('shows the display node while not editing, the placeholder for an empty value', () => {
    const { rerender } = render(<InlineEdit label="Date" value="2026-01-05" onSave={() => {}} display={(v) => <time>{`on ${v}`}</time>} />)
    expect(screen.getByText('on 2026-01-05').tagName).toBe('TIME')
    rerender(<InlineEdit label="Date" value="" placeholder="None" onSave={() => {}} display={(v) => <time>{v}</time>} />)
    expect(screen.getByText('None')).toBeInTheDocument()
  })

  it('multiline edits in a textarea: Enter adds a line, Cmd/Ctrl+Enter saves', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit label="Bio" value="" multiline onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Edit Bio' }))
    const box = screen.getByRole('textbox', { name: 'Bio' })
    expect(box.tagName).toBe('TEXTAREA')
    await user.type(box, 'one{Enter}two')
    expect(onSave).not.toHaveBeenCalled()
    await user.keyboard('{Control>}{Enter}{/Control}')
    expect(onSave).toHaveBeenCalledWith('one\ntwo')
  })

  it('saveOnBlur saves when focus leaves, but not for Cancel, and closes when unchanged', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(
      <>
        <InlineEdit label="Name" value="Old" saveOnBlur onSave={onSave} />
        <button type="button">Elsewhere</button>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.type(screen.getByRole('textbox', { name: 'Name' }), '!')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onSave).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.type(screen.getByRole('textbox', { name: 'Name' }), '!')
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(onSave).toHaveBeenCalledWith('Old!')
  })

  it('shows a thrown or rejected plain string as the error', async () => {
    const user = userEvent.setup()
    render(<InlineEdit label="Name" value="a" onSave={() => Promise.reject('Name is taken')} />)
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.keyboard('b')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Name is taken')
  })

  it('a returned or resolved string is the error and keeps edit mode open', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn((v: string) => (v === '' ? 'Required' : Promise.resolve('Too short')))
    render(<InlineEdit label="Name" value="a" onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Edit Name' }))
    await user.clear(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Required')
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'b{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Too short')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('type="number" and type="date" edit with the matching input', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const { unmount } = render(<InlineEdit label="Seats" type="number" value="3" onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Edit Seats' }))
    expect(screen.getByRole('spinbutton', { name: 'Seats' })).toHaveValue(3)
    unmount()
    render(<InlineEdit label="Due" type="date" value="2026-05-01" onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Edit Due' }))
    expect(screen.getByLabelText('Due')).toHaveAttribute('type', 'date')
  })
})
