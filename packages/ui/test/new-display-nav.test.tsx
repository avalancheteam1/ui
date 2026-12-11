import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Accordion, AccordionItem } from '../src/accordion'
import { AvatarGroup } from '../src/avatar-group'
import { Banner } from '../src/banner'
import { Breadcrumbs } from '../src/breadcrumbs'
import { NotFound } from '../src/not-found'
import { SkipLink } from '../src/skip-link'
import { Stepper } from '../src/stepper'
import { TextLink } from '../src/text-link'
import { VisuallyHidden } from '../src/visually-hidden'

describe('new display and navigation components', () => {
  it('TextLink external opens safely and announces it', () => {
    render(<TextLink href="https://x.test" external>site</TextLink>)
    const a = screen.getByRole('link', { name: 'site (opens in a new tab)' })
    expect(a).toHaveAttribute('target', '_blank')
    expect(a).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('Accordion toggles a panel from a heading button', () => {
    render(<Accordion><AccordionItem title="Q" headingLevel="h2">Answer</AccordionItem></Accordion>)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    const btn = screen.getByRole('button', { name: 'Q' })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
  })

  it('Breadcrumbs marks the last item as current, not a link', () => {
    render(<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Here' }]} />)
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Here')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Here' })).toBeNull()
  })

  it('Banner picks the role by tone and dismisses', () => {
    const onDismiss = vi.fn()
    const { rerender } = render(<Banner>Hi</Banner>)
    expect(screen.getByRole('status')).toBeInTheDocument()
    rerender(<Banner tone="danger" onDismiss={onDismiss}>Bad</Banner>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onDismiss).toHaveBeenCalled()
  })

  it('Stepper marks state in text', () => {
    render(<Stepper current={1} steps={[{ label: 'A' }, { label: 'B' }, { label: 'C' }]} />)
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Completed: A')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[1]).toHaveTextContent('Current: B')
    expect(items[2]).toHaveTextContent('Upcoming: C')
  })

  it('AvatarGroup names the group and collapses the rest', () => {
    render(<AvatarGroup max={2} people={[{ name: 'Ada Lovelace' }, { name: 'Grace Hopper' }, { name: 'A B' }, { name: 'C D' }, { name: 'E F' }]} />)
    expect(screen.getByRole('group', { name: 'Ada Lovelace, Grace Hopper and 3 more' })).toBeInTheDocument()
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('+3')).toBeInTheDocument()
  })

  it('SkipLink, VisuallyHidden and NotFound render', () => {
    render(<><SkipLink /><VisuallyHidden as="p">hidden</VisuallyHidden><NotFound backHref="/" /></>)
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main')
    expect(screen.getByText('hidden')).toHaveClass('sr-only')
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go back' })).toHaveAttribute('href', '/')
  })
})
