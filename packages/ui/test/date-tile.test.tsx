import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DateTile } from '../src/date-tile'

describe('DateTile', () => {
  it('shows month, day and names the full date', () => {
    render(<DateTile date={new Date(2025, 5, 12)} locale="en-US" weekday />)
    const tile = screen.getByRole('img', { name: 'Thursday, June 12, 2025' })
    expect(tile.textContent).toBe('Jun12Thu')
  })

  it('keeps page translators away: lone abbreviations are mistranslated and the tile has no room', () => {
    render(<DateTile date={new Date(2025, 5, 12)} locale="en-US" />)
    expect(screen.getByRole('img')).toHaveAttribute('translate', 'no')
  })
})

describe('DateTile malformed locale', () => {
  it('renders with the default locale instead of throwing', () => {
    render(<DateTile date={new Date(2024, 2, 5)} locale="en_US" />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })
})
