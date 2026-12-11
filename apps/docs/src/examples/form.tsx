import { Field } from '@avalancheteam1/ui/field'
import { Form, FormSubmit } from '@avalancheteam1/ui/form'
import { Input } from '@avalancheteam1/ui/input'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'Form', description: 'Schema validation, field errors, submitting state and unsaved-changes warning.' }

const schema = {
  '~standard': {
    validate: (v: unknown) => {
      const email = String((v as { email?: string }).email ?? '')
      return email.includes('@') ? { value: v } : { issues: [{ message: 'Enter a valid email', path: ['email'] }] }
    },
  },
}

export function DefaultExample() {
  const [saved, setSaved] = useState(false)
  return (
    <Form
      schema={schema}
      warnOnUnsavedChanges
      className="flex flex-col gap-3"
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 800))
        setSaved(true)
      }}
    >
      <Field label="Email" name="email">
        <Input name="email" />
      </Field>
      <FormSubmit>{saved ? 'Saved' : 'Save'}</FormSubmit>
    </Form>
  )
}
