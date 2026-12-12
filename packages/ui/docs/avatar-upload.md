# AvatarUpload

`import { AvatarUpload } from '@avalancheteam1/ui/avatar-upload'`

The avatar is the button: hover or focus shows a camera over it (touch screens show a small camera badge). Clicking it picks an image, crops it round with `ImageCropDialog` (needs the optional peer `react-easy-crop`), then calls `onUpload` with the result, showing pending and error states. Optional Remove.

| Prop | Type | Notes |
|---|---|---|
| `src`, `name`, `size` | as `Avatar` | Default size xl |
| `onUpload` | `(blob: Blob) => Promise` | Reject to show the error: the message of the `Error` (or the rejected string) is shown, the generic `error` label only when there is none; the avatar shows a spinner while it runs |
| `onRemove` | `() => Promise` | Shows Remove when `src` is set |
| `accept` | `string` | Image types the picker allows and the pre-crop check enforces; default `image/*` |
| `maxSourceBytes` | `number` | Largest source file, checked before the crop dialog opens ("That image is larger than 5 MB."); default no limit |
| `cropProps` | `{ title, hint, confirmLabel, cancelLabel, zoomLabel, maxDimension, maxBytes, labels }` | Passed to the crop dialog, e.g. `confirmLabel: 'Save photo'`, `hint: 'Square, up to 1000x1000'` |
| `labels` | `Partial<...>` | `change` (the avatar's accessible name, default "Change photo"), `remove`, `error` (generic), `notAnImage`, `tooLarge(maxMb)` |

```tsx
<AvatarUpload name="Ada Lovelace" src={url} onUpload={(blob) => save(blob)} />
```
