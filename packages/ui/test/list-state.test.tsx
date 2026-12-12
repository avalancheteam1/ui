import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ListState } from '../src/list-state'

describe('ListState filtered empty state', () => {
  it('says that no results match the filters', () => {
    render(<ListState empty filtered />)
    expect(screen.getByText('No results match these filters')).toBeInTheDocument()
    expect(screen.queryByText('Nothing here yet')).toBeNull()
  })

  it('shows Clear filters that calls onClearFilters', () => {
    const onClearFilters = vi.fn()
    render(<ListState empty filtered onClearFilters={onClearFilters} />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onClearFilters).toHaveBeenCalledOnce()
  })

  it('shows no button without a handler', () => {
    render(<ListState empty filtered />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('leaves the unfiltered empty state unchanged, even with a handler', () => {
    render(<ListState empty onClearFilters={() => {}} />)
    expect(screen.getByText('Nothing here yet')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('lets a custom emptyState and emptyTitle win, and reads labels', () => {
    const { rerender } = render(<ListState empty filtered onClearFilters={() => {}} emptyState={<p>Custom</p>} />)
    expect(screen.getByText('Custom')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<ListState empty filtered emptyTitle="No members match" />)
    expect(screen.getByText('No members match')).toBeInTheDocument()
    rerender(<ListState empty filtered onClearFilters={() => {}} labels={{ filteredEmptyTitle: 'Keine Treffer', clearFilters: 'Filter zurücksetzen' }} />)
    expect(screen.getByText('Keine Treffer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filter zurücksetzen' })).toBeInTheDocument()
  })

  it('shows the list when not empty, even when filtered', () => {
    render(
      <ListState filtered>
        <p>Row</p>
      </ListState>,
    )
    expect(screen.getByText('Row')).toBeInTheDocument()
  })
})
