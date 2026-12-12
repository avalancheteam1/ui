import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MonthCalendar } from '../src/month-calendar'

describe('MonthCalendar', () => {
  it('moves with arrow keys, selects with Enter, shows +k more and changes month', async () => {
    const user = userEvent.setup()
    const onSelectDate = vi.fn()
    const onMonthChange = vi.fn()
    const events = [1, 2, 3, 4].map((i) => ({ id: String(i), date: new Date(2024, 2, 5), label: `Event ${i}` }))
    render(<MonthCalendar defaultMonth={new Date(2024, 2, 1)} locale="en-US" events={events} onSelectDate={onSelectDate} onMonthChange={onMonthChange} />)

    // Default maxEvents is 3: one hidden, and "+1 more" expands the day.
    await user.click(screen.getByRole('button', { name: '+1 more' }))
    expect(screen.getByText('Event 4')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')
    const first = screen.getByRole('button', { name: /March 1, 2024/ })
    expect(first.tabIndex).toBe(0)
    first.focus()
    await user.keyboard('{ArrowRight}{ArrowDown}')
    const target = screen.getByRole('button', { name: /March 9, 2024/ })
    expect(document.activeElement).toBe(target)
    await user.keyboard('{Enter}')
    expect(onSelectDate.mock.calls[0]![0].getDate()).toBe(9)

    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(onMonthChange.mock.calls[0]![0].getMonth()).toBe(3)
  })

  it('shows the start time of timed events and sorts them after all-day ones', () => {
    const day = (h: number) => new Date(2024, 2, 5, h, 30)
    render(
      <MonthCalendar
        defaultMonth={new Date(2024, 2, 1)}
        locale="en-GB"
        events={[
          { id: 'late', date: day(18), allDay: false, label: 'Meetup' },
          { id: 'all', date: new Date(2024, 2, 5), label: 'Holiday' },
          { id: 'early', date: day(9), allDay: false, label: 'Standup' },
        ]}
      />,
    )
    const chips = screen.getAllByTitle(/Meetup|Holiday|Standup/).map((b) => b.textContent)
    expect(chips).toEqual(['Holiday', '09:30 Standup', '18:30 Meetup'])
  })
})

it('renders a malformed locale using the default calendar locale', () => {
  render(<MonthCalendar month={new Date(2024, 2, 1)} locale="en_US" events={[]} />)
  expect(screen.getByRole('grid', { name: 'March 2024' })).toBeVisible()
})
