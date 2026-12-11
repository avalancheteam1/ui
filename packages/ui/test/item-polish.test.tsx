import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CheckboxList } from '../src/checkbox-list'
import { Pagination } from '../src/pagination'
import { ProgressBar } from '../src/progress-bar'
import { SearchSelect } from '../src/search-select'
import { Spinner } from '../src/spinner'

describe('Spinner', () => {
  it('className size wins', () => {
    render(<Spinner className="size-3" />)
    const c = screen.getByRole('status').className
    expect(c).toContain('size-3')
    expect(c).not.toContain('size-6')
  })
})

describe('ProgressBar', () => {
  it('track/fill classes and completeTone', () => {
    const { rerender } = render(<ProgressBar aria-label="p" value={50} trackClassName="t-x" fillClassName="f-x" completeTone="success" />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveClass('t-x')
    expect(bar.firstElementChild).toHaveClass('f-x', 'bg-accent')
    rerender(<ProgressBar aria-label="p" value={100} completeTone="success" />)
    expect(screen.getByRole('progressbar').firstElementChild).toHaveClass('bg-tone-success')
  })
})

describe('Pagination', () => {
  it('hides on a single page unless turned off', () => {
    const { container, rerender } = render(<Pagination page={1} pageCount={1} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<Pagination page={1} pageCount={1} hideOnSinglePage={false} />)
    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })
})

describe('CheckboxList', () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ value: `v${i}`, label: `Opt ${i}` }))
  it("searchable 'auto' shows the search box from 8 options", () => {
    const { rerender } = render(<CheckboxList aria-label="x" options={many.slice(0, 7)} />)
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    rerender(<CheckboxList aria-label="x" options={many} />)
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
  })
  it('showCount announces the selection', () => {
    render(<CheckboxList aria-label="x" options={many.slice(0, 3)} defaultValue={['v0', 'v1']} showCount />)
    expect(screen.getByText('2 selected')).toHaveAttribute('aria-live', 'polite')
  })
})

describe('search normalisation', () => {
  const opts = [{ value: 'a', label: '0308' }, { value: 'b', label: 'abc' }, { value: 'c', label: 'zzz' }]
  it.each([['03.08', '0308'], ['AB c', 'abc']])('"%s" finds %s', async (q, hit) => {
    const user = userEvent.setup()
    render(<SearchSelect aria-label="Code" options={opts} />)
    await user.click(screen.getByRole('combobox', { name: 'Code' }))
    await user.type(await screen.findByRole('combobox', { name: /search/i }), q)
    expect(await screen.findByRole('option', { name: hit })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'zzz' })).not.toBeInTheDocument()
  })
})
