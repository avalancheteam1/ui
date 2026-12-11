import { Field } from '@avalancheteam1/ui/field'
import { Input } from '@avalancheteam1/ui/input'
import { AtSign, Search } from 'lucide-react'

export const meta = { group: 'Forms', name: 'Input', description: 'Text input. Use inside Field for label, description and error.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Name" description="As shown on your profile.">
        <Input placeholder="Ada Lovelace" />
      </Field>
    </div>
  )
}

export function SizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input size="md" aria-label="Medium" placeholder="Medium" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Name" disabled>
        <Input defaultValue="Ada Lovelace" />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Email" error="Enter a valid email address.">
        <Input type="email" defaultValue="ada@" />
      </Field>
    </div>
  )
}

export function LeadingTrailingExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input aria-label="Handle" leading={<AtSign aria-hidden="true" className="size-4" />} placeholder="handle" />
      <Input aria-label="Amount" trailing="USD" placeholder="0.00" inputMode="decimal" />
      <Input aria-label="Filter" leading={<Search aria-hidden="true" className="size-4" />} invalid defaultValue="no match" />
    </div>
  )
}

// Type presets set autocomplete, input mode and a placeholder.
export function TypePresetsExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field label="Email"><Input type="email" /></Field>
      <Field label="Website"><Input type="url" /></Field>
      <Field label="Phone"><Input type="tel" /></Field>
    </div>
  )
}
