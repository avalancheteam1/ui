import { Field } from '@avalancheteam1/ui/field'
import { Select } from '@avalancheteam1/ui/select'

export const meta = { group: 'Forms', name: 'Select', description: 'Native select. Use inside Field for label, description and error.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role">
        <Select defaultValue="member">
          <option value="member">Member</option>
          <option value="lead">Lead</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
    </div>
  )
}

export function SizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Select size="sm" aria-label="Small">
        <option>Small</option>
      </Select>
      <Select size="md" aria-label="Medium">
        <option>Medium</option>
      </Select>
      <Select size="lg" aria-label="Large">
        <option>Large</option>
      </Select>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role" disabled>
        <Select>
          <option>Member</option>
        </Select>
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role" error="Pick a role.">
        <Select defaultValue="">
          <option value="" disabled>
            Select a role
          </option>
          <option value="member">Member</option>
        </Select>
      </Field>
    </div>
  )
}

export function OptionsPropExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Chapter">
        <Select
          defaultValue="vienna"
          options={[
            { value: 'vienna', label: 'Vienna' },
            { value: 'berlin', label: 'Berlin' },
            { value: 'lagos', label: 'Lagos', disabled: true },
          ]}
        />
      </Field>
    </div>
  )
}

export function PlaceholderExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Chapter">
        <Select placeholder="Choose a chapter" defaultValue="">
          <option value="vienna">Vienna</option>
          <option value="lagos">Lagos</option>
        </Select>
      </Field>
    </div>
  )
}
