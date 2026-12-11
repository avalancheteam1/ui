import { Avatar } from '@avalancheteam1/ui/avatar'
import { MultiSelectFilter } from '@avalancheteam1/ui/multi-select-filter'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'MultiSelectFilter',
  description: 'Filter pill with a selected count that opens a searchable checkbox list.',
}

const statuses = [
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'suspended', label: 'Suspended' },
]

const chapters = [
  { value: 'vie', label: 'Vienna', group: 'Your chapters', icon: <Avatar name="Vienna" size="xs" /> },
  { value: 'ist', label: 'Istanbul', group: 'Active', icon: <Avatar name="Istanbul" size="xs" /> },
  { value: 'los', label: 'Lagos', group: 'Active', icon: <Avatar name="Lagos" size="xs" /> },
  { value: 'sel', label: 'Seoul', group: 'Inactive', icon: <Avatar name="Seoul" size="xs" /> },
]

export function DefaultExample() {
  const [value, setValue] = useState<string[]>([])
  return (
    <>
      <MultiSelectFilter label="Status" options={statuses} value={value} onValueChange={setValue} />
      <span className="text-sm text-fg-muted">Value: {value.join(', ') || 'none'}</span>
    </>
  )
}

export function GroupsPresetsExample() {
  return (
    <MultiSelectFilter
      label="Chapters"
      size="md"
      searchable
      options={[{ value: '__none__', label: 'No chapter' }, ...chapters]}
      presets={[
        { label: 'All chapters', value: chapters.map((c) => c.value) },
        { label: 'My chapters', value: ['vie'] },
      ]}
      labels={{ search: 'Search chapters…' }}
    />
  )
}

export function DisabledExample() {
  return <MultiSelectFilter label="Status" options={statuses} defaultValue={['active']} disabled />
}
