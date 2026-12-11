# StatusPill

`import { StatusPill } from '@avalancheteam1/ui/status-pill'`

A Badge (same `tone`, `variant` and `<span>` attributes) with `dot` (leading dot in the tone colour) and `pulse` (pulsing dot for live states, implies `dot`; static under `prefers-reduced-motion`). Use it for workflow states such as open / judging / closed; map your states to tones and labels in the app.

```tsx
<StatusPill tone="success" pulse>Open for submissions</StatusPill>
```
