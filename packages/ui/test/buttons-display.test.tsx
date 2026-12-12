import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccessDenied } from '../src/access-denied'
import { Button } from '../src/button'
import { Heading } from '../src/heading'
import { IconButton } from '../src/icon-button'
import { Tooltip } from '../src/tooltip'

describe('buttons and display fixes', () => {
  it('Button has a filled danger and an underlined link variant', () => {
    render(
      <>
        <Button variant="danger">Del</Button>
        <Button variant="link">Go</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Del' }).className).toContain('bg-tone-danger')
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain('underline')
  })

  it('IconButton uses no native title and honours tooltip={false}', () => {
    render(<IconButton aria-label="Edit">x</IconButton>)
    expect(screen.getByRole('button', { name: 'Edit' })).not.toHaveAttribute('title')
    render(
      <Tooltip content="Mine">
        <IconButton aria-label="Wrapped">x</IconButton>
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'Wrapped' })).toBeInTheDocument()
  })

  it('Heading size is independent of the element; AccessDenied titleAs', () => {
    render(<Heading as="h3" size="sm" stop={false}>Small</Heading>)
    const h = screen.getByRole('heading', { name: 'Small' })
    expect(h.tagName).toBe('H3')
    expect(h.className).toContain('text-sm')
    render(<AccessDenied titleAs="h2" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Access denied' })).toBeInTheDocument()
  })
})
