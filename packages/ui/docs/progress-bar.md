# ProgressBar

`import { ProgressBar } from '@avalancheteam1/ui/progress-bar'`

`value` (required), `max` (default 100), `tone` (`'accent' | 'info' | 'success' | 'warning' | 'danger'`), `aria-label` (or `aria-labelledby`), `showValue` (rounded percentage after the bar; `className` then styles the wrapper), `minPercent` (minimum drawn fill so tiny progress stays visible; the reported value is unchanged).

`trackClassName` / `fillClassName` style the track and the fill. `completeTone` (e.g. `"success"`, opt-in) swaps the fill tone once `value >= max`.

`tone` is one of `neutral`, `accent` (default), `info`, `success`, `warning`, `danger`.

```tsx
<ProgressBar aria-label="Upload" value={40} tone="success" />
```
