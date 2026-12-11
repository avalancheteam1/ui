import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CheckboxList } from '../src/checkbox-list'
import { Field } from '../src/field'
import { Input } from '../src/input'
import { SearchInput } from '../src/search-input'
import { Select } from '../src/select'
import { Slider } from '../src/slider'
import { Switch } from '../src/switch'
import { TileGroup } from '../src/tile-group'

describe('Field wiring of group controls', () => {
  it('names a TileGroup with the Field label and describes it with the error', () => {
    render(
      <Field label="Format" error="Pick one">
        <TileGroup options={[{ value: 'a', title: 'A' }]} />
      </Field>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Format' })
    expect(group).toHaveAccessibleDescription('Pick one')
  })

  it('names a Slider and a CheckboxList with the Field label', () => {
    render(
      <>
        <Field label="Volume">
          <Slider defaultValue={30} />
        </Field>
        <Field label="Topics" description="Choose some">
          <CheckboxList options={[{ value: 'a', label: 'A' }]} defaultValue={['a']} />
        </Field>
      </>,
    )
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument()
    const group = screen.getByRole('group', { name: 'Topics' })
    expect(group).toHaveAccessibleDescription('Choose some')
    expect(screen.getByRole('checkbox', { name: 'A' })).toBeChecked()
  })

  it('names a label-less Switch with the Field label', () => {
    render(
      <Field label="Notify me">
        <Switch />
      </Field>,
    )
    expect(screen.getByRole('switch', { name: 'Notify me' })).toBeInTheDocument()
  })
})

describe('Slider onValueChange typing', () => {
  it('gives a number for a number value and number[] for an array', () => {
    render(
      <>
        <Slider aria-label="One" value={1} onValueChange={(v: number) => void v} />
        <Slider aria-label="Two" defaultValue={[1, 2]} onValueChange={(v: number[]) => void v} />
      </>,
    )
    expect(screen.getAllByRole('slider')).toHaveLength(3)
  })
})

describe('Select', () => {
  it('puts className on the wrapper and renders a placeholder option', async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Select aria-label="Role" className="sm:w-48" placeholder="Pick a role" options={[{ value: 'a', label: 'A' }]} onValueChange={onValueChange} />,
    )
    expect(container.firstElementChild).toHaveClass('sm:w-48')
    const select = screen.getByRole('combobox', { name: 'Role' })
    expect(select).not.toHaveClass('sm:w-48')
    expect(select).toHaveValue('')
    await userEvent.selectOptions(select, 'a')
    expect(onValueChange).toHaveBeenCalledWith('a')
  })
})

describe('Input', () => {
  it('applies type presets that own props override', () => {
    render(<Input type="email" aria-label="Mail" autoComplete="off" />)
    const input = screen.getByLabelText('Mail')
    expect(input).toHaveAttribute('inputmode', 'email')
    expect(input).toHaveAttribute('placeholder', 'name@example.com')
    expect(input).toHaveAttribute('autocomplete', 'off')
  })

  it('stays a bare input without adornments and wraps with them', async () => {
    const { container, rerender } = render(<Input aria-label="X" />)
    expect(container.firstElementChild?.tagName).toBe('INPUT')
    const onValueChange = vi.fn()
    rerender(<Input aria-label="X" leading="@" invalid onValueChange={onValueChange} />)
    expect(container.firstElementChild?.tagName).toBe('SPAN')
    const input = screen.getByLabelText('X')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await userEvent.type(input, 'a')
    expect(onValueChange).toHaveBeenCalledWith('a')
  })
})

describe('SearchInput noun', () => {
  it('builds placeholder and name from the noun, plain Search otherwise', () => {
    const { rerender } = render(<SearchInput noun="members" />)
    expect(screen.getByRole('searchbox', { name: 'Search members' })).toHaveAttribute('placeholder', 'Search members…')
    rerender(<SearchInput />)
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveAttribute('placeholder', 'Search…')
  })

describe('Input adornments', () => {
  it('className styles the outermost element, inputClassName the input', () => {
    const { container, rerender } = render(<Input aria-label="U" leading="https://" className="w-64" inputClassName="font-mono" />)
    expect(container.firstElementChild).toHaveClass('w-64')
    expect(screen.getByLabelText('U')).toHaveClass('font-mono')
    expect(screen.getByLabelText('U')).not.toHaveClass('w-64')
    rerender(<Input aria-label="U" className="w-64" inputClassName="font-mono" />)
    expect(screen.getByLabelText('U')).toHaveClass('w-64', 'font-mono')
  })
})
})

it('SearchInput ignores Enter during IME composition', () => {
  const onSearch = vi.fn()
  render(<SearchInput aria-label="Find" onSearch={onSearch} />)
  const input = screen.getByRole('searchbox')
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
  expect(onSearch).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onSearch).toHaveBeenCalledOnce()
})
