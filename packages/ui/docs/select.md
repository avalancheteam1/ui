# Select

`import { Select } from '@avalancheteam1/ui/select'`

Native `<select>`. `size` (`sm | md | lg`) plus all `<select>` attributes; children are `<option>`s, or pass `options: { value, label, disabled? }[]` (rendered after any children). `className` styles the wrapper: use it for width and layout (e.g. `sm:w-48`); the select stays full width inside it, so the chevron stays attached. `placeholder` renders a leading disabled, hidden empty option shown muted while no value is chosen. `invalid` is an alias for `aria-invalid`; `onValueChange(value: string)` is called alongside `onChange`.

```tsx
<Field label="Role">
  <Select defaultValue="member"><option value="member">Member</option><option value="host">Host</option></Select>
</Field>
```
