import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DateTile } from '../src/date-tile'

describe('DateTile', () => {
  it('shows month, day and names the full date', () => {
    render(<DateTile date={new Date(2025, 5, 12)} locale="en-US" weekday />)
    const tile = screen.getByRole('img', { name: 'Thursday, June 12, 2025' })
    expect(tile.textContent).toBe('Jun12Thu')
  })
})
