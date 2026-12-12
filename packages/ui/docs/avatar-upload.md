# AvatarUpload

`import { AvatarUpload } from '@avalancheteam1/ui/avatar-upload'`

The avatar is the button: hover or focus shows a camera over it (touch screens show a small camera badge). Clicking it picks an image, crops it round with `ImageCropDialog` (needs the optional peer `react-easy-crop`), then calls `onUpload` with the result, showing pending and error states. Optional Remove.

| Prop | Type | Notes |
|---|---|---|
| `src`, `name`, `size` | as `Avatar` | Default size xl |
| `onUpload` | `(blob: Blob) => Promise` | Reject to show the error; the avatar shows a spinner while it runs |
| `onRemove` | `() => Promise` | Shows Remove when `src` is set |
| `labels` | `Partial<...>` | `change` (the avatar's accessible name, default "Change photo"), `remove`, `error` |

```tsx
<AvatarUpload name="Ada Lovelace" src={url} onUpload={(blob) => save(blob)} />
```
