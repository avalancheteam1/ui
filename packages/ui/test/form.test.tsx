import { StrictMode } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { Form, FormSubmit } from '../src/form'
import { Input } from '../src/input'
import { CheckboxList } from '../src/checkbox-list'
import { NumberInput } from '../src/number-input'
import { Popover, PopoverContent, PopoverTrigger } from '../src/popover'
import { SearchSelect } from '../src/search-select'
import { SegmentedControl } from '../src/segmented-control'
import { Slider } from '../src/slider'
import { Switch } from '../src/switch'
import { TileGroup } from '../src/tile-group'
import { ToggleChipGroup } from '../src/toggle-chip-group'

const schema = {
  '~standard': {
    validate: (v: unknown) =>
      (v as { email: string }).email.includes('@') ? { value: v } : { issues: [{ message: 'Bad email', path: ['email'] }] },
  },
}

function setup(onSubmit: (v: unknown) => unknown) {
  render(
    <Form schema={schema} onSubmit={onSubmit}>
      <Field label="Email" name="email">
        <Input name="email" />
      </Field>
      <FormSubmit>Save</FormSubmit>
    </Form>,
  )
}

describe('Form', () => {
  it('shows a schema issue under the Field, focuses it and clears on edit', async () => {
    const onSubmit = vi.fn()
    setup(onSubmit)
    await userEvent.type(screen.getByLabelText('Email'), 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Bad email')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveFocus())
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.type(screen.getByLabelText('Email'), 'x')
    expect(screen.queryByText('Bad email')).not.toBeInTheDocument()
  })

  it('submits values and is loading while the promise is pending', async () => {
    let done!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((r) => (done = r)))
    setup(onSubmit)
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.c')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByRole('button', { name: /Save/ })).toHaveAttribute('aria-busy', 'true'))
    expect(onSubmit).toHaveBeenCalledWith({ email: 'a@b.c' }, expect.anything(), expect.any(HTMLFormElement))
    done()
    await waitFor(() => expect(screen.getByRole('button', { name: /Save/ })).not.toHaveAttribute('aria-busy'))
  })

  it('submits custom controls and clears a group error when the user picks', async () => {
    const onSubmit = vi.fn()
    const planSchema = {
      '~standard': {
        validate: (v: unknown) => ((v as { plan?: string }).plan ? { value: v } : { issues: [{ message: 'Pick a plan', path: ['plan'] }] }),
      },
    }
    render(
      <Form schema={planSchema} onSubmit={onSubmit}>
        <Field label="Plan" name="plan">
          <TileGroup options={[{ value: 'pro', title: 'Pro' }, { value: 'free', title: 'Free' }]} />
        </Field>
        <Field label="Tags" name="tags">
          <CheckboxList options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} defaultValue={['a', 'b']} />
        </Field>
        <Field label="City" name="city">
          <SearchSelect options={[{ value: 'at', label: 'Vienna' }]} defaultValue="at" />
        </Field>
        <Field label="Alerts" name="alerts">
          <Switch defaultChecked />
        </Field>
        <Field label="Chips" name="chips">
          <ToggleChipGroup options={['x', 'y']} defaultValue={['y']} />
        </Field>
        <Field label="View" name="view">
          <SegmentedControl options={[{ value: 'l', label: 'List' }, { value: 'g', label: 'Grid' }]} />
        </Field>
        <Field label="Volume" name="volume">
          <Slider defaultValue={30} />
        </Field>
        <Field label="Count" name="count">
          <NumberInput defaultValue={3} />
        </Field>
        <FormSubmit>Save</FormSubmit>
      </Form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Pick a plan')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Pro' })).toHaveFocus())
    await userEvent.click(screen.getByRole('radio', { name: 'Pro' }))
    expect(screen.queryByText('Pick a plan')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0]![0]).toEqual({
      plan: 'pro',
      tags: ['a', 'b'],
      city: 'at',
      alerts: 'on',
      chips: 'y',
      view: 'l',
      volume: '30',
      count: '3',
    })
  })

  it('shows Form errors for a Field inside a popover', async () => {
    render(
      <Form onSubmit={() => {}} errors={{ x: 'Bad' }}>
        <Popover open>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>
            <Field label="X" name="x">
              <Input />
            </Field>
          </PopoverContent>
        </Popover>
      </Form>,
    )
    expect(await screen.findByText('Bad')).toBeInTheDocument()
  })

  it('types onSubmit values from the schema', () => {
    const typed = { '~standard': { validate: (v: unknown) => ({ value: v as { n: number } }) } }
    void (
      <Form schema={typed} onSubmit={(values) => values.n.toFixed()} />
    )
    // @ts-expect-error values are FormValues without a schema, not any
    void (<Form onSubmit={(values) => values.n.toFixed()} />)
  })
})

it('keeps edits made during submission dirty', async () => {
  let finish!: () => void
  const onDirtyChange = vi.fn()
  render(<Form onDirtyChange={onDirtyChange} onSubmit={() => new Promise<void>((resolve) => { finish = resolve })}>
    <Input aria-label="Title" name="title" /><FormSubmit>Save</FormSubmit>
  </Form>)
  await userEvent.type(screen.getByRole('textbox'), 'Initial')
  await userEvent.click(screen.getByRole('button'))
  await userEvent.type(screen.getByRole('textbox'), ' edit')
  await act(async () => finish())
  expect(onDirtyChange).toHaveBeenLastCalledWith(true)
})

it('announces pathless validation errors', async () => {
  const validate = () => ({ issues: [{ message: 'Dates overlap' }, { message: 'Budget exceeded', path: [] }] })
  const save = vi.fn()
  render(<Form schema={{ '~standard': { validate } }} onSubmit={save}><FormSubmit>Save</FormSubmit></Form>)
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('alert')).toHaveTextContent('Dates overlap')
  expect(screen.getByRole('alert')).toHaveTextContent('Budget exceeded')
  expect(save).not.toHaveBeenCalled()
})

it('announces rejected saves and clears the error after retry', async () => {
  const save = vi.fn().mockRejectedValueOnce(new Error('Save failed')).mockResolvedValue(undefined)
  render(<Form onSubmit={save}><FormSubmit>Save</FormSubmit></Form>)
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed')
  await userEvent.click(screen.getByRole('button'))
  expect(screen.queryByRole('alert')).toBeNull()
})

it('keeps custom controls pristine on Strict Mode mount and tracks later changes', async () => {
  const onDirtyChange = vi.fn()
  render(<StrictMode><Form onDirtyChange={onDirtyChange} onSubmit={() => {}}>
    <ToggleChipGroup aria-label="Tags" name="tags" options={['Tag']} />
  </Form></StrictMode>)
  expect(onDirtyChange).not.toHaveBeenCalled()
  await userEvent.click(screen.getByText('Tag'))
  expect(onDirtyChange).toHaveBeenLastCalledWith(true)
})

describe('Standard Schema typing and results', () => {
  it('accepts readonly issues, as zod and valibot return them', () => {
    const issues = [{ message: 'Bad', path: ['email'] }] as const
    const readonlySchema = { '~standard': { validate: (): { readonly issues: typeof issues } => ({ issues }) } }
    void (<Form schema={readonlySchema} onSubmit={() => undefined} />)
  })

  it('treats `issues: undefined` on a success result as success (valibot)', async () => {
    const onSubmit = vi.fn()
    const valibotLike = { '~standard': { validate: (v: unknown) => ({ value: v, issues: undefined }) } }
    render(
      <Form schema={valibotLike} onSubmit={onSubmit}>
        <Input aria-label="Title" name="title" />
        <FormSubmit>Save</FormSubmit>
      </Form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  })
})
