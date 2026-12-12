# LoadError

`import { LoadError } from '@avalancheteam1/ui/load-error'`

Block shown when a page or list failed to load (`role="alert"`). `title`, `message`, `onRetry` (shows a retry button), `retryLabel`, `icon` (decorative, above the title), `compact` (one inline line, `title: message` plus a retry link, for cards and feeds); all `<div>` attributes.

```tsx
<LoadError message="Could not load members." onRetry={refetch} />
<LoadError compact title="Failed to load" message={error} onRetry={refetch} />
```

`labels` overrides the strings of this component per instance (keys `message`, `retry`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `retryLabel` (use `labels.retry`).
