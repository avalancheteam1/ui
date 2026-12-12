import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BarList } from '../src/bar-list'
import { LabelsProvider } from '../src/labels'

const bars = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[aria-hidden="true"] > div')].map((b) => b.style.width)

describe('BarList', () => {
  it('renders an ordered list with label and formatted value as text, bars proportional to the largest value', () => {
    const { container } = render(
      <BarList
        className="extra"
        unit="votes"
        rows={[
          { key: 'a', label: 'Alpha', value: 1200 },
          { key: 'b', label: 'Beta', value: 600, hint: 'Second place' },
        ]}
      />,
    )
    expect(container.firstChild).toHaveClass('extra')
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Alpha1,200votes')
    expect(items[1]).toHaveTextContent('Second place')
    expect(bars(container)).toEqual(['100%', '50%'])
  })

  it('hides the bar from assistive technology and keeps it visible in forced colours', () => {
    const { container } = render(<BarList rows={[{ label: 'A', value: 1 }]} />)
    const track = container.querySelector('[aria-hidden="true"]')!
    expect(track.className).toContain('forced-colors:border')
    expect(track.firstElementChild!.className).toContain('forced-colors:bg-[CanvasText]')
    expect(track.firstElementChild!.className).toContain('motion-reduce:transition-none')
  })

  it('uses max, formatValue and tone', () => {
    const { container } = render(<BarList max={200} tone="cat-3" formatValue={(n) => `${n} pts`} rows={[{ label: 'A', value: 50 }]} />)
    expect(bars(container)).toEqual(['25%'])
    expect(screen.getByText('50 pts')).toBeInTheDocument()
    expect(container.querySelector('.bg-tone-cat-3')).not.toBeNull()
  })

  it('formats with the provider locale', () => {
    render(
      <LabelsProvider locale="de-DE">
        <BarList rows={[{ label: 'A', value: 1234.5 }]} />
      </LabelsProvider>,
    )
    expect(screen.getByText('1.234,5')).toBeInTheDocument()
  })

  it('survives bad data: NaN, negative, max 0, malformed locale', () => {
    const { container, rerender } = render(
      <BarList
        unit="km"
        rows={[
          { label: 'nan', value: Number.NaN },
          { label: 'neg', value: -5 },
          { label: 'ok', value: 10 },
        ]}
      />,
    )
    expect(bars(container)).toEqual(['0%', '0%', '100%'])
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('nan–No value')
    expect(screen.getAllByRole('listitem')[0]).not.toHaveTextContent('km')
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('-5')
    rerender(<BarList max={0} rows={[{ label: 'a', value: 3 }]} />)
    expect(bars(container)).toEqual(['0%'])
    render(
      <LabelsProvider locale="not_a_locale!!">
        <BarList rows={[{ label: 'b', value: 3 }]} />
      </LabelsProvider>,
    )
    expect(screen.getByText('b')).toBeInTheDocument()
  })

  it('shows the empty text without rows, overridable through labels', () => {
    const { rerender } = render(<BarList rows={[]} />)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
    rerender(<BarList rows={[]} labels={{ empty: 'Keine Daten' }} />)
    expect(screen.getByText('Keine Daten')).toBeInTheDocument()
  })

  it('wraps a long string label instead of truncating it; a node label renders as given', () => {
    const long = 'A very long label '.repeat(10).trim()
    render(
      <BarList
        rows={[
          { label: long, value: 1 },
          { label: <><img alt="" src="x.png" /><span>Logo row</span></>, value: 2 },
        ]}
      />,
    )
    const text = screen.getByText(long)
    expect(text).not.toHaveClass('truncate')
    expect(text).toHaveClass('break-words')
    expect(screen.getByText('Logo row')).toBeInTheDocument()
  })
})
