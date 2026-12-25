import { Trash2 } from 'lucide-react'
import { Badge } from '@avalancheteam1/ui/badge'
import { CollapsibleCard } from '@avalancheteam1/ui/collapsible-card'
import { IconButton } from '@avalancheteam1/ui/icon-button'

export const meta = { group: 'Display', name: 'CollapsibleCard', description: 'Card whose header button opens and closes its content, with separate actions beside it.' }

export function BasicExample() {
  return (
    <CollapsibleCard
      className="w-full max-w-md"
      title={
        <>
          Week 1 <Badge tone="warning">Draft</Badge>
        </>
      }
      actions={
        <IconButton aria-label="Delete block" size="xs" variant="ghost" tone="danger">
          <Trash2 aria-hidden="true" />
        </IconButton>
      }
    >
      <p className="text-sm text-fg-muted">Meet the team and set up your profile.</p>
    </CollapsibleCard>
  )
}

export function ClosedExample() {
  return (
    <CollapsibleCard className="w-full max-w-md" title="Archived" defaultOpen={false}>
      <p className="text-sm text-fg-muted">Two archived boards.</p>
    </CollapsibleCard>
  )
}
