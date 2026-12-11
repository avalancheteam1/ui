import { Repeat } from 'lucide-react'
import { Badge } from '@avalancheteam1/ui/badge'

export const meta = { group: 'Display', name: 'Badge', description: 'Small status label with neutral, accent, info, success, warning and danger tones, soft or outline.' }

export function TonesExample() {
  return (
    <>
      <Badge tone="neutral">Neutral</Badge>
      <Badge tone="accent">Accent</Badge>
      <Badge tone="info">Info</Badge>
      <Badge tone="success">Success</Badge>
      <Badge tone="warning">Warning</Badge>
      <Badge tone="danger">Danger</Badge>
    </>
  )
}

export function OutlineExample() {
  return (
    <>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="outline" tone="success">
        Listed
      </Badge>
      <Badge tone="info">
        <Repeat aria-hidden="true" /> Recurring
      </Badge>
    </>
  )
}
