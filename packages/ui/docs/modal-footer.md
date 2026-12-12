# ModalFooter

`import { ModalFooter } from '@avalancheteam1/ui/modal-footer'`

Right-aligned action row at the bottom of a Dialog or Drawer. All `<div>` attributes. Pass buttons as children, or let it render the standard Cancel + confirm pair (children then sit left of Cancel).

| Prop | Type | Notes |
| --- | --- | --- |
| `confirmLabel` | `ReactNode` | Renders the confirm button; without `onConfirm` it is `type="submit"` for the surrounding form |
| `onConfirm` | `() => void` | |
| `onCancel`, `cancelLabel` | `() => void`, `ReactNode` | Renders a Cancel button; label default `Cancel`. Inside a `Dialog` or `Drawer` Cancel goes through the dialog's `dirty` guard (discard prompt first), then calls `onCancel` |
| `tone` | `'default' \| 'danger' \| 'success' \| 'warning'` | Confirm button style |
| `loading` | `boolean` | Spinner on confirm, Cancel disabled |
| `confirmDisabled` | `boolean` | |
| `error` | `ReactNode` | Line above the row, `role="alert"` |
| `bordered` | `boolean` | Top border |

`start` puts a secondary action on the inline start side (a Delete button on the left, Cancel and Save on the right); on mobile it stacks last.

```tsx
<ModalFooter><Button variant="ghost">Cancel</Button><Button>Save</Button></ModalFooter>
<ModalFooter onCancel={close} confirmLabel="Remove" tone="danger" onConfirm={remove} loading={removing} error={error} />
```

`labels` overrides the strings of this component per instance (keys `cancel`; precedence: defaults, `LabelsProvider`, `labels`).

`DialogCloseRequest` is the context `Dialog` provides (a function that asks it to close through the `dirty` guard); `ModalFooter` reads it for Cancel. You only need it for a custom Cancel button in dialog content: `const requestClose = use(DialogCloseRequest)`.
