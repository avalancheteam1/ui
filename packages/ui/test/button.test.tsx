import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'

describe('Button', () => {
  it('fires onClick when idle', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('loading sets aria-busy and disabled and does not fire clicks', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: /Save/ })
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('is not busy by default', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy')
  })

  it('render prop renders a link with href', () => {
    render(<Button render={<a href="/docs" />}>Docs</Button>)
    const link = screen.getByRole('link', { name: 'Docs' })
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '/docs')
  })

  it('a loading link does not fire clicks', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick} render={<a href="/docs" />}>
        Docs
      </Button>,
    )
    await userEvent.click(screen.getByRole('link', { name: /Docs/ }))
    expect(onClick).not.toHaveBeenCalled()
  })
})
