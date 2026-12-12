# Tooltip

`import { Tooltip, TooltipProvider } from '@avalancheteam1/ui/tooltip'`

| Prop | Type | Notes |
| --- | --- | --- |
| `content` | `ReactNode` | Short hint; never the only way to learn something |
| `children` | `ReactElement` | A focusable element |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | Default `top` |
| `align` | `'start' \| 'center' \| 'end'` | Default `center` |
| `delay` | `number` | Hover delay in ms, default 300 |

`InTooltipContext` (boolean) is true inside a trigger; IconButton reads it to avoid a second tooltip. In development a warning is logged when the trigger is not focusable.

`TooltipProvider` optionally shares delay state across several tooltips.

The trigger is used as it is when it is a button, link or input. A disabled control, a plain element (`span`, `div`) or a `Badge` is wrapped in a `span` that takes the hover and focus (disabled children get `pointer-events-none`; the choice is made on the first render, so a button that is enabled later keeps its element and focus), so the tooltip still opens on hover and keyboard focus and no `tabIndex={0}` is needed. `wrap` forces (`true`) or prevents (`false`) the wrapper.

```tsx
<Tooltip content="Save your changes"><Button>Save</Button></Tooltip>
```
