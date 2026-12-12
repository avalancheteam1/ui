import { Field } from '@avalancheteam1/ui/field'
import { Rating } from '@avalancheteam1/ui/rating'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'Rating', description: 'Star rating input (radio group), or a read-only display with partial stars.' }

export function InputExample() {
  const [value, setValue] = useState<number | null>(null)
  return (
    <div className="flex flex-col gap-3">
      <Field label="How was the event?">
        <Rating value={value} onValueChange={setValue} />
      </Field>
      <span className="text-sm text-fg-muted">{value == null ? 'No rating yet' : `You rated ${value}`}</span>
    </div>
  )
}

export function ReadOnlyExample() {
  return (
    <div className="flex flex-col gap-2">
      <Rating readOnly value={4.3} size="sm" />
      <Rating readOnly value={2.5} />
      <Rating readOnly value={5} size="lg" />
    </div>
  )
}

export function StatesExample() {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Required" error="Pick a rating">
        <Rating />
      </Field>
      <Field label="Disabled" disabled>
        <Rating defaultValue={3} />
      </Field>
      <Rating aria-label="Ten stars" max={10} size="sm" defaultValue={7} />
    </div>
  )
}
