import { useState } from 'react'
import { FilterBar } from '@avalancheteam1/ui/filter-bar'
import { SearchInput } from '@avalancheteam1/ui/search-input'
import { Select } from '@avalancheteam1/ui/select'
import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'

export const meta = { group: 'Forms', name: 'FilterBar', description: 'Filter row of a list: search and filters in one wrapping row, behind a "Filters (n)" button on phones.' }

export function BasicExample() {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [mine, setMine] = useState(false)
  return (
    <FilterBar className="w-full" search={<SearchInput value={q} onValueChange={setQ} />} activeCount={(status ? 1 : 0) + (mine ? 1 : 0)}>
      <Select
        aria-label="Status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        options={[
          { value: '', label: 'Any status' },
          { value: 'open', label: 'Open' },
          { value: 'closed', label: 'Closed' },
        ]}
      />
      <ToggleChip pressed={mine} onPressedChange={setMine}>
        Only mine
      </ToggleChip>
    </FilterBar>
  )
}
