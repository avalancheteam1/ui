# Timeline

`import { Timeline } from '@avalancheteam1/ui/timeline'`

Vertical feed of dated items: a tinted icon tile per item joined by a line, title, a `<time>` stamp, optional body and meta. Times use `Intl` by default; pass `formatAt` for relative times. Renders an `<ol>` and accepts its attributes.

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `{ id, icon?, tone?, title, at, body?, meta? }[]` | `at` is a `Date` or date string; `tone`: `neutral`, `info`, `success`, `warning`, `danger`. |
| `formatAt` | `(at: Date) => string` | Default: medium date and short time. |
| `compact` | `boolean` | Smaller tiles and spacing. |

`at` is optional (a stage list has no dates). `state` is `done` (default), `active` (`aria-current="step"`, ringed tile, "Current:" for screen readers) or `upcoming` (dashed tile, dimmed, "Upcoming:"). An item's `children` render under its body (sub-stages, a progress bar). `tone` also takes `cat-1` to `cat-8`. `groupByMonth` puts a month heading above each month's items. `labels` (`active`, `upcoming`) names the states.

There is no per-item tooltip: the item already shows its body and meta; use those.

```tsx
<Timeline items={[{ id: '1', tone: 'success', title: 'Invoice paid', at: '2026-03-02T09:30:00Z', body: 'Acme Ltd paid #1042' }]} />
```
