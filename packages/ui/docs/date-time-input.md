# DateTimeInput

`import { DateTimeInput } from '@avalancheteam1/ui/date-time-input'`

An instant (a deadline, a start time) entered as date and time in an explicit IANA time zone: a [DatePicker](date-picker.md), a [TimeInput](time-input.md), the effective UTC offset as text (`UTC+01:00 Europe/Vienna`) and, with `showTimeZone`, a [TimezoneSelect](timezone-select.md). The value is a `Date` (an instant in UTC); the organiser types "2027-03-01 18:00" in `Europe/Vienna` and you get `2027-03-01T17:00:00.000Z`.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `Date \| null` | `null` until both date and time are set; clearing either emits `null`. An invalid `Date` shows as empty |
| `timeZone` | `string` | IANA zone the date and time are entered in. Default: the viewer's zone (`UTC` during server render). An unknown zone falls back to `UTC` and warns in development |
| `onTimeZoneChange` | `(timeZone: string) => void` | Called when the user picks a zone in the built-in select; without `timeZone` the select works uncontrolled. With a controlled `timeZone` and no handler the select changes nothing (warning in development) |
| `showTimeZone` | `boolean` | Renders a TimezoneSelect next to the inputs; the offset text then drops the zone name |
| `name` | `string` | Form field name (or the surrounding Field's); submits the instant as ISO 8601 UTC (`2027-03-01T17:00:00.000Z`), `''` when empty |
| `locale` | `string` | BCP 47 tag for the date; default the LabelsProvider locale |
| `min`, `max` | `Date` | Earliest and latest instant. Days outside, as seen in `timeZone`, are disabled; on the boundary day the time input gets a native `min` / `max` (`HH:MM`). A value outside is still emitted but marked invalid (`aria-invalid` on both parts), so validate it on submit too |
| `disabled` | `boolean` | Disables every part |
| `required` | `boolean` | Makes the time input natively required, so an empty input blocks the form (also set by a required Field) |
| `invalid` | `boolean` | Marks the inputs invalid (also set by a Field `error`) |
| `labels` | `LabelsOf<'dateTimeInput'>` | `{ date, time, timeZone }`: names of the three parts |
| `className` | `string` | On the group wrapper; other `div` props are spread there too |

Inside a `Field` the wrapper is a `group` named by the Field label and described by its description and error; outside one pass `aria-label`.

**Rules for times that do not map one to one** (the same as Temporal's `'compatible'`):

- A time in a spring-forward gap does not exist and moves forward by the gap: 02:30 on the day Vienna jumps from 02:00 to 03:00 becomes 03:30 local time.
- A time in a fall-back overlap happens twice; the earlier one (still on summer time) is used.

**Picking a date fills an empty time** with the current time in `timeZone`, rounded up to the full hour (11:48 becomes 12:00), so one click gives a complete value. A time already entered is kept.

**Changing the zone keeps the wall-clock time.** Picking another zone in the built-in select keeps the date and time the user typed, so the instant changes (`18:00 Europe/Vienna` becomes `18:00 Asia/Tokyo`). Changing the `timeZone` prop from outside shows the same instant in the new zone.

```tsx
const [deadline, setDeadline] = useState<Date | null>(null)
const [zone, setZone] = useState('Europe/Vienna')

<Field label="Submission deadline" name="deadline">
  <DateTimeInput value={deadline} onValueChange={setDeadline} timeZone={zone} onTimeZoneChange={setZone} showTimeZone />
</Field>
```
