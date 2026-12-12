# Rating

`import { Rating } from '@avalancheteam1/ui/rating'`

Star rating. Interactive it is a radio group (Base UI): click a star, or arrow keys move and select, Tab leaves the group. Each star is a 44px target and is named "3 stars". Filled stars differ in shape (filled vs outline), not only in colour, and use `Highlight` in forced colours. With `readOnly` it is a single image named "Rated 4.3 out of 5" with partially filled stars, for averages.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `number \| null` | Controlled. `null` is no rating. Fractions are shown as partial stars when `readOnly`, rounded otherwise. |
| `defaultValue` | `number \| null` | Uncontrolled start value. |
| `onValueChange` | `(value: number) => void` | |
| `max` | `number` | Number of stars. Default `5`. |
| `readOnly` | `boolean` | Display only (`role="img"`); needs no name. |
| `size` | `'sm' \| 'md' \| 'lg'` | Star size. Default `md`. The click target stays 44px. |
| `name` | `string` | Submits the number with the form (own prop or `<Field name>`). |
| `disabled` | `boolean` | |
| `required` | `boolean` | |
| `invalid` | `boolean` | Outlined stars turn danger, with a dashed outline around the group in forced colours. Inside a Field, the Field `error` sets it. |
| `aria-label` | `string` | Names the group outside a Field. |
| `labels` | `LabelsOf<'rating'>` | `star(n)` names each star, `rated(value, max)` names the read-only image (value already formatted with the locale). |

```tsx
<Field label="How was the event?" name="rating">
  <Rating />
</Field>
<Rating readOnly value={4.3} size="sm" />
```
