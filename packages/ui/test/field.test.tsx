import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from '../src/date-range-picker'
import { MultiSelectFilter } from '../src/multi-select-filter'
import { SearchInput } from '../src/search-input'
import { CopyField } from '../src/copy-field'
import { Field, FieldErrorsContext, useFieldGroupProps } from '../src/field'
import { Input } from '../src/input'
import { Checkbox } from '../src/checkbox'
import { CheckboxList } from '../src/checkbox-list'

describe('Field', () => {
  it('keeps the label linked when the control passes its own id', () => {
    render(
      <Field label="X">
        <Input id="custom" />
      </Field>,
    )
    expect(screen.getByLabelText('X')).toBeInTheDocument()
  })

  it('names a CopyField by the visible label, not "Value"', () => {
    render(
      <Field label="Invite link">
        <CopyField value="https://t1.example/abc" />
      </Field>,
    )
    expect(screen.getByLabelText('Invite link')).toHaveValue('https://t1.example/abc')
    expect(screen.queryByLabelText('Value')).not.toBeInTheDocument()
  })

  it('CopyField outside a Field keeps its aria-label', () => {
    render(<CopyField value="abc" />)
    expect(screen.getByLabelText('Value')).toHaveValue('abc')
  })

  it('CopyField puts the copy button inside the field box, next to the value', () => {
    render(<CopyField value="abc" className="max-w-xs" />)
    const box = screen.getByLabelText('Value').parentElement!
    // The bordered box is the input's own wrapper, so the button sits inside the visible field.
    expect(box).toHaveClass('max-w-xs', 'border-input')
    expect(box).toContainElement(screen.getByRole('button', { name: 'Copy' }))
  })

  it('wires a group through useFieldGroupProps', () => {
    function Group(own: { 'aria-label'?: string }) {
      const [p, inField] = useFieldGroupProps(own)
      return <div role="group" data-in={String(inField)} {...p} />
    }
    render(
      <Field label="Days" description="Pick some" error="Bad" name="days" required>
        <Group aria-label="own" />
      </Field>,
    )
    const group = screen.getByRole('group', { name: 'Days' })
    expect(group).toHaveAttribute('data-in', 'true')
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAttribute('name', 'days')
    expect(group.getAttribute('aria-describedby')).toMatch(/description.*error/)
  })

  it('hideLabel keeps the label for assistive tech, optional adds a marker', () => {
    render(
      <Field label="Nick" hideLabel optional>
        <Input />
      </Field>,
    )
    expect(screen.getByText('Nick', { exact: false }).closest('label')).toHaveClass('sr-only')
    expect(screen.getByText('(optional)')).toBeInTheDocument()
  })

  it('shows the form-level error for its name', () => {
    render(
      <FieldErrorsContext value={{ email: 'Taken' }}>
        <Field label="Email" name="email">
          <Input />
        </Field>
      </FieldErrorsContext>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Taken')
    expect(screen.getByLabelText('Email')).toHaveAttribute('name', 'email')
  })
})

describe('Field and popovers / SearchInput', () => {
  it('SearchInput in a Field: one labelled input, no dev warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <Field label="Find">
        <SearchInput />
      </Field>,
    )
    expect(screen.getAllByLabelText('Find')).toHaveLength(1)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('MultiSelectFilter and DateRangePicker popovers do not claim the surrounding Field', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const user = userEvent.setup()
    const { container, unmount } = render(
      <Field label="Tags">
        <MultiSelectFilter label="Tags" searchable options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />
      </Field>,
    )
    await user.click(screen.getByRole('button', { name: /Tags/ }))
    const search = await screen.findByRole('searchbox')
    const id = container.querySelector('label')!.getAttribute('for')!
    expect(document.querySelectorAll(`[id="${CSS.escape(id)}"]`)).toHaveLength(1)
    expect(search).not.toHaveAttribute('id', id)
    expect(search).toHaveAccessibleName(/Search/)
    unmount()

    const r = render(
      <Field label="Period">
        <DateRangePicker locale="en-US" defaultMonth={new Date(2024, 2, 1)} />
      </Field>,
    )
    await user.click(screen.getByRole('button', { name: /Period/ }))
    await screen.findByRole('grid')
    const id2 = r.container.querySelector('label')!.getAttribute('for')!
    expect(document.querySelectorAll(`[id="${CSS.escape(id2)}"]`)).toHaveLength(1)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('submits a labelled Checkbox under the Field name and a CheckboxList once per checked value', () => {
    const { container } = render(
      <form>
        <Field label="Agree" name="x">
          <Checkbox label="I agree" value="yes" defaultChecked />
        </Field>
        <Field label="Perms" name="p">
          <CheckboxList options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }]} defaultValue={['a', 'c']} />
        </Field>
      </form>,
    )
    const data = new FormData(container.querySelector('form')!)
    expect(data.getAll('x')).toEqual(['yes'])
    expect(data.getAll('p')).toEqual(['a', 'c'])
  })
})

describe('Field labelExtra and descriptionPlacement', () => {
  it('puts a small control in the label row without wiring it to the Field', async () => {
    render(
      <Field label="Email" description="Shown on your profile" labelExtra={<button type="button" aria-label="Visibility">Public</button>}>
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    const extra = screen.getByRole('button', { name: 'Visibility' })
    expect(extra).not.toHaveAttribute('id', input.id)
    expect(extra.closest('div')?.previousElementSibling ?? extra.closest('div')?.parentElement).toBeTruthy()
    // Same row as the label.
    expect(screen.getByText('Email').closest('label')!.parentElement).toContainElement(extra)
  })

  it('descriptionPlacement="before" shows the description between label and control', () => {
    const { container } = render(
      <Field label="Topics" description="Pick up to three" descriptionPlacement="before">
        <Input />
      </Field>,
    )
    const order = Array.from(container.firstElementChild!.children).map((c) => c.tagName + (c.id.endsWith('description') ? ':desc' : ''))
    expect(order).toEqual(['LABEL', 'P:desc', 'INPUT'])
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Pick up to three')
  })

  it('keeps the description after the control by default', () => {
    const { container } = render(
      <Field label="Topics" description="Pick up to three">
        <Input />
      </Field>,
    )
    expect(Array.from(container.firstElementChild!.children).map((c) => c.tagName)).toEqual(['LABEL', 'INPUT', 'P'])
  })

  it('works together with the hint button', async () => {
    render(
      <Field label="Name" hint="Why we ask" labelExtra={<button type="button" aria-label="Visibility">Public</button>}>
        <Input />
      </Field>,
    )
    expect(screen.getByRole('button', { name: 'More information' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Visibility' })).toBeInTheDocument()
  })
})
