import { Button } from '@avalancheteam1/ui/button'
import { EmptyState } from '@avalancheteam1/ui/empty-state'

export const meta = { group: 'Feedback', name: 'EmptyState', description: 'Centered "nothing here yet" block with optional icon and action.' }

export function BasicExample() {
  return <EmptyState title="No projects yet" description="Projects you create will show up here." />
}

export function WithActionExample() {
  return (
    <EmptyState
      title="No projects yet"
      description="Create your first project to get started."
      action={<Button size="sm">New project</Button>}
    />
  )
}

// An empty panel standing in for a section: dashed frame, real heading.
export function DashedExample() {
  return <EmptyState dashed titleAs="h3" title="No events yet" description="Events you organise will show up here." className="w-full" />
}
