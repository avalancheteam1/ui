# IconButton

`import { IconButton } from '@avalancheteam1/ui/icon-button'`

Square icon-only Button. Props of Button (with `loading` the spinner replaces the icon; `size` also takes `xs`, a compact 28px row action for tables and chips), plus a required `aria-label: string` (also its tooltip, shown on hover and keyboard focus; no native `title`), `tooltip` (`false` for none, or a node replacing the text; skipped inside your own `<Tooltip>`) and `tone` (`'neutral' | 'danger'`, default `neutral`; `danger` colours the hover state, for delete actions with `variant="ghost"`).

```tsx
<IconButton aria-label="Close" variant="ghost"><X aria-hidden="true" className="size-5" /></IconButton>
```
