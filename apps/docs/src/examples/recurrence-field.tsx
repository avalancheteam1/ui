import { useState } from 'react'
import { RecurrenceField } from '@avalancheteam1/ui/recurrence-field'

export const meta = {
  group: 'Forms',
  name: 'RecurrenceField',
  description: 'Builds an RFC 5545 RRULE: frequency, interval, weekdays and an end condition.',
}

export function RecurrenceFieldExample() {
  const [rule, setRule] = useState<string | null>('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE')
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <RecurrenceField value={rule} onValueChange={setRule} />
      <code className="text-xs text-fg-muted">{rule ?? 'null'}</code>
    </div>
  )
}
