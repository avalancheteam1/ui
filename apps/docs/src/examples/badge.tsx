import { Repeat } from 'lucide-react'
import { Badge } from '@avalancheteam1/ui/badge'

export const meta = { group: 'Display', name: 'Badge', description: 'Small label with neutral, accent, info, success, warning and danger tones plus categorical tones cat-1 to cat-8, soft or outline.' }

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

const roles = ['Admin', 'Mentor', 'Builder', 'Speaker', 'Sponsor', 'Judge', 'Organiser', 'Member'] as const
const roleTone = { Admin: 'cat-1', Mentor: 'cat-2', Builder: 'cat-3', Speaker: 'cat-4', Sponsor: 'cat-5', Judge: 'cat-6', Organiser: 'cat-7', Member: 'cat-8' } as const

/** Categorical tones for categories without meaning; the app owns the mapping. */
export function CategoriesExample() {
  return (
    <>
      {roles.map((r) => (
        <Badge key={r} tone={roleTone[r]}>
          {r}
        </Badge>
      ))}
      <Badge tone="cat-5" variant="outline">
        Outline
      </Badge>
    </>
  )
}
