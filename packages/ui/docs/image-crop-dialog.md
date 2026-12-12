# ImageCropDialog

`import { ImageCropDialog } from '@avalancheteam1/ui/image-crop-dialog'`

Crop, downscale and re-encode a picked image. Needs `react-easy-crop`.

| Prop | Type | Notes |
| --- | --- | --- |
| `file` | `File \| null` | The picked file |
| `open`, `onClose` | `boolean`, `() => void` | `open` defaults to `file !== null` |
| `onCropped` | `(file: File) => void \| boolean \| Promise<void \| boolean>` | Receives the result (its `type` is what the browser encoded: PNG where WebP is unsupported); a rejection or `false` keeps the dialog open |
| `aspect`, `cropShape` (`'round' \| 'rect'`) | | |
| `maxDimension`, `maxBytes`, `outputType`, `outputFileName` | | Output limits |
| `minZoom`, `maxZoom` | `number` | |
| `title`, `hint`, `confirmLabel`, `cancelLabel`, `zoomLabel` | `string` | Deprecated: `confirmLabel` (use `labels.confirm`); `cancelLabel` (use `labels.cancel`); `zoomLabel` (use `labels.zoom`). |
| `labels` | `Partial<{ title, hint, confirm, cancel, zoom, loadError, readError, canvasError, processError, sizeError }>` | texts and error messages; the flat props above override them |
| `onError` | `(message: string) => void` | Load and processing failures |

```tsx
<ImageCropDialog open={!!file} file={file} onClose={() => setFile(null)} onCropped={upload} aspect={1} cropShape="round" />
```

Deprecated flat aliases of `labels`: `confirmLabel` (use `labels.confirm`), `cancelLabel` (use `labels.cancel`), `zoomLabel` (use `labels.zoom`).
