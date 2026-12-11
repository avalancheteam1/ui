# RemovableChip

`import { RemovableChip } from '@avalancheteam1/ui/removable-chip'`

`children` (required), `onRemove`, `removeLabel` (default `Remove <children>`, also shown as a Tooltip on hover and keyboard focus; the hit area is extended beyond the 24px button), `disabled`. The remove click does not propagate, so the chip is safe inside clickable rows and triggers.

```tsx
<RemovableChip onRemove={() => remove('defi')}>Defi</RemovableChip>
```
