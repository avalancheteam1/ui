import { TileGroup } from '@avalancheteam1/ui/tile-group'
import { Globe, Lock, Users } from 'lucide-react'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'TileGroup', description: 'Radio group shown as large selectable tiles. Arrow keys move and select.' }

const options = [
  { value: 'public', title: 'Public', description: 'Anyone can see it.', icon: <Globe className="size-5" /> },
  { value: 'members', title: 'Members', description: 'Only Team1 members.', icon: <Users className="size-5" /> },
  { value: 'private', title: 'Private', description: 'Only you.', icon: <Lock className="size-5" /> },
]

export function DefaultExample() {
  return (
    <div className="w-full max-w-xl">
      <TileGroup aria-label="Visibility" options={options} defaultValue="members" />
    </div>
  )
}

export function ControlledExample() {
  const [value, setValue] = useState('public')
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <TileGroup aria-label="Visibility" options={options} value={value} onValueChange={setValue} />
      <span className="text-sm text-fg-muted">Selected: {value}</span>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <TileGroup aria-label="Whole group disabled" options={options} defaultValue="public" disabled />
      <TileGroup
        aria-label="One option disabled"
        options={options.map((o) => (o.value === 'private' ? { ...o, disabled: true } : o))}
        defaultValue="public"
      />
    </div>
  )
}

export function CompactExample() {
  return (
    <div className="w-full max-w-sm">
      <TileGroup
        aria-label="Visibility"
        variant="compact"
        className="grid-cols-3"
        options={options.map(({ value, title, icon }) => ({ value, title, icon }))}
        defaultValue="members"
      />
    </div>
  )
}
