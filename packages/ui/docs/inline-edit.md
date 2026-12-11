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
| `InlineEditInputProps`: `onChange`, `onKeyDown`, `aria-label`, `aria-invalid`, `aria-describedby`, `autoFocus` | | Passed to `renderInput`; spread them on your editor so typing, Enter/Escape, naming, the error link and focus on open keep working |
| `editLabel`, `saveLabel`, `cancelLabel`, `errorText` | `string` | English labels |
| `className` | `string` | none |

```tsx
<InlineEdit label="Project name" value={name} onSave={async (next) => { await rename(next); setName(next) }} />
```
