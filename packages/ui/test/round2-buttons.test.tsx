import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BackLink } from '../src/back-link'
import { Button } from '../src/button'
import { NavTab, NavTabs } from '../src/nav-tabs'

describe('plain buttons', () => {
  it('Button plain keeps type and focus ring, drops size classes', () => {
    render(<Button variant="plain" size="lg">Card</Button>)
    const b = screen.getByRole('button', { name: 'Card' })
    expect(b).toHaveAttribute('type', 'button')
    expect(b.className).toContain('focus-visible:outline-2')
    expect(b.className).not.toMatch(/\b(h-control|px-)/)
  })

  it('BackLink is a button without href, a link with it', () => {
    const { rerender } = render(<BackLink />)
    expect(screen.getByRole('button', { name: /Back/ })).toHaveAttribute('type', 'button')
    rerender(<BackLink href="/x" />)
    expect(screen.getByRole('link', { name: /Back/ })).toBeInTheDocument()
  })

  it('NavTab is a button without href and keeps aria-current', () => {
    render(
      <NavTabs aria-label="n">
        <NavTab active>One</NavTab>
        <NavTab href="/b">Two</NavTab>
      </NavTabs>,
    )
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Two' })).toBeInTheDocument()
  })
})
