import { Button } from '@avalancheteam1/ui/button'
import { CommandPalette, useShortcutLabel } from '@avalancheteam1/ui/command-palette'
import { FilePlus, Settings, Users } from 'lucide-react'
import { useState } from 'react'

export const meta = {
  group: 'Overlays',
  name: 'CommandPalette',
  description: 'Cmd/Ctrl+K dialog to search and run commands, with groups, keyboard navigation and an empty state.',
}

export function CommandPaletteExample() {
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState('')
  const label = useShortcutLabel()
  const run = (name: string) => () => setLast(name)
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Search commands <kbd className="text-xs text-fg-muted">{label}</kbd>
      </Button>
      {last && <p className="text-sm text-fg-muted">Ran: {last}</p>}
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: 'new', label: 'New project', group: 'Create', icon: <FilePlus />, shortcut: 'N', onSelect: run('New project') },
          { id: 'invite', label: 'Invite teammate', group: 'Create', icon: <Users />, keywords: ['member', 'add'], onSelect: run('Invite teammate') },
          { id: 'settings', label: 'Open settings', group: 'Go to', icon: <Settings />, onSelect: run('Open settings') },
        ]}
      />
    </div>
  )
}
