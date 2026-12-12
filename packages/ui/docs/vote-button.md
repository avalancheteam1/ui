# VoteButton

`import { VoteButton } from '@avalancheteam1/ui/vote-button'`

Upvote pill with a count. A toggle button with `aria-pressed`; optimistic updates are up to the app.

| Prop | Type | Notes |
|---|---|---|
| `count` | `number` | Shown in the pill |
| `voted` | `boolean` | Sets `aria-pressed` and the filled style |
| `onToggle` | `() => void` | Click handler |
| `label` | `string` | Accessible name, default "Upvote" |
| `disabled` | `boolean` | Plus all button attributes |

`size` (`'sm'` default, `'md'`) and `icon` (replaces the chevron, e.g. a heart; decorative).

```tsx
<VoteButton count={12} voted={voted} onToggle={() => setVoted(!voted)} />
```

`labels` overrides the strings of this component per instance (keys `upvote`; precedence: defaults, `LabelsProvider`, `labels`).
