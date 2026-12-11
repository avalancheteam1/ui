import { Field } from '@avalancheteam1/ui/field'
import { PasswordInput } from '@avalancheteam1/ui/password-input'

export const meta = { group: 'Forms', name: 'PasswordInput', description: 'Input with a show/hide toggle and password-manager friendly defaults.' }

export function DefaultExample() {
  return (
    <Field label="Password">
      <PasswordInput />
    </Field>
  )
}

export function SignUpExample() {
  return (
    <Field label="New password" description="At least 12 characters">
      <PasswordInput autoComplete="new-password" />
    </Field>
  )
}
