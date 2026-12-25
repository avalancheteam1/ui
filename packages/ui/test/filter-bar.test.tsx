import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterBar } from '../src/filter-bar'

const toggle = () => screen.getByRole('button', { name: /^Filters/ })
const filters = () => document.getElementById(toggle().getAttribute('aria-controls')!)!

describe('FilterBar', () => {
  it('hides the filters on a phone until the button opens them', async () => {
    const onOpenChange = vi.fn()
    render(<FilterBar search={<input aria-label="Search" />} end={<button>Display</button>} onOpenChange={onOpenChange} className="extra"><select aria-label="Status" /></FilterBar>)
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    expect(toggle().parentElement).toHaveClass('extra')
    expect(filters()).toHaveClass('max-sm:hidden')
    expect(filters()).toContainElement(screen.getByLabelText('Status'))
    expect(filters()).not.toContainElement(screen.getByLabelText('Search'))
    expect(filters()).not.toContainElement(screen.getByText('Display'))
    await userEvent.click(toggle())
    expect(toggle()).toHaveAttribute('aria-expanded', 'true')
    expect(filters()).not.toHaveClass('max-sm:hidden')
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('starts open with the count when a filter is set', () => {
    render(<FilterBar activeCount={2}><i /></FilterBar>)
    expect(toggle()).toHaveAccessibleName('Filters (2)')
    expect(toggle()).toHaveAttribute('aria-expanded', 'true')
  })

  it('takes labels and a controlled open', async () => {
    render(<FilterBar open={false} labels={{ filters: (n) => `Filters: ${n} aktiv` }}><i /></FilterBar>)
    expect(toggle()).toHaveAccessibleName('Filters: 0 aktiv')
    await userEvent.click(toggle())
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
  })
})
