import { RemovableChip } from '@avalancheteam1/ui/removable-chip'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'RemovableChip', description: 'Chip with a remove button, e.g. a selected value in a multi-select.' }

export function DefaultExample() {
  const [chips, setChips] = useState(['Vienna', 'Lagos', 'Sao Paulo'])
  return (
    <>
      {chips.map((chip) => (
        <RemovableChip key={chip} onRemove={() => setChips((c) => c.filter((x) => x !== chip))}>
          {chip}
        </RemovableChip>
      ))}
      {chips.length === 0 && <span className="text-sm text-fg-muted">All chips removed.</span>}
    </>
  )
}

export function DisabledExample() {
  return <RemovableChip disabled>Locked</RemovableChip>
}

export function ToneAndLeadingExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <RemovableChip tone="success">Approved</RemovableChip>
      <RemovableChip tone="danger">Blocked</RemovableChip>
      <RemovableChip leading={<span className="size-5 rounded-pill bg-accent" />}>Ada Lovelace</RemovableChip>
    </div>
  )
}
