# RelativeTime

`import { RelativeTime } from '@avalancheteam1/ui/relative-time'`

"3 hours ago" as a `<time>`, with the full date and time in the `title`. All `<time>` attributes pass through.

| Prop | Type | Notes |
| --- | --- | --- |
| `date` | `Date \| string \| number` | An invalid date renders an empty `<time>` |
| `maxDays` | `number` | From this many days away the date is shown instead ("Jan 5, 2026"). Default: always relative |
| `locale` | `string` | Default: the `LabelsProvider` locale |

```tsx
<RelativeTime date={comment.createdAt} maxDays={7} className="text-fg-muted" />
```

The server renders the date (in UTC) and the browser swaps in the relative text after hydration, so there is no mismatch. All instances share one timer that runs once a minute. For a plain string use `formatRelativeTime` from `@avalancheteam1/ui/utils`.
