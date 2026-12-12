import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { PageLoader } from '../src/page-loader'

describe('PageLoader', () => {
  it('shows the default label in a single status region', () => {
    render(<PageLoader />)
    const statuses = screen.getAllByRole('status')
    expect(statuses).toHaveLength(1)
    expect(screen.getByText('Loading', { selector: 'p' })).toBeVisible()
  })

  it('announces the text once, without the spinner text', () => {
    const { container } = render(<PageLoader />)
    expect(container.querySelector('.sr-only')?.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('shows a custom label', () => {
    render(<PageLoader label="Loading members" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading members')
    expect(screen.queryByText('Loading', { selector: 'p' })).toBeNull()
  })

  it('reads the default from labels and the provider', () => {
    const { rerender } = render(<PageLoader labels={{ loading: 'Lädt' }} />)
    expect(screen.getByText('Lädt', { selector: 'p' })).toBeInTheDocument()
    rerender(
      <LabelsProvider labels={{ pageLoader: { loading: 'Chargement' } }}>
        <PageLoader />
      </LabelsProvider>,
    )
    expect(screen.getByText('Chargement', { selector: 'p' })).toBeInTheDocument()
  })

  it('merges className and spreads props', () => {
    render(<PageLoader className="min-h-40" data-testid="loader" />)
    const el = screen.getByTestId('loader')
    expect(el).toHaveClass('min-h-40')
    expect(el).not.toHaveClass('min-h-100')
  })
})
