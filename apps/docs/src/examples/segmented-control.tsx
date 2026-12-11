import { SegmentedControl } from '@avalancheteam1/ui/segmented-control'
import { CalendarDays, LayoutGrid, List } from 'lucide-react'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'SegmentedControl', description: 'Single-choice switch between a few views. Built on Base UI ToggleGroup.' }

const views = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
  { value: 'map', label: 'Map' },
]

export function DefaultExample() {
  return <SegmentedControl aria-label="View" options={views} defaultValue="list" />
}

export function ControlledExample() {
  const [value, setValue] = useState('grid')
  return (
    <div className="flex items-center gap-4">
      <SegmentedControl aria-label="View" options={views} value={value} onValueChange={setValue} />
      <span className="text-sm text-fg-muted">Selected: {value}</span>
    </div>
  )
}

export function SmallExample() {
  return <SegmentedControl aria-label="View" size="sm" options={views} defaultValue="map" />
}

export function DisabledExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl aria-label="Whole group disabled" options={views} defaultValue="list" disabled />
      <SegmentedControl
        aria-label="One option disabled"
        options={[...views.slice(0, 2), { value: 'map', label: 'Map', disabled: true }]}
        defaultValue="list"
      />
    </div>
  )
}

export function IconsExample() {
  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl
        aria-label="Display"
        options={[
          { value: 'calendar', label: 'Calendar', icon: <CalendarDays /> },
          { value: 'list', label: 'List', icon: <List /> },
        ]}
        defaultValue="calendar"
      />
      <SegmentedControl
        aria-label="Layout"
        size="sm"
        options={[
          { value: 'grid', icon: <LayoutGrid />, 'aria-label': 'Grid' },
          { value: 'rows', icon: <List />, 'aria-label': 'Rows' },
        ]}
        defaultValue="grid"
      />
    </div>
  )
}
