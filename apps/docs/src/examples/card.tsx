import { Users } from 'lucide-react'
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { Card, CardHeader, GlassCard } from '@avalancheteam1/ui/card'

export const meta = { group: 'Display', name: 'Card', description: 'Card and GlassCard surface containers, CardHeader and an interactive hover lift.' }

export function CardExample() {
  return (
    <Card className="w-full max-w-sm">
      <p className="font-medium text-fg-strong">Card</p>
      <p className="mt-1 text-sm text-fg-muted">A solid surface for grouped content.</p>
    </Card>
  )
}

export function GlassCardExample() {
  return (
    <div className="w-full max-w-sm rounded-card bg-accent p-6">
      <GlassCard>
        <p className="font-medium text-fg-strong">GlassCard</p>
        <p className="mt-1 text-sm text-fg-muted">Translucent and blurred over what is behind it.</p>
      </GlassCard>
    </div>
  )
}

export function HeaderExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader
        icon={<Users />}
        title="Members"
        description="Everyone in your chapter."
        action={
          <Button size="sm" variant="secondary">
            Invite
          </Button>
        }
      >
        <Badge>48</Badge>
      </CardHeader>
      <p className="text-sm text-fg-muted">Card body.</p>
    </Card>
  )
}

// For cards that are links: lift and accent border on hover.
export function InteractiveExample() {
  return (
    <a href="#/card" className="block w-full max-w-sm rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
      <Card interactive>
        <p className="font-medium text-fg-strong">Vienna chapter</p>
        <p className="mt-1 text-sm text-fg-muted">48 members</p>
      </Card>
    </a>
  )
}

export function HairlineExample() {
  return (
    <Card variant="hairline" className="w-full max-w-sm">
      <CardHeader title="Hairline card" description="No shadow, a faint fill. Sits on the page canvas." />
    </Card>
  )
}

export function PaddingAndHighlightExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Card padding="compact">Compact padding for dense lists.</Card>
      <Card highlighted>Highlighted: your item.</Card>
      <Card padding="none" className="divide-y divide-border">
        <p className="px-4 py-3 text-sm">Edge to edge rows</p>
        <p className="px-4 py-3 text-sm">Hairlines between them</p>
      </Card>
    </div>
  )
}

export function AsLinkExample() {
  return (
    <Card render={<a href="#/card" />} interactive className="block w-full text-sm">
      The whole card is a link.
    </Card>
  )
}
