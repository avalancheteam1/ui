import { act, render, renderHook, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { autoLayoutKey, DataTable, toggleSelection, useTableUrlState, type Column } from '../src/data-table'
import { Pagination } from '../src/pagination'

interface Person {
  id: string
  name: string
  city: string
  score: number
}

const people: Person[] = [
  { id: 'a', name: 'Carol', city: 'Lagos', score: 7 },
  { id: 'b', name: 'Alice', city: 'Vienna', score: 10 },
  { id: 'c', name: 'Eve', city: 'Lima', score: 2 },
  { id: 'd', name: 'Bob', city: 'Vienna', score: 9 },
  { id: 'e', name: 'Dave', city: 'Oslo', score: 5 },
]

const columns: Column<Person>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'city', label: 'City' },
  { key: 'score', label: 'Score', sortable: true, firstSortDir: 'desc' },
]

const rowKey = (p: Person) => p.id

/** Names in body row order. */
function names() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent)
}

describe('DataTable sorting', () => {
  it('sorts ascending then descending and updates aria-sort', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    const header = screen.getByRole('columnheader', { name: 'Name' })
    expect(header).not.toHaveAttribute('aria-sort')

    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    expect(names()).toEqual(['Alice', 'Bob', 'Carol', 'Dave', 'Eve'])

    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(names()).toEqual(['Eve', 'Dave', 'Carol', 'Bob', 'Alice'])
  })

  it('compares numbers numerically and honours firstSortDir', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    const header = screen.getByRole('columnheader', { name: 'Score' })
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(names()).toEqual(['Alice', 'Bob', 'Carol', 'Dave', 'Eve'])
  })
})

describe('DataTable search', () => {
  it('noResults replaces the built-in message and keeps Clear search', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} noResults={(q) => <p>Nothing for {q}</p>} />)
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'zzz')
    expect(screen.getByText('Nothing for zzz')).toBeInTheDocument()
    expect(screen.queryByText(/No results for/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Clear search' }).length).toBeGreaterThan(0)
  })

  it('filters rows, shows the empty slot, and resets to page 1', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} pageSize={1} empty={<p>Nobody here</p>} />)
    await user.click(screen.getByRole('button', { name: 'Page 2' }))
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'vienna')
    expect(names()).toEqual(['Alice'])
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')

    await user.clear(screen.getByRole('searchbox', { name: 'Search' }))
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'zzz')
    expect(screen.getByText('No results for “zzz”')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Clear search' }).at(-1)!)
    expect(screen.queryByText('Nobody here')).not.toBeInTheDocument()
    expect(names()).toHaveLength(1)
  })
})

describe('DataTable pagination', () => {
  it('shows the right slice and page count', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} pageSize={2} />)
    expect(names()).toEqual(['Carol', 'Alice'])
    expect(screen.getAllByRole('button', { name: /^Page \d+$/ })).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(names()).toEqual(['Dave'])
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute('aria-disabled', 'true')

    await user.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(names()).toEqual(['Eve', 'Bob'])
  })
})

describe('DataTable controlled mode', () => {
  it('reports sort, search and page changes without changing rows itself', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const onSearchChange = vi.fn()
    const onPageChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={rowKey}
        pageSize={2}
        sort={null}
        onSortChange={onSortChange}
        search="vienna"
        onSearchChange={onSearchChange}
        page={1}
        onPageChange={onPageChange}
      />,
    )
    expect(names()).toEqual(['Alice', 'Bob'])

    await user.click(within(screen.getByRole('columnheader', { name: 'Name' })).getByRole('button'))
    expect(onSortChange).toHaveBeenCalledWith({ key: 'name', dir: 'asc' })
    expect(screen.getByRole('columnheader', { name: 'Name' })).not.toHaveAttribute('aria-sort')

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'x')
    expect(onSearchChange).toHaveBeenCalledWith('viennax')
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('vienna')

    expect(names()).toEqual(['Alice', 'Bob'])
  })

  it('does not slice or move the page by itself when page is controlled', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} pageSize={2} page={2} onPageChange={onPageChange} />)
    expect(names()).toEqual(['Eve', 'Bob'])
    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(onPageChange).toHaveBeenCalledWith(3)
    expect(names()).toEqual(['Eve', 'Bob'])
  })

  it('manual mode renders data as given (server-side) and uses totalRows for the page count', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={people.slice(0, 2)}
        rowKey={rowKey}
        manual
        totalRows={50}
        pageSize={2}
        page={1}
        onPageChange={onPageChange}
        sort={{ key: 'name', dir: 'desc' }}
      />,
    )
    expect(names()).toEqual(['Carol', 'Alice'])
    expect(screen.getByRole('button', { name: 'Page 25' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})

describe('DataTable selection and columns', () => {
  it('selects rows and the whole page with checkboxes', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(
      <DataTable columns={columns} data={people} rowKey={rowKey} pageSize={2} selectable onSelectedChange={onSelectedChange} />,
    )
    await user.click(screen.getByRole('checkbox', { name: 'Select Carol' }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['a'])

    await user.click(screen.getByRole('checkbox', { name: 'Select all on this page' }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['a', 'b'])
  })

  it('hides a column from the columns menu but keeps one visible', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    await user.click(screen.getByRole('button', { name: 'Table columns' }))
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'City' }))
    expect(screen.queryByRole('columnheader', { name: 'City' })).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument()
  })

  it('starts with defaultHidden columns hidden', () => {
    render(<DataTable columns={[columns[0]!, { key: 'city', label: 'City', defaultHidden: true }]} data={people} rowKey={rowKey} />)
    expect(screen.queryByRole('columnheader', { name: 'City' })).not.toBeInTheDocument()
  })

  it('shows a loading status instead of the empty slot', () => {
    render(<DataTable columns={columns} data={[]} loading />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('No data found')).not.toBeInTheDocument()
  })
})

describe('DataTable parity features', () => {
  it('toggleSelection selects a range on shift and deselects it again', () => {
    const order = ['a', 'b', 'c', 'd']
    expect(toggleSelection(order, ['a'], 'c', 'a', true)).toEqual(['a', 'b', 'c'])
    expect(toggleSelection(order, ['a', 'b', 'c'], 'b', 'a', true)).toEqual(['c'])
    expect(toggleSelection(order, [], 'd', null, true)).toEqual(['d'])
  })

  it('shift-click on a row checkbox selects the range', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} selectable onSelectedChange={onSelectedChange} />)
    await user.click(screen.getByRole('checkbox', { name: 'Select Carol' }))
    await user.keyboard('{Shift>}')
    await user.click(screen.getByRole('checkbox', { name: 'Select Eve' }))
    await user.keyboard('{/Shift}')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['a', 'b', 'c'])
  })

  it('shows the selection bar with actions and clears it', async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={rowKey}
        selectable
        defaultSelected={['a', 'gone']}
        selectionActions={(ids) => <button type="button">Delete {ids.join(',')}</button>}
      />,
    )
    // Keys no longer in data drop out of the selection.
    expect(screen.getByText('1 selected')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete a' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.queryByText('1 selected')).not.toBeInTheDocument()
  })

  it('shows the item count by default and hides it with showCount={false} or no rows', () => {
    const { rerender } = render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    expect(screen.getByText('5 items')).toBeInTheDocument()
    rerender(<DataTable columns={columns} data={people.slice(0, 1)} rowKey={rowKey} />)
    expect(screen.getByText('1 item')).toBeInTheDocument()
    rerender(<DataTable columns={columns} data={people} rowKey={rowKey} showCount={false} />)
    expect(screen.queryByText('5 items')).not.toBeInTheDocument()
    rerender(<DataTable columns={columns} data={[]} />)
    expect(screen.queryByText(/items?$/)).not.toBeInTheDocument()
  })

  it('puts the columns menu in the header row', () => {
    render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    const headerRow = screen.getAllByRole('row')[0]!
    expect(within(headerRow).getByRole('button', { name: 'Table columns' })).toBeInTheDocument()
  })

  it('collapses after N rows with a show-more toggle', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} collapseAfter={2} />)
    expect(names()).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Show 3 more' }))
    expect(names()).toHaveLength(5)
    await user.click(screen.getByRole('button', { name: 'Show less' }))
    expect(names()).toHaveLength(2)
  })

  it('shows a row count and applies rowClassName', () => {
    render(<DataTable columns={columns} data={people} rowKey={rowKey} labels={{ count: (n) => `${n} people` }} rowClassName={(p) => (p.score > 8 ? 'hot' : undefined)} />)
    expect(screen.getByText('5 people')).toBeInTheDocument()
    expect(document.querySelectorAll('tr.hot')).toHaveLength(2)
  })

  it('persists hidden columns under layoutKey and resets them', async () => {
    localStorage.clear()
    const user = userEvent.setup()
    const { unmount } = render(<DataTable columns={columns} data={people} rowKey={rowKey} layoutKey="people" />)
    await user.click(screen.getByRole('button', { name: 'Table columns' }))
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'City' }))
    unmount()

    render(<DataTable columns={columns} data={people} rowKey={rowKey} layoutKey="people" />)
    expect(screen.queryByRole('columnheader', { name: 'City' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Table columns' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Reset columns' }))
    expect(screen.getByRole('columnheader', { name: 'City' })).toBeInTheDocument()
    expect(localStorage.getItem('t1-table-layout:people')).toBeNull()
  })

  it('layoutKey="auto" keys by path plus column set', async () => {
    localStorage.clear()
    expect(autoLayoutKey('/a', ['x', 'y'])).not.toBe(autoLayoutKey('/a', ['x', 'z']))
    expect(autoLayoutKey('/a', ['x', 'y'])).not.toBe(autoLayoutKey('/b', ['x', 'y']))
    const user = userEvent.setup()
    const { unmount } = render(<DataTable columns={columns} data={people} rowKey={rowKey} layoutKey="auto" />)
    await user.click(screen.getByRole('button', { name: 'Table columns' }))
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'City' }))
    unmount()
    const key = `t1-table-layout:${autoLayoutKey(window.location.pathname, columns.map((c) => c.key))}`
    expect(localStorage.getItem(key)).not.toBeNull()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} layoutKey="auto" />)
    expect(screen.queryByRole('columnheader', { name: 'City' })).not.toBeInTheDocument()
    unmount()
    render(<DataTable columns={columns.slice(0, -1)} data={people} rowKey={rowKey} layoutKey="auto" />)
    expect(localStorage.getItem(key)).not.toBeNull()
  })
})

describe('Pagination', () => {
  it('works standalone with labelled buttons and aria-current', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={5} pageCount={20} onPageChange={onPageChange} />)
    const nav = screen.getByRole('navigation', { name: 'Pagination' })
    expect(within(nav).getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('button', { name: 'Page 1' })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Page 20' })).toBeInTheDocument()
    expect(within(nav).queryByRole('button', { name: 'Page 12' })).not.toBeInTheDocument()
    await user.click(within(nav).getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(6)
  })

  it('disables Previous on the first page', () => {
    render(<Pagination page={1} pageCount={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true')
  })
})

describe('DataTable selection bar', () => {
  it('sticks below the table by default, with no spacer', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} selectable selectionActions={() => <button type="button">Go</button>} />)
    const firstRow = screen.getAllByRole('row')[1]!
    const before = firstRow.compareDocumentPosition(document.body)
    await user.click(screen.getByRole('checkbox', { name: 'Select Carol' }))
    const bar = screen.getByText('1 selected').parentElement!
    expect(bar.className).toContain('sticky')
    // The bar is rendered after the table, never before the rows.
    expect(firstRow.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(bar.nextElementSibling?.getAttribute('aria-hidden')).not.toBe('true')
    expect(firstRow.compareDocumentPosition(document.body)).toBe(before)
  })

  it('renders inline with selectionBar="inline"', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} selectable selectionBar="inline" selectionActions={() => null} />)
    await user.click(screen.getByRole('checkbox', { name: 'Select Carol' }))
    expect(screen.getByText('1 selected').parentElement!.className).not.toContain('fixed')
  })
})

describe('DataTable additions', () => {
  it('turns the first cell into a row link', () => {
    render(<DataTable columns={columns} data={people} rowKey={rowKey} rowHref={(p) => `/p/${p.id}`} />)
    expect(screen.getByRole('link', { name: 'Carol' })).toHaveAttribute('href', '/p/a')
    expect(screen.getByRole('link', { name: 'Carol' })).toHaveAttribute('data-row-link')
  })

  it('resizes a column with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} />)
    const handle = screen.getByRole('separator', { name: 'Resize column Name' })
    handle.focus()
    await user.keyboard('{ArrowRight}')
    expect(handle).toHaveAttribute('aria-valuenow', '64')
  })

  it('debounces onSearchChange in manual mode', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    render(<DataTable columns={columns} data={people} manual onSearchChange={onSearchChange} searchDelay={50} />)
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'abc')
    expect(onSearchChange).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(onSearchChange).toHaveBeenCalledExactlyOnceWith('abc'))
  })

  it('changes rows per page and shows the range', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} defaultPageSize={2} pageSizeOptions={[2, 4]} />)
    expect(screen.getByText('1–2 of 5')).toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox'), '4')
    expect(names()).toHaveLength(4)
  })

  it('keeps sort, search and page in the URL', () => {
    window.history.replaceState(null, '', '/?page=2')
    const { result } = renderHook(() => useTableUrlState())
    expect(result.current.page).toBe(2)
    act(() => result.current.onSearchChange('x'))
    expect(window.location.search).toBe('?page=2&q=x')
    expect(result.current.search).toBe('x')
    act(() => result.current.onPageChange(1))
    expect(window.location.search).toBe('?q=x')
  })
})

describe('DataTable expandable rows, selected highlight, minWidth', () => {
  it('expands a detail row under its row, with aria-expanded and aria-controls', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} renderExpanded={(p) => (p.id === 'e' ? null : <p>Details of {p.name}</p>)} />)
    const toggle = screen.getByRole('button', { name: 'Expand Carol' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Details of Carol')).not.toBeInTheDocument()
    await user.click(toggle)
    expect(screen.getByRole('button', { name: 'Collapse Carol' })).toHaveAttribute('aria-expanded', 'true')
    const detail = screen.getByText('Details of Carol').closest('tr')!
    expect(screen.getByRole('button', { name: 'Collapse Carol' })).toHaveAttribute('aria-controls', detail.id)
    expect(detail.previousElementSibling?.textContent).toContain('Carol')
    expect(detail.querySelector('td')).toHaveAttribute('colspan', '5') // expand column + 3 columns + the columns menu column
    // A row without details has no button.
    expect(screen.queryByRole('button', { name: /Expand Dave/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Collapse Carol' }))
    expect(screen.queryByText('Details of Carol')).not.toBeInTheDocument()
  })

  it('expanded rows can be controlled, and the toggle does not trigger onRowClick', async () => {
    const user = userEvent.setup()
    const onExpandedRowsChange = vi.fn()
    const onRowClick = vi.fn()
    render(
      <DataTable columns={columns} data={people} rowKey={rowKey} renderExpanded={(p) => <p>Details of {p.name}</p>} expandedRows={['b']} onExpandedRowsChange={onExpandedRowsChange} onRowClick={onRowClick} />,
    )
    expect(screen.getByText('Details of Alice')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Expand Carol' }))
    expect(onExpandedRowsChange).toHaveBeenCalledWith(['b', 'a'])
    expect(onRowClick).not.toHaveBeenCalled()
    expect(screen.queryByText('Details of Carol')).not.toBeInTheDocument() // still controlled
  })

  it('tints selected rows', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={people} rowKey={rowKey} selectable />)
    const row = screen.getByRole('checkbox', { name: 'Select Carol' }).closest('tr')!
    expect(row).not.toHaveClass('bg-accent-soft')
    await user.click(screen.getByRole('checkbox', { name: 'Select Carol' }))
    expect(row).toHaveClass('bg-accent-soft')
  })

  it('a column minWidth keeps its width in a fixed table and sets the table minimum', () => {
    render(<DataTable fixed columns={[{ key: 'name', label: 'Name', minWidth: 200 }, { key: 'city', label: 'City', minWidth: 120 }]} data={people} rowKey={rowKey} />)
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveStyle({ minWidth: '200px', width: '200px' })
    expect(screen.getAllByRole('cell')[0]).toHaveStyle({ minWidth: '200px' })
    expect(screen.getByRole('table')).toHaveStyle({ minWidth: 'max(100%, 320px)' })
  })
})
