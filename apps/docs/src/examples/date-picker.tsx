import { useState } from 'react'
import { DatePicker } from '@avalancheteam1/ui/date-picker'
import { Field } from '@avalancheteam1/ui/field'

export const meta = {
  group: 'Forms',
  name: 'DatePicker',
  description: 'Single date calendar in a popover with a typed date field. Values are calendar dates at local midnight.',
}

export function DefaultExample() {
  const [value, setValue] = useState<Date | null>(null)
  return <DatePicker aria-label="Due date" value={value} onValueChange={setValue} />
}

export function InFieldExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Start date" description="Local calendar date.">
        <DatePicker min={new Date()} />
      </Field>
    </div>
  )
}
