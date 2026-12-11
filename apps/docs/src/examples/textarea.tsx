import { Field } from '@avalancheteam1/ui/field'
import { Textarea } from '@avalancheteam1/ui/textarea'

export const meta = { group: 'Forms', name: 'Textarea', description: 'Multi-line text input. Use inside Field for label, description and error.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Bio" description="A few sentences.">
        <Textarea placeholder="Tell us about yourself" />
      </Field>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Bio" disabled>
        <Textarea defaultValue="Locked." />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Bio" error="Bio is required.">
        <Textarea />
      </Field>
    </div>
  )
}

export function AutoResizeExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Notes" description="Grows as you type.">
        <Textarea autoResize rows={2} />
      </Field>
    </div>
  )
}
