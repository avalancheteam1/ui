import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'
import { Field } from '../src/field'
import { FormDialog, type FormDialogProps } from '../src/form-dialog'
import type { StandardSchema } from '../src/form'
import { Input } from '../src/input'

function Subject(props: Partial<FormDialogProps>) {
  return (
    <FormDialog trigger={<Button>New</Button>} title="New project" onSubmit={() => {}} {...props}>
      <Field label="Name" name="name">
        <Input />
      </Field>
    </FormDialog>
  )
}

const requireName: StandardSchema<{ name: string }> = {
  '~standard': {
    validate: (v) => {
      const name = (v as { name?: string }).name
      return name ? { value: { name } } : { issues: [{ message: 'Name is required', path: ['name'] }] }
    },
  },
}

async function openAndType(user: ReturnType<typeof userEvent.setup>, text = 'Apollo') {
  await user.click(screen.getByRole('button', { name: 'New' }))
  const input = await screen.findByRole('textbox', { name: 'Name' })
  await waitFor(() => expect(input).toHaveFocus())
  if (text) await user.type(input, text)
  return input
}

describe('FormDialog', () => {
  it('submits the values, closes on success without a discard prompt and returns focus', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onOpenChange = vi.fn()
    render(<Subject onSubmit={onSubmit} onOpenChange={onOpenChange} />)
    await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Apollo' })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.queryByText('Discard changes?')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New' })).toHaveFocus()
  })

  it('stays open on rejection, announces the error and keeps the input', async () => {
    const user = userEvent.setup()
    render(<Subject onSubmit={() => Promise.reject(new Error('Name taken'))} />)
    const input = await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Name taken')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(input).toHaveValue('Apollo')
  })

  it('shows the generic error for a rejection without a message, and still guards the unsaved input', async () => {
    const user = userEvent.setup()
    render(<Subject onSubmit={() => Promise.reject('nope')} />)
    await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save. Try again.')
    await user.keyboard('{Escape}')
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument()
  })

  it('asks to discard unsaved input; Discard closes', async () => {
    const user = userEvent.setup()
    render(<Subject />)
    await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes without a prompt when nothing was typed', async () => {
    const user = userEvent.setup()
    render(<Subject />)
    await openAndType(user, '')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('shows pending, ignores a second submit and cannot be closed meanwhile', async () => {
    const user = userEvent.setup()
    let resolve!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<Subject onSubmit={onSubmit} />)
    await openAndType(user)
    const save = screen.getByRole('button', { name: 'Save' })
    await user.click(save)
    await user.click(save)
    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(save).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByText('Discard changes?')).not.toBeInTheDocument()
    resolve()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('keeps edits made during a save and submits them on retry', async () => {
    const user = userEvent.setup()
    let finish!: () => void
    const save = vi.fn().mockReturnValueOnce(new Promise<void>((resolve) => { finish = resolve }))
    render(<Subject onSubmit={save} />)
    const input = await openAndType(user, 'A')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.type(input, 'B')
    await act(async () => finish())
    expect(screen.getByRole('textbox')).toHaveValue('AB')
    expect(save).toHaveBeenCalledWith({ name: 'A' })
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(save).toHaveBeenLastCalledWith({ name: 'AB' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('keeps edits made during validation for the next submission', async () => {
    const user = userEvent.setup()
    let finish!: () => void
    const validate = vi.fn().mockImplementationOnce((value) => new Promise((resolve) => {
      finish = () => resolve({ value })
    })).mockImplementation((value) => ({ value }))
    const save = vi.fn()
    render(<Subject schema={{ '~standard': { validate } }} onSubmit={save} />)
    const input = await openAndType(user, 'A')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.type(input, 'B')
    await act(async () => finish())
    expect(save).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(save).toHaveBeenCalledWith({ name: 'AB' })
  })

  it('ignores validation from a cancelled opening after reopening', async () => {
    const user = userEvent.setup()
    let finish!: () => void
    const validation = new Promise<{ value: { name: string } }>((resolve) => {
      finish = () => resolve({ value: { name: '' } })
    })
    const save = vi.fn()
    render(<Subject schema={{ '~standard': { validate: () => validation } }} onSubmit={save} />)
    await openAndType(user, '')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await openAndType(user, 'New draft')
    await act(async () => finish())
    expect(save).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox')).toHaveValue('New draft')
  })

  it('validates with the schema and does not submit invalid input', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Subject schema={requireName} onSubmit={onSubmit} />)
    await openAndType(user, '')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('resets values and errors when it opens again', async () => {
    const user = userEvent.setup()
    render(<Subject onSubmit={() => Promise.reject(new Error('Name taken'))} />)
    await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await screen.findByRole('alert')
    await user.keyboard('{Escape}')
    await user.click(await screen.findByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const input = await openAndType(user, '')
    expect(input).toHaveValue('')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    // Fresh form: not dirty, so it closes without a prompt.
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('works controlled', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Button onClick={() => setOpen(true)}>New</Button>
          <Subject trigger={undefined} open={open} onOpenChange={(o) => { seen(o); setOpen(o) }} />
        </>
      )
    }
    render(<Controlled />)
    await openAndType(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(seen).toHaveBeenCalledWith(false)
  })

  it('stays open when controlled and the parent ignores the close', async () => {
    const user = userEvent.setup()
    render(<Subject trigger={undefined} open onOpenChange={() => {}} />)
    await user.click(await screen.findByRole('button', { name: 'Save' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows server field errors and takes labels', async () => {
    render(<Subject defaultOpen errors={{ name: 'Already used' }} labels={{ submit: 'Create', cancel: 'Back' }} className="extra" />)
    expect(await screen.findByText('Already used')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create' }).closest('form')).toHaveClass('extra')
  })
})
