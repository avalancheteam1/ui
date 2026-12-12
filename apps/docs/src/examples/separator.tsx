import { Separator } from '@avalancheteam1/ui/separator'

export const meta = { group: 'Display', name: 'Separator', description: 'Horizontal or vertical dividing line.' }

export function HorizontalExample() {
  return (
    <div className="w-full max-w-sm text-sm text-fg">
      <p>Above</p>
      <Separator className="my-3" />
      <p>Below</p>
    </div>
  )
}

export function VerticalExample() {
  return (
    <div className="flex h-6 items-center gap-3 text-sm text-fg">
      <span>One</span>
      <Separator orientation="vertical" />
      <span>Two</span>
      <Separator orientation="vertical" />
      <span>Three</span>
    </div>
  )
}

export function LabelExample() {
  return (
    <div className="w-full max-w-sm">
      <Separator label="or" />
    </div>
  )
}
