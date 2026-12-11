import { ToggleChipGroup } from '@avalancheteam1/ui/toggle-chip-group'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'ToggleChipGroup',
  description: 'Multi-select over a string array as wrapping toggle chips.',
}

export function DefaultExample() {
  const [value, setValue] = useState<string[]>(['DeFi'])
  return (
    <div className="flex flex-col gap-2">
      <ToggleChipGroup aria-label="Interests" options={['DeFi', 'Gaming', 'NFTs', 'Infrastructure']} value={value} onValueChange={setValue} />
      <span className="text-sm text-fg-muted">Value: {value.join(', ') || 'none'}</span>
    </div>
  )
}

export function OptionsExample() {
  return (
    <ToggleChipGroup
      aria-label="Tracks"
      options={[
        { value: 'defi', label: 'DeFi' },
        { value: 'gaming', label: 'Gaming' },
        { value: 'ai', label: 'AI', disabled: true },
      ]}
      defaultValue={['gaming']}
    />
  )
}

export function UnlistedExample() {
  return (
    <ToggleChipGroup
      aria-label="Availability"
      options={['Weekdays', 'Weekends']}
      defaultValue={['Weekends', 'Evenings only']}
      showUnlisted
    />
  )
}
