# Checkbox

`import { Checkbox } from '@avalancheteam1/ui/checkbox'`

Base UI Checkbox. Props of Base UI `Checkbox.Root` (`checked`, `defaultChecked`, `onCheckedChange`, `indeterminate`, `name`, `disabled`, ...) plus:

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `ReactNode` | Without it set `aria-label`, or put it in a `<Field>` whose label then names it |
| `invalid` | `boolean` | `aria-invalid` and danger border |
| `labelClassName` | `string` | Class of the wrapping label |

```tsx
<Checkbox label="Send me updates" defaultChecked />
```
