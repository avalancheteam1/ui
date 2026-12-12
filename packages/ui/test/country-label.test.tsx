import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CountryLabel } from '../src/country-label'
import { flagEmoji } from '../src/country-select/countries'

describe('CountryLabel', () => {
  it('shows the flag (hidden from screen readers) and the English name, and merges className', () => {
    const { container } = render(<CountryLabel code="AT" className="extra" />)
    expect(container.firstElementChild).toHaveClass('extra')
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe(flagEmoji('AT'))
    expect(screen.getByText('Austria')).toBeInTheDocument()
  })

  it('accepts a lower-case code and a locale', () => {
    render(<CountryLabel code="de" locale="de" />)
    expect(screen.getByText('Deutschland')).toBeInTheDocument()
  })

  it('hides the flag on request', () => {
    const { container } = render(<CountryLabel code="AT" hideFlag />)
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('survives bad data: empty code, unknown code, malformed locale', () => {
    const { container, rerender } = render(<CountryLabel code={null} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<CountryLabel code="" />)
    expect(container).toBeEmptyDOMElement()
    rerender(<CountryLabel code="not-a-country" />)
    expect(screen.getByText('NOT-A-COUNTRY')).toBeInTheDocument()
    rerender(<CountryLabel code="AT" locale="en_US" />)
    expect(screen.getByText('Austria')).toBeInTheDocument()
  })
})
