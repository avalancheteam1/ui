# RecurrenceField

`import { RecurrenceField, parseRRule, formatRRule, summarizeRRule } from '@avalancheteam1/ui/recurrence-field'`

Builds a recurrence rule. The value is an RFC 5545 RRULE string (`FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE`) or `null` for "does not repeat". Frequencies: daily, weekly (weekday toggles), monthly (on day N), yearly; interval; end never, after N occurrences (`COUNT`) or on a date (`UNTIL` as local `YYYYMMDD`). `parseRRule` / `formatRRule` convert between the string and a `Recurrence` object (unknown parts are dropped); `summarizeRRule(rule, locale?, labels?)` returns text such as "Every 2 weeks on Mon, Wed" and works without React; `labels.summary` and `labels.unit` are function labels, so a translation can reorder the sentence. Clearing the interval, occurrences or end-date input is allowed while typing; a number is committed as soon as it is valid.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string \| null` | Required |
| `onValueChange` | `(value: string \| null) => void` | Required |
| `locale` | `string` | Weekday names and summary |
| `labels` | `Partial<RecurrenceFieldLabels>` | English defaults |

`untilFormat` is `date` (default, `UNTIL=20261231`) or `utc` (`UNTIL=20261231T225959Z`, the end of the picked local day in UTC, which RFC 5545 asks for when the event start has a time). `parseRRule` reads both and gives back the local date. `formatRRule(recurrence, { until })` takes the same option (`FormatRRuleOptions`). Monthly repeats by day of month (`BYMONTHDAY`) as before.

```tsx
const [rule, setRule] = useState<string | null>('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE')
<RecurrenceField value={rule} onValueChange={setRule} />
```
