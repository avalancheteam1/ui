import { useState } from 'react'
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

/** Button mode for an import: the trigger spins while the picked file uploads. */
export function ImportButtonExample() {
  const [loading, setLoading] = useState(false)
  return (
    <FileUpload
      variant="button"
      aria-label="Import CSV"
      accept=".csv"
      loading={loading}
      onValueChange={(files) => {
        if (!files.length) return
        setLoading(true)
        setTimeout(() => setLoading(false), 1500)
      }}
    />
  )
}
