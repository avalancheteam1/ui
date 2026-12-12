# CopyButton

`import { CopyButton } from '@avalancheteam1/ui/copy-button'`

Button that copies text and announces the result (`aria-live`); failures are surfaced. The click does not bubble, so it is safe inside clickable rows and cards.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` | Text to copy |
| `children` | `ReactNode` | Visible text; omit for icon-only |
| `label` | `string` | Accessible name (and tooltip) when icon-only |
| `icon` | `ReactNode` | Idle icon instead of the copy glyph (e.g. a link icon) |
| `copiedLabel`, `failedLabel` | `string` | Deprecated: `copiedLabel` (use `labels.copied`); `failedLabel` (use `labels.failed`). |
| `resetMs` | `number` | How long the state shows |
| `writeText` | `(value: string) => Promise<void>` | Replaces the clipboard API; must reject on failure |
| `onCopy`, `onError` | | |
| `variant`, `size`, `disabled` | | As Button; icon-only also takes `size="xs"` (compact, for table rows) |
| `labels` | `LabelsOf<'copyButton'>` | Per-instance strings (keys `copied`, `failed`). |

```tsx
<CopyButton value={inviteUrl}>Copy link</CopyButton>
```

`labels` overrides the strings of this component per instance (keys `copied`, `failed`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `copiedLabel` (use `labels.copied`), `failedLabel` (use `labels.failed`).
