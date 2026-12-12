import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Button } from '../src/button'
import { CollapseToggle } from '../src/collapse-toggle'
import { CopyButton } from '../src/copy-button'
import { StatCard } from '../src/stat-card'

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
})
