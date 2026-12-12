import { SortableList } from '@avalancheteam1/ui/sortable-list'
import { Avatar } from '@avalancheteam1/ui/avatar'
import { useState } from 'react'

export const meta = {
  group: 'Data',
  name: 'SortableList',
  description: 'Reorderable list: drag by the handle, move buttons, or keyboard (Space, arrows, Space).',
}

const speakers = [
  { id: 's1', name: 'Ada Lovelace', role: 'Keynote' },
  { id: 's2', name: 'Grace Hopper', role: 'Panel' },
  { id: 's3', name: 'Alan Turing', role: 'Workshop' },
  { id: 's4', name: 'Katherine Johnson', role: 'Panel' },
]

export function SpeakersExample() {
  const [items, setItems] = useState(speakers)
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SortableList
        aria-label="Speakers"
        value={items}
        onValueChange={setItems}
        itemLabel={(s) => s.name}
        renderItem={(s) => (
          <div className="flex items-center gap-3">
            <Avatar name={s.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg-strong">{s.name}</p>
              <p className="text-xs text-fg-muted">{s.role}</p>
            </div>
          </div>
        )}
      />
      <p className="text-sm text-fg-muted">
        <span>Order: </span>
        <span translate="no">{items.map((s) => s.id).join(', ')}</span>
      </p>
    </div>
  )
}

export function EmptyExample() {
  return <SortableList aria-label="Links" defaultValue={[]} itemLabel={(i: { id: string }) => i.id} renderItem={(i) => i.id} className="w-full max-w-md" />
}
