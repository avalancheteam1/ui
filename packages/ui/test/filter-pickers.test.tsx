import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { MultiSelectFilter } from '../src/multi-select-filter'
import { canonicalTimeZone, TimezoneSelect, timezoneOptions, utcOffset } from '../src/timezone-select'
import { ToggleChip } from '../src/toggle-chip'
import { ToggleChipGroup } from '../src/toggle-chip-group'

const options = [
  { value: 'vie', label: 'Vienna', group: 'Europe', keywords: ['Wien'] },
  { value: 'ist', label: 'Istanbul', group: 'Europe' },
  { value: 'los', label: 'Lagos', group: 'Africa' },
]

describe('MultiSelectFilter', () => {
  it('toggles across groups, shows the count and clears', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelectFilter label="City" options={options} defaultValue={['los']} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'City (1)' }))
    const europe = await screen.findByRole('group', { name: 'Europe' })
    await user.click(within(europe).getByRole('checkbox', { name: 'Vienna' }))
    // Another group's selection is kept.
    expect(onValueChange).toHaveBeenLastCalledWith(['los', 'vie'])
    expect(screen.getByRole('button', { name: 'City (2)' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(screen.getByRole('button', { name: 'City' })).toBeInTheDocument()
  })

  it('searches labels and keywords, and applies presets', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelectFilter
        label="City"
        options={options}
        searchable
        presets={[{ label: 'Europe only', value: ['vie', 'ist'] }]}
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'City' }))
    await user.type(await screen.findByRole('searchbox'), 'wien')
    expect(screen.getByRole('checkbox', { name: 'Vienna' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Lagos' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Europe only' })).not.toBeInTheDocument()
    await user.clear(screen.getByRole('searchbox'))
    await user.click(screen.getByRole('button', { name: 'Europe only' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['vie', 'ist'])
    expect(screen.getByRole('button', { name: 'Europe only' })).toBeInTheDocument()
  })
})

describe('MultiSelectFilter search and surface', () => {
  const many = Array.from({ length: 10 }, (_, i) => ({ value: `c${i}`, label: `Chapter ${i}` }))

  it('shows one search box even with 8 or more options', async () => {
    const user = userEvent.setup()
    render(<MultiSelectFilter label="Chapters" options={many} searchable />)
    await user.click(screen.getByRole('button', { name: 'Chapters' }))
    expect(await screen.findAllByRole('searchbox')).toHaveLength(1)
  })

  it('has no search box without `searchable`, however many options', async () => {
    const user = userEvent.setup()
    render(<MultiSelectFilter label="Chapters" options={many} />)
    await user.click(screen.getByRole('button', { name: 'Chapters' }))
    await screen.findByRole('group', { name: 'Chapters' })
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('draws its trigger on the same surface and edge as Input and Select', () => {
    render(<MultiSelectFilter label="Chapters" options={many} />)
    expect(screen.getByRole('button', { name: 'Chapters' })).toHaveClass('bg-surface-2', 'border-input')
    expect(screen.getByRole('button', { name: 'Chapters' })).not.toHaveClass('bg-surface-subtle')
  })
})

describe('ToggleChipGroup', () => {
  it('toggles values and keeps unlisted ones removable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleChipGroup aria-label="Days" options={['Mon', 'Tue']} defaultValue={['Legacy']} showUnlisted onValueChange={onValueChange} />,
    )
    await user.click(screen.getByRole('button', { name: 'Tue' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['Legacy', 'Tue'])
    const legacy = screen.getByRole('button', { name: 'Legacy' })
    expect(legacy).toHaveAttribute('aria-pressed', 'true')
    await user.click(legacy)
    expect(onValueChange).toHaveBeenLastCalledWith(['Tue'])
    expect(screen.queryByRole('button', { name: 'Legacy' })).not.toBeInTheDocument()
  })
})

describe('timezone helpers', () => {
  it('formats offsets, including half hours and UTC', () => {
    const jan = new Date('2026-01-15T12:00:00Z')
    expect(utcOffset('Asia/Kolkata', jan)).toBe('UTC+05:30')
    expect(utcOffset('America/St_Johns', jan)).toBe('UTC-03:30')
    expect(utcOffset('Europe/Vienna', new Date('2026-07-01T12:00:00Z'))).toBe('UTC+02:00')
    expect(utcOffset('UTC', jan)).toBe('UTC+00:00')
  })

  it('lists UTC first, sorted by offset, without legacy duplicates', () => {
    const list = timezoneOptions(new Date('2026-01-15T12:00:00Z'))
    expect(list[0]!.value).toBe('UTC')
    const values = list.map((o) => o.value)
    expect(values).not.toContain('Asia/Calcutta')
    expect(new Set(values).size).toBe(values.length)
    expect(list.find((o) => o.value === 'America/New_York')!.label).toBe('UTC-05:00 America/New York')
    expect(values.indexOf('America/New_York')).toBeLessThan(values.indexOf('Europe/Vienna'))
    expect(canonicalTimeZone('Europe/Kiev')).toBe('Europe/Kyiv')
  })
})

describe('TimezoneSelect', () => {
  it('server-renders only the (canonical) value, without clock-dependent offsets', () => {
    const html = renderToString(<TimezoneSelect aria-label="Timezone" defaultValue="Asia/Calcutta" />)
    expect(html).toContain('Asia/Kolkata')
    expect(html).not.toContain('UTC+')
  })
})

describe('ToggleChip', () => {
  it('keeps an icon child on the same line as its text, not inside the label span', () => {
    render(
      <ToggleChip>
        <svg data-testid="icon" aria-hidden="true" />
        Productivity
      </ToggleChip>,
    )
    const chip = screen.getByRole('button', { name: 'Productivity' })
    // A block svg inside one wrapping span breaks the line, so the icon must be a flex item of its own.
    expect(screen.getByTestId('icon').parentElement).toBe(chip)
  })
})
