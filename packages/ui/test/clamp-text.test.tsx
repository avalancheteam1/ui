import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ClampText } from '../src/clamp-text'

describe('ClampText', () => {
  it('clamps to the given lines and merges className', () => {
    const { container } = render(<ClampText lines={2} className="extra">text</ClampText>)
    expect(container.firstElementChild).toHaveClass('extra')
    expect(screen.getByText('text')).toHaveClass('line-clamp-2')
  })
  it('shows no toggle when the text fits (jsdom measures 0)', () => {
    render(<ClampText>short</ClampText>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
  it('starts expanded with a "Show less" button that controls the text', () => {
    render(<ClampText defaultExpanded>long</ClampText>)
    const button = screen.getByRole('button', { name: 'Show less' })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-controls', screen.getByText('long').id)
    expect(screen.getByText('long')).not.toHaveClass('line-clamp-3')
  })
})
