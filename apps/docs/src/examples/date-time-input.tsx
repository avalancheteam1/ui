import { useState } from 'react'
import { DateTimeInput } from '@avalancheteam1/ui/date-time-input'
import { Field } from '@avalancheteam1/ui/field'

export const meta = { group: 'Forms', name: 'DateTimeInput', description: 'Date and time input in a chosen IANA time zone; the value is an instant (Date).' }

export function BasicExample() {
  const [deadline, setDeadline] = useState<Date | null>(new Date('2027-03-01T17:00:00Z'))
  const [zone, setZone] = useState('Europe/Vienna')
  return (
    <div className="flex flex-col gap-2">
      <Field label="Submission deadline" description="Entered in the organiser's time zone.">
        <DateTimeInput value={deadline} onValueChange={setDeadline} timeZone={zone} onTimeZoneChange={setZone} showTimeZone />
      </Field>
      <p className="text-sm text-fg-muted">
        Stored: <code translate="no">{deadline ? deadline.toISOString() : 'null'}</code>
      </p>
    </div>
  )
}

export function ViewerZoneExample() {
  return (
    <Field label="Start time" description="In your own time zone.">
      <DateTimeInput />
    </Field>
  )
}

export function InvalidExample() {
  return (
    <Field label="Deadline" error="The deadline must be in the future.">
      <DateTimeInput defaultValue={new Date('2020-01-01T09:00:00Z')} timeZone="UTC" />
    </Field>
  )
}
