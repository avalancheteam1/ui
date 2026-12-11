import { Field } from '@avalancheteam1/ui/field'
import { LabelsProvider } from '@avalancheteam1/ui/labels'
import { Input } from '@avalancheteam1/ui/input'

export const meta = { group: 'Forms', name: 'Labels', description: 'Localise every default string of the library once.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <LabelsProvider labels={{ field: { optional: 'optional (de)' } }} locale="de-DE">
        <Field label="Company" optional>
          <Input />
        </Field>
      </LabelsProvider>
    </div>
  )
}
