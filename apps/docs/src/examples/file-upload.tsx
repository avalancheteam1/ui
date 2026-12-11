import { Field } from '@avalancheteam1/ui/field'
import { FileUpload } from '@avalancheteam1/ui/file-upload'

export const meta = { group: 'Forms', name: 'FileUpload', description: 'Accessible dropzone with file list, limits and rejection messages.' }

export function DefaultExample() {
  return (
    <Field label="Attachment" description="Images up to 2 MB">
      <FileUpload accept="image/*" maxBytes={2_000_000} />
    </Field>
  )
}

export function MultipleExample() {
  return (
    <Field label="Documents">
      <FileUpload multiple maxFiles={3} accept=".pdf" />
    </Field>
  )
}
