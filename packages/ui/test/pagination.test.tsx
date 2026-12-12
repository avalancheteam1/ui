import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { Pagination } from '../src/pagination'

const nav = () => screen.getByRole('navigation')

describe('Pagination item range', () => {
  it('shows the range of the current page', () => {
    render(<Pagination page={2} pageCount={7} totalItems={340} pageSize={50} />)
    expect(nav()).toHaveTextContent('Showing 51–100 of 340')
  })

  it('ends the last partial page at the total', () => {
    render(<Pagination page={7} pageCount={7} totalItems={340} pageSize={50} />)
    expect(nav()).toHaveTextContent('Showing 301–340 of 340')
  })

  it('clamps a page past the end to the last page', () => {
    render(<Pagination page={99} hasMore={false} totalItems={340} pageSize={50} />)
    expect(nav()).toHaveTextContent('Showing 301–340 of 340')
  })

  it('says so when there are no items', () => {
    render(<Pagination page={1} hasMore={false} totalItems={0} pageSize={50} />)
    expect(nav()).toHaveTextContent('No items')
  })

  it.each([
    ['NaN total', Number.NaN, 50],
    ['negative total', -5, 50],
    ['zero page size', 340, 0],
    ['NaN page size', 340, Number.NaN],
    ['missing page size', 340, undefined],
  ])('renders no range for %s', (_, totalItems, pageSize) => {
    render(<Pagination page={2} pageCount={7} totalItems={totalItems} pageSize={pageSize} />)
    expect(nav()).not.toHaveTextContent(/Showing|No items/)
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument()
  })

  it('falls back to the first page for a NaN page', () => {
    render(<Pagination page={Number.NaN} hasMore totalItems={340} pageSize={50} />)
    expect(nav()).toHaveTextContent('Showing 1–50 of 340')
  })

  it('formats numbers in the provider locale and takes a custom label', () => {
    const { unmount } = render(
      <LabelsProvider locale="de-DE">
        <Pagination page={2} pageCount={3} totalItems={2500} pageSize={1000} />
      </LabelsProvider>,
    )
    expect(nav()).toHaveTextContent('Showing 1.001–2.000 of 2.500')
    unmount()
    render(<Pagination page={2} pageCount={3} totalItems={25} pageSize={10} labels={{ range: (f, t, n) => `${f}-${t} von ${n}` }} />)
    expect(nav()).toHaveTextContent('11-20 von 25')
  })

  it('shows no range without the new props', () => {
    render(<Pagination page={2} pageCount={7} />)
    expect(nav()).not.toHaveTextContent(/Showing/)
  })

  it('keeps the range when hideOnSinglePage hides the controls', () => {
    const { rerender } = render(<Pagination page={1} pageCount={1} totalItems={30} pageSize={50} hideOnSinglePage />)
    expect(screen.getByText('Showing 1–30 of 30')).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    rerender(<Pagination page={1} pageCount={0} totalItems={0} pageSize={50} hideOnSinglePage />)
    expect(screen.getByText('No items')).toBeInTheDocument()
  })

  it('passes the remaining props to the lone range text', () => {
    render(<Pagination id="pages" data-x="1" page={1} pageCount={1} totalItems={30} pageSize={50} />)
    const range = screen.getByText('Showing 1–30 of 30').closest('p')!
    expect(range).toHaveAttribute('id', 'pages')
    expect(range).toHaveAttribute('data-x', '1')
  })
})
