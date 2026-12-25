# Dialog

`import { Dialog, DialogPanel, DialogClose } from '@avalancheteam1/ui/dialog'`

Modal on Base UI Dialog: focus trap, Escape closes, focus returns to the trigger. `DialogPanel` is the panel without trigger or state, for composing other dialogs. `DialogClose` closes the dialog it sits in (through the `dirty` guard); style it with `render={<Button />}`.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Names the dialog. Omit only for headless content and pass `aria-label` instead |
| `aria-label` | `string` | Accessible name when there is no `title` |
| `side` | `'center' \| 'left' \| 'right' \| 'start' \| 'end' \| 'bottom'` | Where the panel sits (`DialogPanel`). Dialog uses `center`, Drawer the others. `start` and `end` follow the reading direction, `left` and `right` are physical |
| `description` | `ReactNode` | |
| `trigger` | `ReactElement` | Opens it. Omit it when you control `open` (a controlled Dialog or Drawer with a `trigger` fights over the open state) |
| `open`, `defaultOpen`, `onOpenChange` | | Controlled or uncontrolled |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | Max width (28, 32, 42, 48, 64rem); default `md` |
| `dirty` | `boolean` | Unsaved changes: Escape, backdrop, close button and `DialogClose` ask "Discard changes?" first |
| `onDiscard` | `() => void` | Runs when the user confirms discarding, before the dialog closes: reset a draft that lives outside the dialog |
| `busy` | `boolean` | A save is running: Escape, backdrop, close button, `DialogClose` and a footer Cancel do nothing |
| `discardLabels` | `Partial<{ title, description, confirm, cancel }>` | Text of that prompt |
| `closeLabel` | `string` | Name of the close button. Deprecated: use `labels.close`. |
| `hideCloseButton` | `boolean` | Drop the top-right close button (Escape still closes); put a `DialogClose` in the content |
| `children` | `ReactNode` | Body |
| `labels` | `LabelsOf<'dialog'>` | Per-instance strings (keys `close`, `discardTitle`, `discardDescription`, `discardConfirm`, `discardCancel`). |

`size="fullscreen"` fills the screen: no radius, width cap or padding, so the content brings its own top bar. Give it an `aria-label` instead of a `title`. The close button moves clear of the iOS status bar.

```tsx
<Dialog trigger={<Button>Edit</Button>} title="Edit profile" size="lg" dirty={form.isDirty}>
  <Field label="Name"><Input /></Field>
  <ModalFooter><DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose><Button>Save</Button></ModalFooter>
</Dialog>
```

**Portal migration (`Modal beforeClose`)**: every portal use of `beforeClose` is the `useDiscardGuard` "discard changes?" pattern, so `beforeClose={guard.beforeClose}` becomes `dirty={dirty}` and the guard's `title`/`message` become `discardLabels={{ title, description }}`. No generic `beforeClose` veto exists; add one only for a case `dirty` cannot express.

`labels` overrides the strings of this component per instance (keys `close`, `discardTitle`, `discardDescription`, `discardConfirm`, `discardCancel`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `closeLabel` (use `labels.close`).
