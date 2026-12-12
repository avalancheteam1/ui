# Slider

`import { Slider } from '@avalancheteam1/ui/slider'`

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue` | `number \| number[]` | An array makes a range |
| `onValueChange` | `(value: number) => void` or `(value: number[]) => void` | Typed by `value`/`defaultValue`: a number gives a number, an array gives `number[]` |
| `min`, `max`, `step` | `number` | |
| `aria-label` | `string` | Optional inside a `<Field>` (the Field label names it); standalone it needs one |
| `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid` | | Wired by a surrounding `<Field>`; set them yourself only outside a Field |
| `thumbLabels` | `string[]` | Names of range thumbs, in order (default `Minimum`, `Maximum`) |
| `formatValue` | `(value: number) => string` | Formats `aria-valuetext` and the readout, e.g. `` (v) => `${v}%` `` |
| `showValue` | `boolean` | Shows the current value next to the track |
| `disabled`, `name` | | |

```tsx
<Slider aria-label="Radius" defaultValue={[20, 60]} thumbLabels={['Minimum', 'Maximum']} />
```

`labels` overrides the strings of this component per instance (keys `maximum`; precedence: defaults, `LabelsProvider`, `labels`).
