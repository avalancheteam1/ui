# DateTile

`import { DateTile } from '@avalancheteam1/ui/date-tile'`

Small calendar-leaf tile with month abbreviation and day number, formatted with `Intl`. Presentational; the full date is its accessible name. The tile is marked `translate="no"`: browser page translation mistranslates lone abbreviations such as "Thu" or "Sat", so set `locale` to show it in the reader's language.

| Prop | Type | Notes |
| --- | --- | --- |
| `date` | `Date` | Required, local calendar date |
| `size` | `'sm' \| 'md'` | Default `md` |
| `weekday` | `boolean` | Short weekday, `md` only |
| `accent` | `boolean` | Accent-coloured month |
| `locale` | `string` | BCP 47 tag |

```tsx
<DateTile date={new Date(2025, 5, 12)} weekday accent />
```
