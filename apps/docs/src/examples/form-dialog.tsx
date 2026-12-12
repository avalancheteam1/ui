import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { Field } from '@avalancheteam1/ui/field'
import { FormDialog } from '@avalancheteam1/ui/form-dialog'
import type { StandardSchema } from '@avalancheteam1/ui/form'
import { Input } from '@avalancheteam1/ui/input'
import { Textarea } from '@avalancheteam1/ui/textarea'

export const meta = { group: 'Overlays', name: 'FormDialog', description: 'Dialog around one form: submits, shows errors and closes only on success.' }

const projectSchema: StandardSchema<{ name: string; summary: string }> = {
  '~standard': {
    validate: (v) => {
      const { name = '', summary = '' } = v as Record<string, string>
      return name.trim() ? { value: { name, summary } } : { issues: [{ message: 'Enter a name.', path: ['name'] }] }
    },
  },
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function BasicExample() {
  const [saved, setSaved] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-start gap-2">
      <FormDialog
        trigger={<Button>New project</Button>}
        title="New project"
        description="Takes a second to save. Type something and press Escape to see the discard prompt."
        schema={projectSchema}
        labels={{ submit: 'Create' }}
        onSubmit={async (values) => {
          await wait(1000)
          setSaved(values.name)
        }}
      >
        <Field label="Name" name="name" required>
          <Input />
        </Field>
        <Field label="Summary" name="summary">
          <Textarea />
        </Field>
      </FormDialog>
      <p role="status" className="text-sm text-fg-muted">
        {saved && <span key={saved}>Created {saved}</span>}
      </p>
    </div>
  )
}

export function ErrorExample() {
  return (
    <FormDialog
      trigger={<Button variant="secondary">Rename (fails)</Button>}
      title="Rename"
      onSubmit={async () => {
        await wait(600)
        throw new Error('That name is already taken.')
      }}
    >
      <Field label="Name" name="name">
        <Input defaultValue="Apollo" />
      </Field>
    </FormDialog>
  )
}
