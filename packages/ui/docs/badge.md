# Badge

`import { Badge, badgeVariants } from '@avalancheteam1/ui/badge'`

`tone`: `'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'cat-1'` ... `'cat-8'` (default `neutral`); `variant`: `'soft'` (tinted fill, default) or `'outline'` (border in the tone colour, no fill); all `<span>` attributes. A leading lucide icon is sized automatically. For a one-off colour pass `className`; it wins over the tone.

`render` renders another element instead of the `span` (`render={<a href="/status" />}`); it keeps its own props and gets the badge classes. A `Badge` inside a `Tooltip` works: the tooltip wraps it in a focusable element.

```tsx
<Badge tone="success">Active</Badge>
```

## Categorical tones

`cat-1` to `cat-8` are eight distinct colours with no meaning, for categories such as roles, tiers or types. Their hues are kept clearly apart from the status tones and the accent (tested in both themes), so a category never reads as info, success, warning or danger. Status (active, failed, pending) stays on the semantic tones. The library does not map categories to colours: your app owns that mapping, keep it fixed so a category always gets the same colour. The colour is never the only cue, the badge text names the category.

```tsx
const roleTone = { admin: 'cat-1', mentor: 'cat-2', member: 'cat-3' } as const
<Badge tone={roleTone[user.role]}>{user.roleLabel}</Badge>
```
