# InlineEdit

`import { InlineEdit, type InlineEditInputProps } from '@avalancheteam1/ui/inline-edit'`

Click-to-edit text: the value (or a placeholder) with a pencil button that shows on hover and focus (always visible on small screens). Edit mode shows an input with Save and Cancel buttons; Enter saves, Escape cancels. While `onSave` is pending the controls are disabled; a rejection keeps edit mode open and shows the error in a `role="alert"` line.

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `string` | required |
| `onSave` | `(value: string) => void \| Promise<unknown>` | required |
| `label` | `string` (names the edit button and input) | required |
| `placeholder` | `string` | `Empty` |
| `renderInput` | `(props: InlineEditInputProps) => ReactNode` (custom editor; spread the props) | `Input` |
| `InlineEditInputProps`: `onValueChange`, `onKeyDown`, `aria-label`, `aria-invalid`, `aria-describedby`, `autoFocus` | | Passed to `renderInput`; spread them on a library control (`Input`, `Textarea`, ...) so typing, Enter/Escape, naming, the error link and focus on open keep working; a native `<textarea>` needs `onChange={(e) => props.onValueChange(e.target.value)}` |
| `editLabel`, `saveLabel`, `cancelLabel`, `errorText` | `string` | English labels. Deprecated: `editLabel` (use `labels.edit`); `saveLabel` (use `labels.save`); `cancelLabel` (use `labels.cancel`); `errorText` (use `labels.error`). |
| `className` | `string` | none |
| `labels` | `LabelsOf<'inlineEdit'>` | Per-instance strings (keys `edit`, `save`, `cancel`, `error`). |

```tsx
<InlineEdit label="Project name" value={name} onSave={async (next) => { await rename(next); setName(next) }} />
```

`labels` overrides the strings of this component per instance (keys `edit`, `save`, `cancel`, `error`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `editLabel` (use `labels.edit`), `saveLabel` (use `labels.save`), `cancelLabel` (use `labels.cancel`), `errorText` (use `labels.error`).
