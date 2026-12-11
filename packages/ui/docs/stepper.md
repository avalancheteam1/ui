# Stepper

`import { Stepper } from '@avalancheteam1/ui/stepper'`

Read-only progress through a flow. `steps` is `{ label, description? }[]`, `current` the 0-based active step, `orientation` `horizontal` (default) or `vertical`. Completed steps show a check, others their number; the current step has `aria-current="step"` and every step carries a hidden Completed / Current / Upcoming word (`labels` prop or the `stepper` namespace).

```tsx
<Stepper current={1} steps={[{ label: 'Account' }, { label: 'Profile' }, { label: 'Done' }]} />
```
