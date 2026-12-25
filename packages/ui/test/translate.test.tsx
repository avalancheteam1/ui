import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Badge } from '../src/badge'
import { BarList } from '../src/bar-list'
import { Button } from '../src/button'
import { CollapseToggle } from '../src/collapse-toggle'
import { CopyButton } from '../src/copy-button'
import { DatePicker } from '../src/date-picker'
import { DateRangePicker } from '../src/date-range-picker'
import { Lightbox } from '../src/lightbox'
import { Pagination } from '../src/pagination'
import { RankedList } from '../src/ranked-list'
import { StatCard } from '../src/stat-card'
import { UserMenu } from '../src/user-menu'

/** What a page translator does: every non-empty text node becomes <font><font>text</font></font>, detaching the original. */
function translate(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) if (walker.currentNode.nodeValue?.trim()) nodes.push(walker.currentNode as Text)
  for (const n of nodes) {
    const outer = document.createElement('font')
    const inner = document.createElement('font')
    inner.textContent = n.nodeValue
    outer.append(inner)
    n.replaceWith(outer)
  }
}

function Loader() {
  const [loading, setLoading] = useState(false)
  return (
    <Button loading={loading} onClick={() => setLoading(true)}>
      Save
    </Button>
  )
}

describe('browser translation', () => {
  it('keeps two equal text runs apart', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<Badge>a<i />a</Badge>)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('Button: toggling loading does not throw', async () => {
    const { container } = render(<Loader />)
    translate(container)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
    expect(container.textContent).toContain('Save')
  })

  it('Button: a run of text children is one span, whitespace-only runs are dropped', () => {
    const side = 'left'
    render(
      <>
        <Button>Open {side}</Button>
        <Button>
          <svg data-testid="icon" /> {'Label'}
        </Button>
      </>,
    )
    const [a, b] = screen.getAllByRole('button')
    expect([...a!.querySelectorAll('span')].map((s) => s.textContent)).toEqual(['Open left'])
    expect([...b!.querySelectorAll('span')].map((s) => s.textContent)).toEqual([' Label'])
  })

  it('CopyButton: the copied label shows after a click', async () => {
    const { container } = render(
      <CopyButton value="x" writeText={async () => {}}>
        Copy me
      </CopyButton>,
    )
    translate(container)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveTextContent('Copied')
  })

  it('CollapseToggle: the label swaps', () => {
    const { container, rerender } = render(<CollapseToggle expanded={false} hiddenCount={3} onToggle={() => {}} />)
    translate(container)
    act(() => rerender(<CollapseToggle expanded hiddenCount={3} onToggle={() => {}} />))
    expect(screen.getByRole('button')).toHaveTextContent('Show less')
  })

  it('StatCard: a changing value and trend show', () => {
    const { container, rerender } = render(<StatCard label="Users" value={1} trend={2} />)
    translate(container)
    act(() => rerender(<StatCard label="Users" value={5} trend={7} />))
    expect(container.textContent).toContain('5')
    expect(container.textContent).toContain('7%')
  })

  it('Pagination: the item range swaps on a page change', () => {
    const { container, rerender } = render(<Pagination page={1} pageCount={3} totalItems={25} pageSize={10} />)
    translate(container)
    rerender(<Pagination page={3} pageCount={3} totalItems={25} pageSize={10} />)
    expect(container.textContent).toContain('Showing 21–25 of 25')
  })

  it('DatePicker: the trigger text swaps from placeholder to date', () => {
    const { container, rerender } = render(<DatePicker aria-label="Due" locale="en-US" value={null} />)
    translate(container)
    act(() => rerender(<DatePicker aria-label="Due" locale="en-US" value={new Date(2024, 2, 5)} />))
    expect(container.textContent).toContain('Mar 5, 2024')
  })

  it('DateRangePicker: the trigger text swaps from placeholder to dates to preset', () => {
    const presets = [{ id: 'jan', label: 'January', value: { from: new Date(2024, 0, 1), to: new Date(2024, 0, 31) } }]
    const props = { 'aria-label': 'Period', locale: 'en-US', presets }
    const { container, rerender } = render(<DateRangePicker {...props} value={{}} />)
    translate(container)
    act(() => rerender(<DateRangePicker {...props} value={{ from: new Date(2024, 2, 1), to: new Date(2024, 2, 3) }} />))
    expect(container.textContent).toContain('Mar 1, 2024 – Mar 3, 2024')
    act(() => rerender(<DateRangePicker {...props} value={{}} preset="jan" />))
    expect(container.textContent).toContain('January')
  })

  it('BarList: changing values, a NaN value and an added row show', () => {
    const { container, rerender } = render(<BarList unit="votes" rows={[{ key: 'a', label: 'Alpha', value: 1 }]} />)
    translate(container)
    act(() => rerender(<BarList unit="votes" rows={[{ key: 'a', label: 'Alpha', value: Number.NaN }, { key: 'b', label: 'Beta', value: 7 }]} />))
    expect(container.textContent).toContain('–')
    expect(container.textContent).toContain('7')
    expect(container.textContent).toContain('Beta')
  })

  it('RankedList: changing values and reordered rows show', () => {
    const items = [{ id: 'a', n: 1 }, { id: 'b', n: 2 }]
    const props = { rowKey: (i: { id: string }) => i.id, label: (i: { id: string }) => i.id, values: (i: { n: number }) => [i.n] }
    const { container, rerender } = render(<RankedList {...props} items={items} />)
    translate(container)
    act(() => rerender(<RankedList {...props} items={[{ id: 'b', n: 9 }, { id: 'a', n: 8 }]} />))
    expect(container.querySelector('li')!.textContent).toBe('1.b9')
  })

  it('Lightbox: the position and caption swap, and a broken image shows its fallback', async () => {
    const images = [{ src: 'a.png', alt: 'Alpha', caption: 'First' }, { src: 'b.png', alt: 'Beta' }, { src: 'c.png', alt: 'Gamma', caption: 'Third' }]
    render(<Lightbox images={images} defaultOpen />)
    const dialog = await screen.findByRole('dialog')
    translate(dialog)
    await userEvent.click(screen.getByRole('button', { name: 'Next image' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(dialog.textContent).toContain('3 of 3')
    expect(dialog.textContent).toContain('Third')
    act(() => dialog.querySelector('img')!.dispatchEvent(new Event('error')))
    expect(dialog.textContent).toContain('Could not load the image')
  })

  it('UserMenu: the sign out text swaps to pending and the error appears', async () => {
    let reject!: (e: unknown) => void
    render(<UserMenu name="Ada" onSignOut={() => new Promise((_, rej) => (reject = rej))} />)
    await userEvent.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await screen.findByRole('menu')
    translate(document.body)
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(screen.getByRole('menuitem')).toHaveTextContent('Signing out…')
    await act(async () => reject(new Error('x')))
    expect(screen.getByRole('menuitem')).toHaveTextContent('Sign out')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not sign out')
  })
})
