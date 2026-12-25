# Banner

`import { Banner } from '@avalancheteam1/ui/banner'`

Inline message strip. `tone` is `neutral`, `info` (default), `accent`, `success`, `warning` or `danger`; each has an icon (replace with `icon`, hide with `icon={false}`) so tone is never colour-only. Role is `status` for neutral, info, accent and success and `alert` for warning and danger; `role` overrides it (a warning that is not urgent: `role="status"`). `title`, children, `action` (button or link slot, below the text when the banner is narrow), and `onDismiss` (shows a close button; `dismissLabel` renames it).

Tones: `accent`, `neutral`, `info`, `success`, `warning`, `danger`. `warning` and `danger` are `role="alert"`, the others `role="status"`; pass `role` to change that (a warning that is not urgent: `role="status"`).

```tsx
<Banner tone="warning" title="Maintenance" onDismiss={close}>Saturday 02:00 UTC.</Banner>
```

`labels` overrides the strings of this component per instance (keys `dismiss`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `dismissLabel` (use `labels.dismiss`).
