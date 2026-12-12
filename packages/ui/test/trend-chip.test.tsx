import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TrendChip } from '../src/trend-chip'

describe('TrendChip', () => {
  it('formats the absolute value with its sign, keeps the number out of translation, and merges className', () => {
    render(<TrendChip value={-4} format={(n) => `${n} pts`} label="vs last month" className="extra" />)
    expect(screen.getByText('-4 pts')).toHaveAttribute('translate', 'no')
    expect(screen.getByText('vs last month')).toHaveClass('sr-only')
    expect(screen.getByText('-4 pts').parentElement).toHaveClass('extra')
  })
})
