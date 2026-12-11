# ToggleChipGroup

`import { ToggleChipGroup } from '@avalancheteam1/ui/toggle-chip-group'`

Multi-select over a string array as wrapping ToggleChips (Base UI ToggleGroup; arrow keys move between chips). `options` (`string` or `{ value, label: ReactNode, disabled? }`), `value`, `defaultValue`, `onValueChange(value: string[])`, `aria-label` (optional inside a `<Field>`, which names the group), `disabled`, `name` (form field name, or from the surrounding `<Field name>`; one entry per selected value is submitted), `showUnlisted` (also show selected values missing from `options`, e.g. legacy free text, as pressed chips that toggle off).

```tsx
<ToggleChipGroup aria-label="Interests" options={['DeFi', 'Gaming', 'NFTs']} value={interests} onValueChange={setInterests} />
```
