import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AccordionItem, Accordion } from '../src/accordion'
import { SidebarNav } from '../src/app-shell'
import { ColorDot } from '../src/color-dot'
import { DataTable } from '../src/data-table'
import { EmptyState } from '../src/empty-state'
import { ListState } from '../src/list-state'
import { RankedList } from '../src/ranked-list'
import { Stepper } from '../src/stepper'
import { Timeline } from '../src/timeline'
import { TrendChip } from '../src/trend-chip'

describe('ListState loadingState and keepContent', () => {
  it('shows a custom loading slot instead of the spinner', () => {
    render(<ListState loading loadingState={<p>skeleton</p>}>rows</ListState>)
    expect(screen.getByText('skeleton')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })
  it('keepContent keeps the rows while refetching, dimmed and busy', () => {
    const { container } = render(<ListState loading keepContent>rows</ListState>)
    expect(screen.getByText('rows')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true')
    expect(container.firstElementChild).toHaveClass('opacity-60')
  })
  it('keepContent still shows the loading state when there is nothing to keep', () => {
    render(<ListState loading keepContent empty>rows</ListState>)
    expect(screen.queryByText('rows')).not.toBeInTheDocument()
  })
})

describe('DataTable hideBelow', () => {
  it('hides a column below its breakpoint, header and cells', () => {
    render(<DataTable columns={[{ key: 'a', label: 'A' }, { key: 'b', label: 'B', hideBelow: 'md' }]} data={[{ id: '1', a: 'x', b: 'y' }]} rowKey={(r) => r.id} />)
    expect(screen.getByRole('columnheader', { name: 'B' })).toHaveClass('max-md:hidden')
    expect(screen.getByText('y').closest('td')).toHaveClass('max-md:hidden')
    expect(screen.getByRole('columnheader', { name: 'A' })).not.toHaveClass('max-md:hidden')
  })
})

describe('RankedList sublabel and leading', () => {
  it('shows a second line and a leading mark in a list and in a table', () => {
    const items = [{ id: '1', name: 'Vienna', city: 'Austria' }]
    const props = { items, rowKey: (i: (typeof items)[0]) => i.id, label: (i: (typeof items)[0]) => i.name, sublabel: (i: (typeof items)[0]) => i.city, leading: () => <ColorDot color="red" label="Level 3" />, values: () => ['12'] }
    const { rerender } = render(<RankedList {...props} />)
    expect(screen.getByText('Austria')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Level 3' })).toBeInTheDocument()
    rerender(<RankedList {...props} columns={['Points']} />)
    expect(screen.getByText('Austria')).toBeInTheDocument()
  })
})

describe('TrendChip and ColorDot', () => {
  it('a rise is good, a fall is bad, inverse flips it, and the sign and arrow carry the direction', () => {
    const { container, rerender } = render(<TrendChip value={12} format={(n) => `${n}%`} />)
    expect(screen.getByText('+12%')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('text-tone-success')
    rerender(<TrendChip value={-3} format={(n) => `${n}%`} />)
    expect(screen.getByText('-3%')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('text-tone-danger')
    rerender(<TrendChip value={-3} inverse />)
    expect(container.firstElementChild).toHaveClass('text-tone-success')
    rerender(<TrendChip value={0} />)
    expect(container.firstElementChild).toHaveClass('text-tone-neutral')
  })
  it('renders nothing for a missing value', () => {
    const { container } = render(<TrendChip value={NaN} />)
    expect(container).toBeEmptyDOMElement()
  })
  it('ColorDot is decorative without a label and an image with one', () => {
    const { container, rerender } = render(<ColorDot color="#ff0000" />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstElementChild).toHaveStyle({ backgroundColor: '#ff0000' })
    rerender(<ColorDot color="#ff0000" label="Gold" />)
    expect(screen.getByRole('img', { name: 'Gold' })).toBeInTheDocument()
  })
})

describe('Timeline states, children, no date, cat tones, month groups', () => {
  it('marks the active stage and names upcoming ones, with children and without a date', () => {
    const { container } = render(
      <Timeline
        items={[
          { id: '1', title: 'Applied' },
          { id: '2', title: 'Interview', state: 'active', tone: 'cat-2', children: <p>Round 2 of 3</p> },
          { id: '3', title: 'Offer', state: 'upcoming' },
        ]}
      />,
    )
    expect(container.querySelector('time')).toBeNull()
    expect(screen.getByText('Interview').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('Current:')).toHaveClass('sr-only')
    expect(screen.getByText('Upcoming:')).toHaveClass('sr-only')
    expect(screen.getByText('Round 2 of 3')).toBeInTheDocument()
    expect(container.querySelectorAll('li')[1]!.querySelector('span[aria-hidden].rounded-control')).toHaveClass('bg-tone-cat-2-soft')
  })
  it('groupByMonth puts a heading above each month', () => {
    render(
      <Timeline
        groupByMonth
        items={[
          { id: '1', title: 'A', at: '2026-03-02T10:00:00Z' },
          { id: '2', title: 'B', at: '2026-03-20T10:00:00Z' },
          { id: '3', title: 'C', at: '2026-04-05T10:00:00Z' },
        ]}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
  })
})

describe('Stepper onStepClick', () => {
  it('completed steps are buttons, the current and later ones are not', async () => {
    const onStepClick = vi.fn()
    render(<Stepper current={2} onStepClick={onStepClick} steps={[{ label: 'Details' }, { label: 'Plan' }, { label: 'Pay' }, { label: 'Done' }]} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }))
    expect(onStepClick).toHaveBeenCalledWith(1)
    expect(screen.queryByRole('button', { name: /Pay/ })).not.toBeInTheDocument()
  })
  it('clickable="all" makes every step but the current one a button', async () => {
    const onStepClick = vi.fn()
    render(<Stepper current={1} clickable="all" onStepClick={onStepClick} steps={[{ label: 'Lead' }, { label: 'Proposal' }, { label: 'Won' }]} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: /Won/ }))
    expect(onStepClick).toHaveBeenCalledWith(2)
    expect(screen.queryByRole('button', { name: /Proposal/ })).not.toBeInTheDocument()
  })
})

describe('Accordion actions', () => {
  it('puts buttons beside the trigger, not inside it', async () => {
    const onDelete = vi.fn()
    render(
      <Accordion>
        <AccordionItem value="a" title="Row" actions={<button type="button" aria-label="Delete row" onClick={onDelete} />}>
          body
        </AccordionItem>
      </Accordion>,
    )
    const del = screen.getByRole('button', { name: 'Delete row' })
    expect(screen.getByRole('button', { name: 'Row' })).not.toContainElement(del)
    await userEvent.click(del)
    expect(onDelete).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Row' })).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('SidebarNav collapsible sections', () => {
  const sections = [
    { title: 'Guides', collapsible: true, items: [{ label: 'Intro', href: '/intro' }] },
    { title: 'API', collapsible: true, defaultCollapsed: true, items: [{ label: 'Auth', href: '/auth' }] },
  ]
  it('the title is a button with aria-expanded that hides its section', async () => {
    render(<SidebarNav sections={sections} />)
    const api = screen.getByRole('button', { name: 'API' })
    expect(api).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Auth')).not.toBeVisible()
    await userEvent.click(api)
    expect(api).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Auth')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Guides' }))
    expect(screen.getByText('Intro')).not.toBeVisible()
  })
  it('a collapsed-by-default section opens when it holds the active item', () => {
    render(<SidebarNav sections={[{ ...sections[1]!, items: [{ label: 'Auth', href: '/auth', active: true }] }]} />)
    expect(screen.getByRole('button', { name: 'API' })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('EmptyState compact', () => {
  it('uses less padding and a smaller title', () => {
    const { container } = render(<EmptyState title="Nothing" size="compact" />)
    expect(container.firstElementChild).toHaveClass('py-6')
    expect(container.firstElementChild).not.toHaveClass('py-12')
  })
})
