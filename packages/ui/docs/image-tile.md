# ImageTile

`import { ImageTile } from '@avalancheteam1/ui/image-tile'`

Square image with an initial-letter fallback when there is no `src` or it fails to load. With `onUpload` an overlay button opens a hidden image file input; on touch screens it shows as a small mark in the corner. Not round: use `Avatar` for people.

| Prop | Type | Notes |
|---|---|---|
| `src` | `string \| null` | Image URL |
| `name` | `string` | Alt text and source of the initial |
| `size` | `sm \| md \| lg \| xl` | Default md |
| `onUpload` | `(file: File) => void` | Shows the upload overlay |
| `uploadLabel` | `string` | Default "Upload image" Deprecated: use `labels.upload`. |
| `labels` | `LabelsOf<'imageTile'>` | Per-instance strings (keys `upload`). |

`busy` dims the tile and shows a spinner (announced as loading, `aria-busy`) while an upload runs; the upload button is disabled meanwhile.

`fit` is `cover` (default, crops to fill) or `contain` (shows all of the image with a little padding, for logos).

```tsx
<ImageTile name="Acme Labs" src={logoUrl} size="lg" onUpload={(file) => upload(file)} />
```

`labels` overrides the strings of this component per instance (keys `upload`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `uploadLabel` (use `labels.upload`).
