# FormDialog

`import { FormDialog } from '@avalancheteam1/ui/form-dialog'`

Dialog around exactly one `Form`: Cancel and Save in a `ModalFooter`, closes only when `onSubmit` succeeds. Built from [Dialog](dialog.md), [Form](form.md) and [ModalFooter](modal-footer.md).

- The fields are inert while saving, so nothing can be typed that the save would miss; a failed save gives the focus back. Edits during validation invalidate that submission.
- **Success with no intervening edits**: `onSubmit` returns or its promise resolves, the dialog closes (`onOpenChange(false)`) without a discard prompt.
- **Failure**: `onSubmit` rejects, the dialog stays open, the input is kept and the error shows above the actions (`role="alert"`): the `Error` message, else `labels.error`.
- Cancelling during validation discards its result, including after reopening.
- **Pending save**: Save shows a spinner, a second submit is ignored, Cancel is disabled and Escape, backdrop and close button do nothing until it settles.
- **Unsaved input**: typing marks the form dirty; closing then asks "Discard changes?" (Dialog's `dirty` guard). Input that failed to save still counts as unsaved.
- **Reopening** starts with a fresh form: no old values, errors or failure message.
- Focus moves to the first field on open and back to the trigger on close.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Required, names the dialog |
| `description` | `ReactNode` | |
| `trigger` | `ReactElement` | Opens it; omit when controlling `open` |
| `open`, `defaultOpen`, `onOpenChange` | | Controlled or uncontrolled |
| `schema` | `StandardSchema<T>` | Validation as on `Form`; issues land on `<Field name>` |
| `onSubmit` | `(values: T) => void \| Promise<unknown>` | Required. The fields cannot be edited while it is pending. Closes once it resolves; stays open with the error if it rejects |
| `errors` | `Record<string, ReactNode>` | Server-side errors by field name, as on `Form` |
| `onDiscard` | `() => void` | Runs when the user confirms discarding, as on Dialog: reset a draft that lives outside the form |
| `busy` | `boolean` | Work outside `onSubmit` is running (an upload): locks the dialog as a pending submit does |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | Max width, as on Dialog |
| `className` | `string` | Class of the `<form>` (default `flex flex-col gap-4`) |
| `children` | `ReactNode` | The fields |
| `labels` | `LabelsOf<'formDialog'>` | Per-instance strings (keys `submit`, `cancel`, `error`; `close`, `discardTitle`, `discardDescription`, `discardConfirm`, `discardCancel` go to the Dialog). |

`submitTone` (`'danger'`, `'success'`, `'warning'`) styles the confirm button, e.g. a red Reject or Decline. `submitDisabled` disables it until a required choice is made. `dirty` marks the dialog dirty from outside, for your own controls that fire no `input` event (the library's pickers report their changes themselves), so closing asks to discard; it only adds to the form's own tracking.

```tsx
<FormDialog
  trigger={<Button>New project</Button>}
  title="New project"
  schema={projectSchema}
  labels={{ submit: 'Create' }}
  onSubmit={(values) => api.createProject(values)}
>
  <Field label="Name" name="name" required><Input /></Field>
</FormDialog>
```

`labels` overrides the strings of this component per instance (precedence: defaults, `LabelsProvider`, `labels`). The `close` and `discard*` keys have no default of their own, so a provider's `dialog` strings apply unless you set them here.
