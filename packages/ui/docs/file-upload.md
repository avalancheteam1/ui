# FileUpload

`import { FileUpload } from '@avalancheteam1/ui/file-upload'`

Dropzone on a real `<input type="file">` (focusable, the drop area is its label). Lists chosen files with size and a remove button; rejected files show an inline `role="alert"` message. The native input mirrors the chosen files, so a surrounding `<form>` submits them. Field-aware.

| Prop | Type | Notes |
| --- | --- | --- |
| `accept` | `string` | `.pdf`, `image/*`, `image/png` (comma separated) |
| `multiple`, `maxBytes`, `maxFiles` | | Limits |
| `value` / `defaultValue` | `File[]` | |
| `onValueChange` | `(files: File[]) => void` | Not called when every picked file was rejected |
| `onReject` | `(rejections: FileRejection[]) => void` | `{ file, reason: 'type' \| 'size' \| 'count' }` |
| `variant` | `'dropzone' \| 'button'` | `button` renders one Button that opens the file dialog ("Import CSV"); no drop area |
| `buttonProps` | `{ variant?, size? }` | Look of the button in `button` mode (default `secondary`, `md`) |
| `loading` | `boolean` | `button` mode: spinner on the trigger, `aria-busy`, disabled (e.g. while the picked CSV uploads) |
| `showFiles` | `boolean` | List the chosen files below; default yes for `dropzone`, no for `button` |
| `disabled`, `invalid`, `name` | | |
| `aria-label` | `string` | Names the drop zone, or is the text of the button; optional inside a `<Field>`, which names it |
| `labels` | `{ prompt, hint, remove(name), rejected(file, reason) }` | |

`uploads` lists files that are already uploaded or uploading (`FileUploadItem`: `id`, `name`, `size`, `href` for a link, `progress` 0 to 100 for a progress bar, `error` for a failed one) above the picked files. `onRemoveUpload(item)` adds a remove button to each. `labels.uploading(name)` names the progress bar.

```tsx
<Field label="Attachment"><FileUpload accept="image/*" maxBytes={2_000_000} /></Field>
```
