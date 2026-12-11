import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DatePicker } from '../src/date-picker'
import { DateRangePicker } from '../src/date-range-picker'
import { LabelsProvider } from '../src/labels'

const march = new Date(2024, 2, 1)

describe('date locale', () => {
  it('uses prop, then provider locale', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <LabelsProvider locale="de-AT">
        <DatePicker aria-label="D" value={march} />
      </LabelsProvider>,
    )
    await user.click(screen.getByRole('button', { name: /D/ }))
    expect(await screen.findByText('März 2024')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    rerender(
      <LabelsProvider locale="de-AT">
        <DatePicker aria-label="D" value={march} locale="fr-FR" />
      </LabelsProvider>,
    )
    expect(screen.getByRole('button', { name: /mars/ })).toBeInTheDocument()
  })

  it('week starts Sunday for explicit en-US, Monday without a locale', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<DatePicker aria-label="D" locale="en-US" defaultMonth={march} />)
    await user.click(screen.getByRole('button', { name: /D/ }))
    expect(screen.getAllByRole('columnheader')[0]!.textContent).toBe('Sun')
    unmount()
    render(<DatePicker aria-label="D" defaultMonth={march} />)
    await user.click(screen.getByRole('button', { name: /D/ }))
    expect(screen.getAllByRole('columnheader')[0]!.textContent).toBe('Mon')
  })
})

describe('date form submit', () => {
  it('submits local YYYY-MM-DD values', () => {
    const { container } = render(
      <form>
        <DatePicker aria-label="D" name="day" value={march} />
        <DateRangePicker aria-label="R" name="range" value={{ from: march, to: new Date(2024, 2, 15) }} />
      </form>,
    )
    const data = new FormData(container.querySelector('form')!)
    expect(data.getAll('day')).toEqual(['2024-03-01'])
    expect(data.getAll('range')).toEqual(['2024-03-01', '2024-03-15'])
  })
})
