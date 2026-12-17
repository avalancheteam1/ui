# ProgressRing

`import { ProgressRing } from '@avalancheteam1/ui/progress-ring'`

Small circular percentage (0 to 100) with the value in the middle, for table cells and reports (a completion rate, an attendance share). One value in a circle; for several slices use `DonutChart`, for a task in progress use `ProgressBar`.

The number is plain text formatted with `Intl` and `useLocale()` ("42%", "42 %"), so it is read and translated like any cell value; the ring is decorative. The arc colour is never the only cue.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `number \| null \| undefined` | Required. Percentage, clamped to 0..100. `null`, `undefined` or `NaN` shows `labels.empty` (`–`) and an empty ring |
| `tone` | `'accent' \| 'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | Arc colour, default `accent` |
| `size` | `'sm' \| 'md'` | `sm` 36px (default, table cells), `md` 48px |
| `labels` | `LabelsOf<'progressRing'>` | `empty` |
| `className` | `string` | Merged with `cn()`; other `span` props are spread |

```tsx
<ProgressRing value={72} />
<ProgressRing value={rate} tone={rate < 50 ? 'warning' : 'success'} size="md" />
```
