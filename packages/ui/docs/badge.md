# Badge

`import { Badge, badgeVariants } from '@avalancheteam1/ui/badge'`

`tone`: `'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger'` (default `neutral`); `variant`: `'soft'` (tinted fill, default) or `'outline'` (border in the tone colour, no fill); all `<span>` attributes. A leading lucide icon is sized automatically. For a one-off colour pass `className`; it wins over the tone.

```tsx
<Badge tone="success">Active</Badge>
```
