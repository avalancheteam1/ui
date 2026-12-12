import { Field } from '@avalancheteam1/ui/field'
import { LabelsProvider } from '@avalancheteam1/ui/labels'
import { Input } from '@avalancheteam1/ui/input'

import { Pagination } from '@avalancheteam1/ui/pagination'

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

export function RightToLeftExample() {
  return (
    <div dir="rtl" className="w-full max-w-sm">
      <LabelsProvider dir="rtl" locale="ar">
        <Field label="الشركة" optional>
          <Input />
        </Field>
        <Pagination page={2} pageCount={5} onPageChange={() => {}} className="mt-4" />
      </LabelsProvider>
    </div>
  )
}
