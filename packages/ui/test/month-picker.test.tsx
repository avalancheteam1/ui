import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MonthPicker } from '../src/month-picker'

describe('MonthPicker', () => {
  it('commits YYYY-MM only when month and year are both valid, and merges className', async () => {
    const onValueChange = vi.fn()
    const { container } = render(<MonthPicker aria-label="Period" className="extra" onValueChange={onValueChange} />)
    expect(container.firstElementChild).toHaveClass('extra')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Month' }), 'March')
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.type(screen.getByRole('spinbutton', { name: 'Year' }), '2027')
    expect(onValueChange).toHaveBeenLastCalledWith('2027-03')
  })
  it('shows a controlled value and rejects a year outside the range', async () => {
    const onValueChange = vi.fn()
    render(<MonthPicker aria-label="Period" value="2026-11" minYear={2000} maxYear={2030} onValueChange={onValueChange} />)
    expect(screen.getByRole('combobox', { name: 'Month' })).toHaveValue('11')
    expect(screen.getByRole('spinbutton', { name: 'Year' })).toHaveValue(2026)
    await userEvent.clear(screen.getByRole('spinbutton', { name: 'Year' }))
    await userEvent.type(screen.getByRole('spinbutton', { name: 'Year' }), '2099')
    expect(onValueChange).not.toHaveBeenCalledWith('2099-11')
  })
  it('submits the value under its name and clears when both are emptied', async () => {
    const onValueChange = vi.fn()
    const { container } = render(<MonthPicker aria-label="Period" name="period" defaultValue="2026-05" onValueChange={onValueChange} />)
    expect(container.querySelector('input[name="period"]')).toHaveValue('2026-05')
    await userEvent.clear(screen.getByRole('spinbutton', { name: 'Year' }))
    expect(onValueChange).toHaveBeenLastCalledWith('')
  })
})
