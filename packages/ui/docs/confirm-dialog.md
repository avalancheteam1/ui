# ConfirmDialog

`import { ConfirmDialog } from '@avalancheteam1/ui/confirm-dialog'`

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Required question |
| `description` | `ReactNode` | |
| `onConfirm` | `() => void \| Promise<unknown>` | Required; closes once it resolves, stays open if it rejects |
| `onError` | `(error: unknown) => void` | Called when `onConfirm` rejects |
| `onCancel` | `() => void` | Cancel, Escape or close |
| `trigger`, `open`, `defaultOpen`, `onOpenChange` | | As Dialog |
| `confirmLabel`, `cancelLabel`, `closeLabel` | `string` | |
| `tone` | `'default' \| 'danger' \| 'success' \| 'warning'` | Confirm button style (`danger` destructive) |
| `loading` | `boolean` | Spinner on confirm; cannot be dismissed |

```tsx
<ConfirmDialog trigger={<Button variant="danger">Delete</Button>} title="Delete this item?" tone="danger" onConfirm={remove} />
```
