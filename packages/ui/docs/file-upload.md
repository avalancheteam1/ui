# FileUpload

`import { FileUpload } from '@avalancheteam1/ui/file-upload'`

Dropzone on a real `<input type="file">` (focusable, the drop area is its label). Lists chosen files with size and a remove button; rejected files show an inline `role="alert"` message. The native input mirrors the chosen files, so a surrounding `<form>` submits them. Field-aware.

| Prop | Type | Notes |
| --- | --- | --- |
| `accept` | `string` | `.pdf`, `image/*`, `image/png` (comma separated) |
| `multiple`, `maxBytes`, `maxFiles` | | Limits |
| `value` / `defaultValue` | `File[]` | |
| `onValueChange` | `(files: File[]) => void` | |
| `onReject` | `(rejections: FileRejection[]) => void` | `{ file, reason: 'type' \| 'size' \| 'count' }` |
| `disabled`, `invalid`, `name` | | |
| `aria-label` | `string` | Names the drop zone; optional inside a `<Field>`, which names it |
| `labels` | `{ prompt, hint, remove(name), rejected(file, reason) }` | |

```tsx
<Field label="Attachment"><FileUpload accept="image/*" maxBytes={2_000_000} /></Field>
```
