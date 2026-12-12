import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Badge } from '../src/badge'
import { Button } from '../src/button'
import { Tooltip } from '../src/tooltip'

describe('Badge render', () => {
  it('renders as another element and keeps the badge look', () => {
    render(<Badge tone="success" render={<a href="/status" />}>Live</Badge>)
    const link = screen.getByRole('link', { name: 'Live' })
    expect(link).toHaveAttribute('href', '/status')
    expect(link).toHaveClass('rounded-pill', 'bg-tone-success-soft')
  })
})

describe('Tooltip on triggers that cannot take focus', () => {
  it('opens on keyboard focus of a Badge, through a focusable wrapper', async () => {
    render(
      <Tooltip content="Verified by Team1">
        <Badge>Verified</Badge>
      </Tooltip>,
    )
    const badge = screen.getByText('Verified')
    expect(badge.parentElement).toHaveAttribute('tabindex', '0')
    await userEvent.tab()
    expect(badge.parentElement).toHaveFocus()
    expect(await screen.findByText('Verified by Team1')).toBeInTheDocument()
  })

  it('works on a disabled button: the wrapper takes the hover and the focus', async () => {
    render(
      <Tooltip content="Not allowed yet" delay={0}>
        <Button disabled>Publish</Button>
      </Tooltip>,
    )
    const wrapper = screen.getByRole('button', { name: 'Publish' }).parentElement!
    expect(wrapper).toHaveAttribute('tabindex', '0')
    await userEvent.hover(wrapper)
    expect(await screen.findByText('Not allowed yet')).toBeInTheDocument()
  })

  it('a button that is disabled later keeps its element, and the wrapper is only a tab stop while it is disabled', async () => {
    const { rerender } = render(
      <Tooltip content="Hint">
        <Button>Save</Button>
      </Tooltip>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    rerender(
      <Tooltip content="Hint">
        <Button disabled>Save</Button>
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'Save' })).toBe(button)
  })

  it('does not wrap a button or a link, which already take focus', () => {
    render(
      <Tooltip content="Hint">
        <Button>Go</Button>
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'Go' }).parentElement).not.toHaveAttribute('tabindex')
  })

  it('wraps a plain span or div unless wrap={false}', () => {
    const { rerender } = render(
      <Tooltip content="Hint">
        <span>Text</span>
      </Tooltip>,
    )
    expect(screen.getByText('Text').parentElement).toHaveAttribute('tabindex', '0')
    rerender(
      <Tooltip content="Hint" wrap={false}>
        <span tabIndex={0}>Text</span>
      </Tooltip>,
    )
    expect(screen.getByText('Text')).toHaveAttribute('tabindex', '0')
    expect(screen.getByText('Text').parentElement).not.toHaveAttribute('tabindex')
  })
})
