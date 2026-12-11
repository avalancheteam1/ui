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

```tsx
<Tooltip content="Save your changes"><Button>Save</Button></Tooltip>
```
