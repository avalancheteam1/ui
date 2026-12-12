import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { RankedList } from '../src/ranked-list'

type P = { id: string; name: string; events: number; points: number }
const people: P[] = [
  { id: 'a', name: 'Ada', events: 4, points: 120 },
  { id: 'b', name: 'Bo', events: 2, points: 80 },
]
const base = { items: people, rowKey: (p: P) => p.id, label: (p: P) => p.name, values: (p: P) => [p.events, p.points] }

describe('RankedList', () => {
  it('without columns: an ordered list with rank, name and values; last value emphasised', () => {
    render(<RankedList {...base} className="extra" />)
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(list).toHaveClass('extra')
    const items = within(list).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('1.Ada4120')
    expect(within(items[1]!).getByText('80').parentElement).toHaveClass('font-semibold')
    expect(within(items[1]!).getByText('2').parentElement).not.toHaveClass('font-semibold')
  })

  it('ranked={false}: an unordered list without positions', () => {
    render(<RankedList {...base} ranked={false} />)
    expect(screen.getByRole('list').tagName).toBe('UL')
    expect(screen.queryByText('1.')).toBeNull()
  })

  it('with columns: a table with column headers, a hidden rank header and row headers', () => {
    render(<RankedList {...base} columns={['Events', 'Points']} />)
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Rank', 'Name', 'Events', 'Points'])
    expect(within(table).getByText('Rank')).toHaveClass('sr-only')
    expect(within(table).getAllByRole('rowheader').map((h) => h.textContent)).toEqual(['Ada', 'Bo'])
    expect(within(table).getByRole('cell', { name: '120' })).toHaveClass('font-semibold')
    expect(within(table).getByRole('cell', { name: '1.' })).toBeInTheDocument()
  })

  it('formats the rank with the locale and takes labels', () => {
    render(
      <LabelsProvider locale="ar-EG">
        <RankedList {...base} columns={['Points']} values={(p) => [p.points]} labels={{ rankColumn: 'Platz', nameColumn: 'Wer', rank: (n) => `#${n}` }} />
      </LabelsProvider>,
    )
    expect(screen.getByRole('columnheader', { name: 'Platz' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Wer' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '#١' })).toBeInTheDocument()
  })

  it('wraps a long string label instead of truncating it', () => {
    const long = 'Someone with a very long name '.repeat(5).trim()
    render(<RankedList {...base} items={[{ ...people[0]!, name: long }]} />)
    expect(screen.getByText(long)).not.toHaveClass('truncate')
  })

  it('shows the empty text for no items and skips an item whose accessors throw', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<RankedList {...base} items={[]} />)
    expect(screen.getByText('No entries')).toBeInTheDocument()
    rerender(<RankedList {...base} label={(p) => { if (p.id === 'a') throw new Error('bad'); return p.name }} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Bo')).toBeInTheDocument()
    // Bo keeps rank 2: a skipped leader does not promote the runner-up.
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(/^2\./)
    rerender(<RankedList {...base} values={() => null as unknown as number[]} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    warn.mockRestore()
  })
})
