import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../src/checkbox'
import { ConfirmDialog } from '../src/confirm-dialog'
import { Field, FieldValue, useFieldGroupProps } from '../src/field'
import { Form, FormSubmit } from '../src/form'
import { FormDialog } from '../src/form-dialog'
import { Input } from '../src/input'
import { ModalFooter } from '../src/modal-footer'

describe('FormDialog submitTone, submitDisabled, dirty', () => {
  it('a danger dialog has a red confirm, and submitDisabled disables it', () => {
    render(
      <FormDialog open title="Reject" onSubmit={() => {}} submitTone="danger" submitDisabled>
        <Field label="Reason" name="reason"><Input /></Field>
      </FormDialog>,
    )
    const save = screen.getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    expect(save.className).toMatch(/danger/)
  })
  it('a dirty prop makes closing ask to discard', async () => {
    const user = userEvent.setup()
    render(<FormDialog open title="Pick" onSubmit={() => {}} dirty><p>A picker</p></FormDialog>)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument()
  })
})

describe('Form nested issue paths', () => {
  const schema = {
    '~standard': {
      validate: async () => ({
        issues: [
          { message: 'Name needed', path: ['org', 'name'] },
          { message: 'Bad url', path: ['links', 0, 'url'] },
          { message: 'Second url', path: ['links', 1, 'url'] },
        ],
      }),
    },
  }
  it('shows each issue on the field with the full dotted name', async () => {
    const user = userEvent.setup()
    render(
      <Form schema={schema} onSubmit={() => {}}>
        <Field label="Org name" name="org.name"><Input /></Field>
        <Field label="Url 1" name="links.0.url"><Input /></Field>
        <Field label="Url 2" name="links.1.url"><Input /></Field>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    )
    await user.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByText('Name needed')).toBeInTheDocument()
    expect(screen.getByText('Bad url')).toBeInTheDocument()
    expect(screen.getByText('Second url')).toBeInTheDocument()
  })
  it('a Field on the first segment still gets the first message', async () => {
    const user = userEvent.setup()
    render(
      <Form schema={schema} onSubmit={() => {}}>
        <Field label="Org" name="org"><Input /></Field>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    )
    await user.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByText('Name needed')).toBeInTheDocument()
  })
})

describe('custom control wired with FieldValue', () => {
  function Editor() {
    const [wired] = useFieldGroupProps({})
    const [html, setHtml] = useState('')
    return (
      <>
        <div role="textbox" tabIndex={0} id={wired.id} aria-labelledby={wired['aria-labelledby']} aria-invalid={wired['aria-invalid']} onClick={() => setHtml('<p>Hi</p>')}>
          editor
        </div>
        <FieldValue value={html} />
      </>
    )
  }
  it('submits under the field name, is named by the Field, and clears the error on change', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const schema = { '~standard': { validate: async (v: unknown) => ((v as { body?: string }).body ? { value: v } : { issues: [{ message: 'Write something', path: ['body'] }] }) } }
    render(
      <Form schema={schema} onSubmit={onSubmit}>
        <Field label="Body" name="body"><Editor /></Field>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    )
    expect(screen.getByRole('textbox', { name: 'Body' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByText('Write something')).toBeInTheDocument()
    await user.click(screen.getByRole('textbox', { name: 'Body' }))
    await waitFor(() => expect(screen.queryByText('Write something')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ body: '<p>Hi</p>' }, expect.anything(), expect.anything()))
  })
})

describe('ConfirmDialog children, ModalFooter start, Checkbox description and error', () => {
  it('ConfirmDialog shows block content between the question and the buttons', () => {
    render(
      <ConfirmDialog open title="Delete?" onConfirm={() => {}}>
        <ul><li>3 members</li></ul>
      </ConfirmDialog>,
    )
    expect(screen.getByText('3 members')).toBeInTheDocument()
  })
  it('ModalFooter start puts an action on the start side', () => {
    render(<ModalFooter start={<button type="button">Delete</button>} onCancel={() => {}} confirmLabel="Save" />)
    const wrap = screen.getByRole('button', { name: 'Delete' }).parentElement!
    expect(wrap).toHaveClass('sm:me-auto')
    expect(wrap.parentElement!.firstElementChild).toBe(wrap)
  })
  it('Checkbox links its description and error', () => {
    render(<Checkbox label="I agree" description="Required to continue" error="Please accept" />)
    const box = screen.getByRole('checkbox', { name: 'I agree' })
    expect(box).toHaveAccessibleDescription('Required to continue Please accept')
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Please accept')
  })
})
