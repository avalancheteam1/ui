# ConfirmDialog

`import { ConfirmDialog } from '@avalancheteam1/ui/confirm-dialog'`

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Required question |
| `description` | `ReactNode` | |
| `onConfirm` | `() => void \| Promise<unknown>` | Required; closes once it resolves, stays open if it rejects |
| `onError` | `(error: unknown) => void` | Called when `onConfirm` rejects |
| `error` | `ReactNode` | Error line above the buttons (`role="alert"`), e.g. set from `onError`. Without `onError` a rejected `onConfirm` shows its own message here, or `labels.error` |
| `onCancel` | `() => void` | Cancel, Escape or close |
| `trigger`, `open`, `defaultOpen`, `onOpenChange` | | As Dialog |
| `confirmLabel`, `cancelLabel`, `closeLabel` | `string` | Deprecated: `confirmLabel` (use `labels.confirm`); `cancelLabel` (use `labels.cancel`); `closeLabel` (use `labels.close`). |
| `tone` | `'default' \| 'danger' \| 'success' \| 'warning'` | Confirm button style (`danger` destructive) |
| `loading` | `boolean` | Spinner on confirm; cannot be dismissed |
| `labels` | `LabelsOf<'confirmDialog'>` | Per-instance strings (keys `cancel`). |

`children` is block content between the question and the buttons (a `Banner`, a list of what will be removed); `description` stays one line of text.

```tsx
<ConfirmDialog trigger={<Button variant="danger">Delete</Button>} title="Delete this item?" tone="danger" onConfirm={remove} />
```

`labels` overrides the strings of this component per instance (keys `confirm`, `cancel`, `close`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `confirmLabel` (use `labels.confirm`), `cancelLabel` (use `labels.cancel`), `closeLabel` (use `labels.close`).
