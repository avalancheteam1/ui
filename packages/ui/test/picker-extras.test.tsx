import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Combobox } from '../src/combobox'
import { CountrySelect } from '../src/country-select'
import { IconPicker } from '../src/icon-picker'
import { Pagination } from '../src/pagination'
import { SearchInput } from '../src/search-input'
import { SearchSelect } from '../src/search-select'

const options = [
  { value: 'vie', label: 'Vienna', group: 'Europe', keywords: ['Wien'] },
  { value: 'ist', label: 'Istanbul', group: 'Europe' },
  { value: 'los', label: 'Lagos', group: 'Africa' },
]

describe('Combobox extras', () => {
  it('matches keywords and lists options under group headings', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="City" options={options} />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    await user.keyboard('wien')
    expect(await screen.findByRole('option', { name: 'Vienna' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Istanbul' })).not.toBeInTheDocument()
    await user.clear(screen.getByRole('combobox', { name: 'City' }))
    await user.keyboard('afr')
    const group = await screen.findByRole('group', { name: 'Africa' })
    expect(within(group).getByRole('option', { name: 'Lagos' })).toBeInTheDocument()
  })

  it('offers a create row for unknown text and calls onCreate', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="City" options={options} onCreate={onCreate} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    await user.keyboard('Seoul')
    await user.click(await screen.findByRole('option', { name: 'Add “Seoul”' }))
    expect(onCreate).toHaveBeenCalledWith('Seoul')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('filter={false} shows options as given and reports the search text', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    render(<Combobox aria-label="City" options={options} filter={false} onSearchChange={onSearchChange} />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    await user.keyboard('zz')
    expect(onSearchChange).toHaveBeenLastCalledWith('zz')
    expect(await screen.findByRole('option', { name: 'Lagos' })).toBeInTheDocument()
  })

  it('CountrySelect matches ISO codes', async () => {
    const user = userEvent.setup()
    render(<CountrySelect aria-label="Country" codes={['AT', 'DE', 'NG']} />)
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    await user.keyboard('ng')
    expect(await screen.findByRole('option', { name: /Nigeria/ })).toBeInTheDocument()
  })
})

describe('SearchSelect extras', () => {
  it('defaultOptions is the shortlist until the user types', async () => {
    const user = userEvent.setup()
    render(<SearchSelect aria-label="City" options={options} defaultOptions={[options[2]!]} />)
    await user.click(screen.getByRole('combobox', { name: 'City' }))
    expect(await screen.findByRole('option', { name: 'Lagos' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Vienna' })).not.toBeInTheDocument()
    await user.keyboard('vie')
    expect(await screen.findByRole('option', { name: 'Vienna' })).toBeInTheDocument()
  })

  it('clearable shows a clear button that resets the value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SearchSelect aria-label="City" options={options} defaultValue="los" clearable onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange).toHaveBeenCalledWith(null)
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
  })
})

describe('SearchInput onSearch', () => {
  it('debounces typing, fires at once on Enter and on clear', () => {
    vi.useFakeTimers()
    try {
      const onSearch = vi.fn()
      render(<SearchInput aria-label="Search" onSearch={onSearch} searchDelay={300} />)
      const input = screen.getByRole('searchbox', { name: 'Search' })
      fireEvent.change(input, { target: { value: 'a' } })
      fireEvent.change(input, { target: { value: 'ab' } })
      expect(onSearch).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(300))
      expect(onSearch).toHaveBeenCalledTimes(1)
      expect(onSearch).toHaveBeenLastCalledWith('ab')
      fireEvent.change(input, { target: { value: 'abc' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(onSearch).toHaveBeenLastCalledWith('abc')
      fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
      expect(onSearch).toHaveBeenLastCalledWith('')
      act(() => vi.advanceTimersByTime(300))
      expect(onSearch).toHaveBeenCalledTimes(3)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('IconPicker options', () => {
  it('searches a custom catalogue by keyword and shows labels', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <IconPicker
        defaultOpen
        trigger={null}
        showLabels
        onValueChange={onValueChange}
        options={[
          { value: 'x', label: 'X', keywords: ['twitter'], icon: <svg /> },
          { value: 'tg', label: 'Telegram', icon: <svg /> },
        ]}
      />,
    )
    await user.type(screen.getByRole('searchbox', { name: 'Search icons' }), 'twit')
    expect(screen.queryByRole('button', { name: 'Telegram' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'X' }))
    expect(onValueChange).toHaveBeenCalledWith('x')
  })
})

describe('Pagination extras', () => {
  it('renderLink turns enabled controls into links', () => {
    render(<Pagination page={2} pageCount={3} renderLink={(p) => <a href={`?page=${p}`} />} />)
    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute('href', '?page=1')
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '?page=3')
  })

  it('unknown total: summary plus hasMore-driven next', () => {
    const onPageChange = vi.fn()
    render(<Pagination page={1} hasMore onPageChange={onPageChange} />)
    expect(screen.getByText('Page 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('compact variant shows Page X of Y without page buttons', () => {
    render(<Pagination page={2} pageCount={5} variant="compact" onPageChange={() => {}} />)
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Page 3' })).not.toBeInTheDocument()
  })
})

describe('SearchSelect className', () => {
  it('styles the outermost element whether or not clearable', async () => {
    const { SearchSelect } = await import('../src/search-select')
    for (const clearable of [false, true]) {
      const { container, unmount } = render(<SearchSelect aria-label="X" options={[]} clearable={clearable} className="custom" />)
      expect(container.firstElementChild).toHaveClass('custom')
      unmount()
    }
  })

  it('accepts invalid as aria-invalid', async () => {
    const { SearchSelect } = await import('../src/search-select')
    render(<SearchSelect aria-label="Y" options={[]} invalid />)
    expect(screen.getByRole('combobox', { name: 'Y' })).toHaveAttribute('aria-invalid', 'true')
  })
})
