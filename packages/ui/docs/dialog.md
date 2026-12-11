# Dialog

`import { Dialog, DialogPanel, DialogClose } from '@avalancheteam1/ui/dialog'`

Modal on Base UI Dialog: focus trap, Escape closes, focus returns to the trigger. `DialogPanel` is the panel without trigger or state, for composing other dialogs. `DialogClose` closes the dialog it sits in (through the `dirty` guard); style it with `render={<Button />}`.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Names the dialog. Omit only for headless content and pass `aria-label` instead |
| `aria-label` | `string` | Accessible name when there is no `title` |
| `side` | `'center' \| 'left' \| 'right' \| 'bottom'` | Where the panel sits (`DialogPanel`). Dialog uses `center`, Drawer the other three |
| `description` | `ReactNode` | |
| `trigger` | `ReactElement` | Opens it; omit when controlling `open` |
| `open`, `defaultOpen`, `onOpenChange` | | Controlled or uncontrolled |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | Max width (28, 32, 42, 48, 64rem); default `md` |
| `dirty` | `boolean` | Unsaved changes: Escape, backdrop, close button and `DialogClose` ask "Discard changes?" first |
| `discardLabels` | `Partial<{ title, description, confirm, cancel }>` | Text of that prompt |
| `closeLabel` | `string` | Name of the close button |
| `hideCloseButton` | `boolean` | Drop the top-right close button (Escape still closes); put a `DialogClose` in the content |
| `children` | `ReactNode` | Body |

```tsx
<Dialog trigger={<Button>Edit</Button>} title="Edit profile" size="lg" dirty={form.isDirty}>
  <Field label="Name"><Input /></Field>
  <ModalFooter><DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose><Button>Save</Button></ModalFooter>
</Dialog>
```

**Portal migration (`Modal beforeClose`)**: every portal use of `beforeClose` is the `useDiscardGuard` "discard changes?" pattern, so `beforeClose={guard.beforeClose}` becomes `dirty={dirty}` and the guard's `title`/`message` become `discardLabels={{ title, description }}`. No generic `beforeClose` veto exists; add one only for a case `dirty` cannot express.
