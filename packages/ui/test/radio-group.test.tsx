import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { RadioGroup } from '../src/radio-group'

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

describe('RadioGroup', () => {
  it('is named by the Field and selects by click on the label', async () => {
    const onValueChange = vi.fn()
    render(
      <Field label="Letter">
        <RadioGroup options={options} onValueChange={onValueChange} />
      </Field>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Letter' })).toBeInTheDocument()
    await userEvent.click(screen.getByText('Beta'))
    expect(onValueChange).toHaveBeenCalledWith('b')
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
  })

  it('moves and selects with arrow keys', async () => {
    render(<RadioGroup aria-label="Letter" options={options} defaultValue="a" />)
    screen.getByRole('radio', { name: 'Alpha' }).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
  })

  it('shows the danger border on unchecked radios when the group is invalid', () => {
    render(<RadioGroup aria-label="L" invalid options={options} />)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('radiogroup')).toHaveClass('group')
    expect(screen.getAllByRole('radio')[0]!.className).toContain('group-aria-invalid:not-data-checked:border-tone-danger')
  })
})
