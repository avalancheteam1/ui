import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { NumberInput } from '../src/number-input'

describe('NumberInput', () => {
  it('is labelled by the Field and steps with the buttons', async () => {
    const onValueChange = vi.fn()
    render(
      <Field label="Seats">
        <NumberInput defaultValue={2} step={2} onValueChange={onValueChange} />
      </Field>,
    )
    expect(screen.getByLabelText('Seats')).toHaveValue('2')
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }))
    expect(onValueChange).toHaveBeenLastCalledWith(4)
    await userEvent.click(screen.getByRole('button', { name: 'Decrease' }))
    expect(onValueChange).toHaveBeenLastCalledWith(2)
  })
})
