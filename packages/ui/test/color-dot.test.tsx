import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ColorDot } from '../src/color-dot'

describe('ColorDot', () => {
  it('is decorative without a label, named with one, and merges className', () => {
    const { container, rerender } = render(<ColorDot color="#00ff00" className="extra" />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstElementChild).toHaveClass('extra', 'size-2.5')
    rerender(<ColorDot color="#00ff00" size="lg" label="Gold" />)
    expect(screen.getByRole('img', { name: 'Gold' })).toHaveClass('size-3')
  })
})
