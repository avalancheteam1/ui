# RecurrenceField

`import { RecurrenceField, parseRRule, formatRRule, summarizeRRule } from '@avalancheteam1/ui/recurrence-field'`

Builds a recurrence rule. The value is an RFC 5545 RRULE string (`FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE`) or `null` for "does not repeat". Frequencies: daily, weekly (weekday toggles), monthly (on day N), yearly; interval; end never, after N occurrences (`COUNT`) or on a date (`UNTIL` as local `YYYYMMDD`). `parseRRule` / `formatRRule` convert between the string and a `Recurrence` object (unknown parts are dropped); `summarizeRRule` returns text such as "Every 2 weeks on Mon, Wed".

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string \| null` | Required |
| `onChange` | `(value: string \| null) => void` | Required |
| `locale` | `string` | Weekday names and summary |
| `labels` | `Partial<RecurrenceFieldLabels>` | English defaults |

```tsx
const [rule, setRule] = useState<string | null>('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE')
<RecurrenceField value={rule} onChange={setRule} />
```
