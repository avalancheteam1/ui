import { Users } from 'lucide-react'
import { BackLink } from '@avalancheteam1/ui/back-link'
import { Button } from '@avalancheteam1/ui/button'
import { Badge } from '@avalancheteam1/ui/badge'
import { PageHeader } from '@avalancheteam1/ui/page-header'

export const meta = { group: 'Navigation', name: 'PageHeader', description: 'Page title (h1) with description, back link and actions.' }

export function BasicExample() {
  return <PageHeader className="w-full" title="Members" description="Everyone in your chapter." />
}

export function WithBackAndActionsExample() {
  return (
    <PageHeader
      className="w-full"
      title="Ada Lovelace"
      description="Member since 2024."
      back={<BackLink href="#/page-header">Members</BackLink>}
      actions={<Button size="sm">Edit</Button>}
    />
  )
}

export function WithIconExample() {
  return <PageHeader className="w-full" icon={<Users />} title="Members" description="Everyone in your chapter." />
}

export function WithBadgeExample() {
  return <PageHeader className="w-full" title="Spring meetup" badge={<Badge tone="warning">Draft</Badge>} description="Not visible to members yet." />
}
