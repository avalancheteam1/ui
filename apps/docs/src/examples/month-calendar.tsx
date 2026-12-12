import { useState } from 'react'
import { MonthCalendar } from '@avalancheteam1/ui/month-calendar'

export const meta = {
  group: 'Data',
  name: 'MonthCalendar',
  description: 'Month grid with event chips, keyboard navigation and a compact dot view on mobile.',
}

const y = new Date().getFullYear()
const m = new Date().getMonth()
const events = [
  { id: '1', date: new Date(y, m, 3), label: 'Design review', tone: 'info' as const },
  { id: '2', date: new Date(y, m, 3), label: 'Team lunch', tone: 'success' as const },
  { id: '3', date: new Date(y, m, 3), label: 'Planning', tone: 'accent' as const },
  { id: '4', date: new Date(y, m, 12), label: 'Release freeze', tone: 'danger' as const },
  { id: '5', date: new Date(y, m, 20), label: 'Workshop', tone: 'warning' as const },
]

export function MonthCalendarExample() {
  const [selected, setSelected] = useState<Date>()
  const [eventLabel, setEventLabel] = useState<string>()
  return (
    <div className="w-full">
      <MonthCalendar
        events={events}
        selectedDate={selected}
        onSelectDate={(day) => {
          setSelected(day)
          setEventLabel(undefined)
        }}
        onSelectEvent={(event) => setEventLabel(event.label)}
      />
      <p role="status" className="mt-2 text-sm text-fg-muted">{eventLabel ?? selected?.toDateString() ?? 'No day selected'}</p>
    </div>
  )
}
