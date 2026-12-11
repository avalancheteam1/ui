# TimeInput

`import { TimeInput } from '@avalancheteam1/ui/time-input'`

Native `<input type="time">` in the library control look. Inside a `Field` it is labelled and wired automatically; standalone it needs `aria-label`. The value is a 24-hour `'HH:MM'` string (`''` when empty).

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `string` | `'HH:MM'` |
| `size` | `'sm' \| 'md' \| 'lg'` | Default `md` |
| `invalid` | `boolean` | Alias for `aria-invalid` |
| (all other `<input>` attributes, e.g. `min`, `max`, `step`) | | |

```tsx
<Field label="Starts at"><TimeInput value={time} onValueChange={setTime} /></Field>
```
