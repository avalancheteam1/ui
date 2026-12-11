import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Timeline } from '../src/timeline'

describe('Timeline', () => {
  it('renders items in order with formatted time', () => {
    render(
      <Timeline
        formatAt={(d) => `Y${d.getUTCFullYear()}`}
        items={[
          { id: '1', title: 'First', at: '2026-03-02T09:00:00Z', body: 'Body' },
          { id: '2', title: 'Second', at: new Date('2025-01-01T00:00:00Z') },
        ]}
      />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Y2026')).toHaveAttribute('datetime', '2026-03-02T09:00:00.000Z')
    expect(screen.getByText('Body')).toBeInTheDocument()
  })
})
