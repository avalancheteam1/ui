# RadioGroup

`import { RadioGroup } from '@avalancheteam1/ui/radio-group'`

Plain radio buttons (Base UI). For tile-style radios see TileGroup. Arrow keys move and select; the whole row is clickable. Inside a `<Field>` the Field label names the group; standalone pass `aria-label`.

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `RadioOption[]` | `{ value, label, description?, disabled? }` |
| `value` / `defaultValue` | `string` | |
| `onValueChange` | `(value: string) => void` | |
| `orientation` | `vertical \| horizontal` | Default `vertical` |
| `name`, `disabled`, `invalid`, `aria-label` | | |

```tsx
<Field label="Plan"><RadioGroup defaultValue="free" options={[{ value: 'free', label: 'Free' }, { value: 'pro', label: 'Pro' }]} /></Field>
```
