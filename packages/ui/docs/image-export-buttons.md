# ImageExportButtons

`import { ImageExportButtons } from '@avalancheteam1/ui/image-export-buttons'`

Download PNG, download SVG and copy-image actions for a generated SVG (a chart, a badge, a QR code). The PNG is rasterised in the browser at `pngWidth`, keeping the SVG's aspect ratio. Copy writes a PNG with `ClipboardItem`; "copied" is shown and announced, and a blocked or unsupported clipboard shows an announced message (`role="alert"`) instead of failing silently. A PNG that cannot be created shows one too. Embedded images in the SVG must be `data:` URIs, or the canvas is tainted and the PNG fails.

| Prop | Type | Notes |
| --- | --- | --- |
| `svg` | `string` | SVG markup; empty disables the actions |
| `filename` | `string` | Download base name, without extension |
| `pngWidth` | `number` | PNG width in px (download and copy) |
| `disabled` | `boolean` | |
| `labels` | `LabelsOf<'imageExportButtons'>` | Keys `downloadPng`, `downloadSvg`, `copy`, `copied`, `pngFailed`, `copyFailed`, `copyUnsupported` |

Other props go to the wrapping `div`.

`copyMaxWidth` (default 2000) is the widest image the copy action writes: the clipboard refuses very large PNGs, so the copy is scaled down to it, while the PNG download keeps `pngWidth`.

```tsx
<ImageExportButtons svg={chartSvg} filename="members-2026" pngWidth={1600} />
```

`labels` overrides the strings of this component per instance (precedence: defaults, `LabelsProvider`, `labels`).
