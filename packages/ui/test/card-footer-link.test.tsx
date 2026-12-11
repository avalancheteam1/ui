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
})
