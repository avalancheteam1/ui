import { Field } from '@avalancheteam1/ui/field'
import { FormGroup } from '@avalancheteam1/ui/form-group'
import { Input } from '@avalancheteam1/ui/input'

export const meta = { group: 'Forms', name: 'FormGroup', description: 'Bordered fieldset with the legend on the border, for sections of a longer form.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm space-y-4">
      <FormGroup legend="Contact" required>
        <Field label="Name" required>
          <Input />
        </Field>
        <Field label="Email" required>
          <Input type="email" />
        </Field>
      </FormGroup>
      <FormGroup legend="Links">
        <Field label="Website">
          <Input type="url" placeholder="https://" />
        </Field>
      </FormGroup>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <FormGroup legend="Locked section" disabled>
        <Field label="Name">
          <Input defaultValue="Ada" />
        </Field>
      </FormGroup>
    </div>
  )
}
