# Stepper

`import { Stepper } from '@avalancheteam1/ui/stepper'`

Read-only progress through a flow. `steps` is `{ label, description? }[]`, `current` the 0-based active step, `orientation` `horizontal` (default) or `vertical`. Completed steps show a check, others their number; the current step has `aria-current="step"` and every step carries a hidden Completed / Current / Upcoming word (`labels` prop or the `stepper` namespace).

Each step can carry a `tone` (`accent` default, `info`, `success`, `warning`, `danger`) that colours its circle when it is complete or current, e.g. `danger` for a step that needs attention. The state stays in the text and the check mark, not in the colour alone.

`onStepClick(index)` makes completed steps buttons (a wizard that lets you go back); the current and later steps stay text. With `clickable="all"` every step but the current one is a button, for a stage picker that moves forward or back (a CRM deal stage); give the current step a `tone` for its outcome (`success` for won, `danger` for lost).

```tsx
<Stepper current={1} steps={[{ label: 'Account' }, { label: 'Profile' }, { label: 'Done' }]} />
```
