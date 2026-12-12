# ErrorBanner

`import { ErrorBanner } from '@avalancheteam1/ui/error-banner'`

Inline error strip (`role="alert"`); children are the message. Renders nothing while children are empty (`null`, `false`, `''`), so it can stay mounted: `<ErrorBanner>{error}</ErrorBanner>`. `onRetry` shows a retry button, `retryLabel` renames it.

```tsx
<ErrorBanner onRetry={retry}>Saving failed.</ErrorBanner>
```

`labels` overrides the strings of this component per instance (keys `retry`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `retryLabel` (use `labels.retry`).
