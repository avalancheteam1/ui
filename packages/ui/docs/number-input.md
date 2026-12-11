# NumberInput

`import { NumberInput } from '@avalancheteam1/ui/number-input'`

Numeric field with decrement and increment buttons (Base UI NumberField). Inside a `<Field>` it is labelled and wired automatically; standalone pass `aria-label`.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` / `defaultValue` | `number \| null` | Controlled / uncontrolled |
| `onValueChange` | `(value: number \| null) => void` | |
| `min`, `max`, `step` | `number` | |
| `format`, `locale` | `Intl.NumberFormatOptions`, `string` | Display format, e.g. currency |
| `size` | `sm \| md \| lg` | Default `md` |
| `disabled`, `invalid`, `name` | | |
| `labels` | `{ decrease, increase }` | Names of the step buttons |

```tsx
<Field label="Seats"><NumberInput defaultValue={1} min={1} max={10} /></Field>
```
