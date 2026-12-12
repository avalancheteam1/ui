# MonthCalendar

`import { MonthCalendar } from '@avalancheteam1/ui/month-calendar'`

Month grid for events with a header (month name, previous, today, next). Each day shows up to three event chips plus "+k more"; below `sm` it collapses to a compact grid with dots. When `onSelectEvent` is supplied, activating a day shows all its events below the grid as individually selectable buttons. Arrow keys move between days (roving tabindex, PageUp/PageDown change month), Enter or click selects. Dates are local calendar dates.

| Prop | Type | Notes |
| --- | --- | --- |
| `month`, `defaultMonth`, `onMonthChange` | `Date` | Any date in the month; controlled or uncontrolled |
| `events` | `{ id: string; date: Date; allDay?: boolean; label: string; tone?: 'neutral' \| 'accent' \| 'info' \| 'success' \| 'warning' \| 'danger' }[]` | Required. `date` is the local start; `allDay: false` shows the start time and sorts by it. All-day dates stored as UTC midnight: pass `new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())`. Recurring events: one entry per occurrence |
| `maxEvents` | `number` | Events per day before "+k more" (which expands the day); default 3 |
| `onSelectDate`, `onSelectEvent` | `(date) => void`, `(event) => void` | |
| `selectedDate` | `Date` | |
| `weekStartsOn` | `number` | 0 = Sunday ... 6; default the first weekday of an explicit locale (`locale` prop or LabelsProvider), else Monday |
| `locale` | `string` | BCP 47 tag; default the LabelsProvider locale, then `en-US` |
| `labels` | `{ previousMonth; nextMonth; today; more: (count) => string; less; dayWithEvents: (date, count) => string }` | English defaults |

`MonthCalendarEvent.tone` also takes `cat-1` to `cat-8`; `tooltip` is longer text for the browser tooltip (default the label).

```tsx
<MonthCalendar
  events={[{ id: '1', date: new Date(2025, 5, 12), label: 'Design review', tone: 'info' }]}
  onSelectDate={(date) => setDay(date)}
/>
```
