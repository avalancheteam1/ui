# InlineEdit

`import { InlineEdit, type InlineEditInputProps } from '@avalancheteam1/ui/inline-edit'`

Click-to-edit text: click the value (or the placeholder), or use the pencil button that shows on hover and focus (always visible on small and touch screens). Edit mode shows an input with Save and Cancel buttons; Enter saves, Escape cancels; an unchanged value closes the editor without calling `onSave`. While `onSave` is pending the controls are disabled; a rejection keeps edit mode open and shows the error in a `role="alert"` line (the message of an `Error`, or the rejection itself when it is a plain string). `onSave` may also return (or resolve to) a non-empty string instead of throwing: it is shown the same way, e.g. `(v) => (v.trim() ? save(v) : 'Name is required')`.

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `string` | required |
| `onSave` | `(value: string) => void \| string \| null \| Promise<unknown>` | required; a returned string is an error message |
| `type` | `'text' \| 'number' \| 'date'` | `text`; input type of the default editor, the value stays a string (`YYYY-MM-DD` for a date). Ignored with `multiline` or `renderInput` |
| `label` | `string` (names the edit button and input) | required |
| `placeholder` | `string` | `Empty` |
| `display` | `(value) => ReactNode` | Shown instead of the raw text while not editing (a formatted date, a link); an empty value still shows the placeholder |
| `multiline` | `boolean` | Edits in a `Textarea`: Enter inserts a line break, Cmd/Ctrl+Enter saves (`labels.saveHint` says so below it). Ignored with `renderInput` |
| `saveOnBlur` | `boolean` | Saves when focus leaves the editor (not for Cancel or Escape); an unchanged value just closes it |
| `renderInput` | `(props: InlineEditInputProps) => ReactNode` (custom editor; spread the props) | `Input` |
| `InlineEditInputProps`: `onValueChange`, `onKeyDown`, `aria-label`, `aria-invalid`, `aria-describedby`, `autoFocus` | | Passed to `renderInput`; spread them on a library control (`Input`, `Textarea`, ...) so typing, Enter/Escape, naming, the error link and focus on open keep working; a native `<textarea>` needs `onChange={(e) => props.onValueChange(e.target.value)}` |
| `editLabel`, `saveLabel`, `cancelLabel`, `errorText` | `string` | English labels. Deprecated: `editLabel` (use `labels.edit`); `saveLabel` (use `labels.save`); `cancelLabel` (use `labels.cancel`); `errorText` (use `labels.error`). |
| `className` | `string` | none |
| `labels` | `LabelsOf<'inlineEdit'>` | Per-instance strings (keys `edit`, `save`, `cancel`, `error`). |

```tsx
<InlineEdit label="Project name" value={name} onSave={async (next) => { await rename(next); setName(next) }} />
```

`labels` overrides the strings of this component per instance (keys `edit`, `save`, `cancel`, `error`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `editLabel` (use `labels.edit`), `saveLabel` (use `labels.save`), `cancelLabel` (use `labels.cancel`), `errorText` (use `labels.error`).
