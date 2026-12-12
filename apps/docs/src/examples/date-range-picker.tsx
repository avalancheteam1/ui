import { useState } from 'react'
import { Field } from '@avalancheteam1/ui/field'
import { DateRangePicker, type DateRange, type DateRangePreset } from '@avalancheteam1/ui/date-range-picker'

export const meta = {
  group: 'Forms',
  name: 'DateRangePicker',
  description: 'Range calendar in a popover with typed date fields; the week starts on the locale first weekday. Values are calendar dates at local midnight. Arrow keys move by day and week, PageUp/PageDown by month.',
}

const today = () => new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())

const presets: DateRangePreset[] = [
  {
    label: 'Last 7 days',
    value: () => {
      const to = today()
      return { from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - 6), to }
    },
  },
  {
    label: 'This month',
    value: () => {
      const t = today()
      return { from: new Date(t.getFullYear(), t.getMonth(), 1), to: new Date(t.getFullYear(), t.getMonth() + 1, 0) }
    },
  },
]

export function DefaultExample() {
  const [value, setValue] = useState<DateRange>({})
  return <DateRangePicker aria-label="Event dates" value={value} onValueChange={setValue} />
}

export function WithPresetsExample() {
  return <DateRangePicker aria-label="Report period" presets={presets} />
}

export function PreselectedExample() {
  return <DateRangePicker aria-label="Stay" defaultValue={{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 15) }} />
}

export function GermanLocaleExample() {
  return (
    <DateRangePicker
      aria-label="Zeitraum"
      locale="de-DE"
      labels={{ placeholder: 'Zeitraum wählen', previousMonth: 'Voriger Monat', nextMonth: 'Nächster Monat', clear: 'Zurücksetzen', from: 'Startdatum', to: 'Enddatum' }}
    />
  )
}

export function InFieldExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Stay" description="Check-in to check-out.">
        <DateRangePicker />
      </Field>
    </div>
  )
}

export function DisabledExample() {
  return <DateRangePicker aria-label="Locked period" disabled defaultValue={{ from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) }} />
}

export function BoundsExample() {
  const today = new Date()
  return <DateRangePicker aria-label="Past period" max={today} min={new Date(today.getFullYear() - 1, 0, 1)} />
}

const namedPresets: DateRangePreset[] = [
  {
    id: 'last_30',
    label: 'Last 30 days',
    value: () => {
      const to = today()
      return { from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - 29), to }
    },
  },
  { id: 'this_month', label: 'This month', value: presets[1]!.value },
  { id: 'all', label: 'All time', value: {} },
]

const ymd = (d?: Date) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '')

/** The preset id goes in the URL, so a shared link stays relative; a manual range stores its dates instead. */
export function UrlPresetExample() {
  const [query, setQuery] = useState('?range=last_30')
  const id = new URLSearchParams(query).get('range')
  return (
    <div className="flex flex-col gap-2">
      <DateRangePicker
        aria-label="Period"
        presets={namedPresets}
        preset={id}
        onPresetChange={(next) => next && setQuery(`?range=${next}`)}
        // onValueChange runs first; when the change came from a preset, onPresetChange then swaps the dates for its id.
        onValueChange={(range) => setQuery(`?from=${ymd(range.from)}&to=${ymd(range.to)}`)}
      />
      <code translate="no" dir="ltr" className="text-sm text-fg-muted">
        {query}
      </code>
    </div>
  )
}
