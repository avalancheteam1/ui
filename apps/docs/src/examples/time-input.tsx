import { useState } from 'react'
import { Field } from '@avalancheteam1/ui/field'
import { TimeInput } from '@avalancheteam1/ui/time-input'

export const meta = { group: 'Forms', name: 'TimeInput', description: 'Native time input in the library control look; value is HH:MM.' }

export function DefaultExample() {
  const [time, setTime] = useState('09:30')
  return (
    <div className="w-full max-w-xs">
      <Field label="Starts at">
        <TimeInput value={time} onValueChange={setTime} />
      </Field>
    </div>
  )
}
