import { Field } from '@avalancheteam1/ui/field'
import { TimezoneSelect } from '@avalancheteam1/ui/timezone-select'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'TimezoneSelect',
  description: 'Searchable select over every IANA timezone, labelled with its UTC offset.',
}

export function DefaultExample() {
  const [tz, setTz] = useState<string | null>('Europe/Vienna')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="Timezone">
        <TimezoneSelect value={tz} onValueChange={setTz} />
      </Field>
      <p className="text-sm text-fg-muted">Value: {tz ?? 'none'}</p>
    </div>
  )
}

export function UncontrolledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Timezone" description="Legacy names map to current ones (Asia/Calcutta → Asia/Kolkata).">
        <TimezoneSelect defaultValue="Asia/Calcutta" />
      </Field>
    </div>
  )
}
