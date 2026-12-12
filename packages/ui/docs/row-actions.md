# RowActions

`import { RowActions } from '@avalancheteam1/ui/row-actions'`

Right-aligned Edit and Delete icon buttons for a table row, with optional built-in delete confirmation. Safe inside `DataTable`: clicks on the buttons and in the confirm dialog do not fire `onRowClick` or follow `rowHref`.

| Prop | Type | Notes |
| --- | --- | --- |
| `name` | `string` | Required: the item's name, used in the accessible names ("Edit Ada") and the confirm dialog |
| `onEdit` | `() => void` | Renders the Edit button |
| `onDelete` | `() => void \| Promise<unknown>` | Renders the Delete button. A promise shows a pending state; a rejection shows an announced error (in the dialog with `confirmDelete`) |
| `confirmDelete` | `boolean` | Ask in a ConfirmDialog before calling `onDelete` |
| `children` | `ReactNode` | Extra actions, placed before Edit and Delete (use `IconButton size="xs" variant="ghost"`) |
| `labels` | `LabelsOf<'rowActions'>` | Per-instance strings: `edit(name)`, `delete(name)`, `confirmTitle(name)`, `confirmDescription(name)`, `confirm`, `deleteError(name)` |
| `className` | `string` | Merged onto the wrapper `<div>`; other props are spread onto it |

```tsx
{ key: 'actions', label: 'Actions', render: (m) => <RowActions name={m.name} onEdit={() => edit(m)} onDelete={() => remove(m.id)} confirmDelete /> }
```

The cancel and close strings of the confirm dialog come from the `confirmDialog` namespace.
