import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CardFooterLink } from '../src/card-footer-link'

describe('CardFooterLink', () => {
  it('renders a link, or the render element', () => {
    render(
      <>
        <CardFooterLink href="/all" />
        <CardFooterLink render={<button type="button" />}>More</CardFooterLink>
      </>,
    )
    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/all')
    expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument()
  })

  it('lays out an icon child inline with its text', () => {
    render(
      <CardFooterLink href="/all">
        <svg data-testid="icon" aria-hidden="true" />
        Open
      </CardFooterLink>,
    )
    const label = screen.getByTestId('icon').parentElement!
    // A block svg in a plain span breaks the line; the label span is an inline flex row instead.
    expect(label).toHaveClass('inline-flex', 'items-center')
    expect(screen.getByText('Open').tagName).toBe('SPAN')
  })
})
