import { Button } from '@avalancheteam1/ui/button'

export const meta = { group: 'Actions', name: 'Button', description: 'Action button with variants, sizes, a loading state and render-as-link.' }

export function VariantsExample() {
  return (
    <>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="link">Link</Button>
    </>
  )
}

export function LinkExample() {
  return (
    <p className="text-sm">
      Read the <Button variant="link" render={<a href="#/button" />}>release notes</Button> first.
    </p>
  )
}

export function SizesExample() {
  return (
    <>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </>
  )
}

export function DisabledExample() {
  return (
    <>
      <Button disabled>Primary</Button>
      <Button variant="secondary" disabled>
        Secondary
      </Button>
    </>
  )
}

export function LoadingExample() {
  return (
    <>
      <Button loading>Saving</Button>
      <Button variant="secondary" loading>
        Saving
      </Button>
    </>
  )
}

export function AsLinkExample() {
  return (
    <Button variant="secondary" render={<a href="https://team1.network" target="_blank" rel="noreferrer" />}>
      Visit team1.network
    </Button>
  )
}

export function StatusVariantsExample() {
  return (
    <>
      <Button variant="success">Approve</Button>
      <Button variant="warning">Flag</Button>
    </>
  )
}

export function InverseExample() {
  return (
    <div className="flex flex-wrap gap-3 rounded-card bg-surface-2 p-6">
      <Button variant="inverse">Join the community</Button>
      <Button variant="secondary">Learn more</Button>
    </div>
  )
}

export function PlainExample() {
  return (
    <Button variant="plain" className="flex flex-col items-start gap-1 rounded-card border border-border p-4 text-left">
      <span className="font-medium text-fg-strong">Custom-shaped</span>
      <span className="text-sm text-fg-muted">A card that is one button.</span>
    </Button>
  )
}
