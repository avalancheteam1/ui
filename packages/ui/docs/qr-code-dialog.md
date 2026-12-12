# QrCodeDialog

`import { QrCodeDialog, QrCodePanel } from '@avalancheteam1/ui/qr-code-dialog'`

Dialog showing a QR code with light and dark modes, an optional transparent background, PNG/SVG download and copy as PNG (an [ImageExportButtons](image-export-buttons.md) row). Needs `qrcode`. `QrCodePanel` is the body on its own (props `value`, `filename`, `defaultMode`, `size`, `logoSrc`, `logoColor`, `labels`) for a page or another dialog; mount it only while visible.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` | Required, non-empty |
| `filename` | `string` | Download base name |
| `title` | `string` | |
| `trigger`, `open`, `defaultOpen`, `onOpenChange` | | As Dialog |
| `defaultMode` | `'light' \| 'dark'` | Independent of the site theme |
| `size` | `number` | Raster size in px |
| `logoSrc` | `string` | Centre logo: data URI or same-origin URL. It is embedded as a `data:image/` URI; anything that does not resolve to an image falls back to the Team1 symbol |
| `logoColor` | `string` | Top colour of the built-in symbol |
| `labels` | `Partial<{ light, dark, transparent, loading, tooLong, alt, downloadError }>` | `downloadError` defaults to `imageExportButtons.pngFailed`; the button strings come from the `imageExportButtons` namespace |
| `children` | `ReactNode` | Extra content below the downloads, e.g. a link to a QR generator |

`mode` / `onModeChange` control the Light/Dark tab (`defaultMode` still sets the start). `logoSrc` can be one source or `{ light, dark }` (a missing one falls back to the symbol). `logo={false}` draws no logo. `logoStyle="plain"` puts a custom logo on a plate in the background colour (for a logo with its own shape) instead of filling a badge in the code colour. All of it also works on `QrCodePanel`.

```tsx
<QrCodeDialog trigger={<Button>QR code</Button>} value={url} filename="invite" />
<QrCodePanel value={url} filename="invite" />
```
