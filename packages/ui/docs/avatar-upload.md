# AvatarUpload

`import { AvatarUpload } from '@avalancheteam1/ui/avatar-upload'`

Avatar with a Change button: picks an image, crops it round with `ImageCropDialog` (needs the optional peer `react-easy-crop`), then calls `onUpload` with the result, showing pending and error states. Optional Remove.

| Prop | Type | Notes |
|---|---|---|
| `src`, `name`, `size` | as `Avatar` | Default size xl |
| `onUpload` | `(blob: Blob) => Promise` | Reject to show the error |
| `onRemove` | `() => Promise` | Shows Remove when `src` is set |
| `labels` | `Partial<...>` | `change`, `remove`, `error` |

```tsx
<AvatarUpload name="Ada Lovelace" src={url} onUpload={(blob) => save(blob)} />
```
