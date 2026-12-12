# BulkActionModal

`import { BulkActionModal } from '@avalancheteam1/ui/bulk-action-modal'`

Small Dialog around a bulk-edit field: "Applies to N selected X", then Cancel and Apply (ModalFooter). Pairs with DataTable's `selectionActions(selected, clear)`.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Required |
| `count` | `number` | Required; number of selected rows |
| `noun` | `string` | Singular row noun (`link` gives "3 selected links"); default `item` |
| `onApply` | `() => void \| Promise<unknown>` | Required; closes once it resolves, stays open and shows `labels.error` if it rejects |
| `onError` | `(error: unknown) => void` | Called when `onApply` rejects |
| `trigger`, `open`, `defaultOpen`, `onOpenChange` | | As Dialog |
| `loading` | `boolean` | Spinner on Apply, cannot be dismissed; also on while an async `onApply` runs |
| `error` | `ReactNode` | Your own error line, replaces the built-in one |
| `applyDisabled` | `boolean` | |
| `tone` | `'default' \| 'danger'` | Apply style |
| `labels` | `Partial<{ summary: (count, noun) => ReactNode, apply, cancel, error, close }>` | `summary` replaces the whole "Applies to ..." line (localise plurals there) |
| `closeLabel` | `string` | Deprecated: use `labels.close` |
| `children` | `ReactNode` | The bulk-edit field(s) |

```tsx
<DataTable
  selectable
  selectionActions={(selected, clear) => (
    <BulkActionModal
      trigger={<Button size="sm">Assign chapter</Button>}
      title="Assign chapter"
      count={selected.length}
      noun="link"
      onApply={async () => { await assignChapter(selected, chapter); clear() }}
    >
      <Field label="Chapter"><Select ... /></Field>
    </BulkActionModal>
  )}
  ...
/>
```
