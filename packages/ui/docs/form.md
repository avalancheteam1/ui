# Form, FormSubmit, useUnsavedChangesWarning

`import { Form, FormSubmit, useUnsavedChangesWarning } from '@avalancheteam1/ui/form'`

`Form` renders `<form noValidate>`, reads values with `FormData` (repeated keys become arrays), validates with an optional Standard Schema (zod, valibot, arktype; none is imported), then calls `onSubmit(values, event, form)`. A submit that bubbles up from a nested `<form>` (a dialog opened from inside this form) is ignored. Issues are mapped by first path segment to `<Field name>` through `FieldErrorsContext`, the first invalid control is focused, and an error clears when that field is edited.

| Prop | Type | Notes |
| --- | --- | --- |
| `schema` | `StandardSchema` | Optional; validated values are passed to `onSubmit`. Typed with readonly issues, so zod, valibot and arktype schemas are assignable without a cast |
| `onSubmit` | `(values, event, form) => void \| Promise` | While the promise is pending the form is submitting. `form` is the `<form>` element: `event.currentTarget` is `null` once the handler has awaited something |
| `labels` | `LabelsOf<'form'>` | Override the fallback `error` message for a failed submission |
| `errors` | `Record<string, ReactNode>` | Server-side errors, merged over validation errors |
| `warnOnUnsavedChanges` | `boolean` | `beforeunload` prompt while dirty (until a successful submit with no intervening edits) |
| `onReset` | `(event) => void` | Reset clears dirty state and validation errors unless `event.preventDefault()` is called; a second submit is ignored while one is pending; an empty list field leaves a disabled input named like the field in `form.elements` |
| `onDirtyChange` | `(dirty: boolean) => void` | E.g. to feed `<Dialog dirty>` |

If the user edits a field during async validation, the form skips that submission and keeps the new values for the next save. Schema issues without a field path appear in a form-level alert. A rejected submit or validation promise shows its error message there, with a translated fallback. Resetting or retrying clears the alert.

`FormSubmit` is a `Button type="submit"` that shows `loading` while submitting. `useUnsavedChangesWarning(dirty)` adds the `beforeunload` guard for pages that track dirtiness themselves.

Issue paths: an issue at `org.name` or `links.0.url` lands on the `<Field name="org.name">` / `name="links.0.url"` with that full dotted name; a Field named by the first segment (`org`, `links`) gets the first message of its group. The library's own controls and pickers count as an edit with or without a `name`. `dirty` marks the form dirty from outside (`warnOnUnsavedChanges`, for your own controls that fire no `input` event); it only adds, never clears.

```tsx
<Form schema={schema} onSubmit={save}>
  <Field label="Email" name="email"><Input name="email" /></Field>
  <FormSubmit>Save</FormSubmit>
</Form>
```

Library controls that are not native inputs (TileGroup, CheckboxList, ToggleChipGroup, SegmentedControl, MultiSelectFilter, comboboxes, Switch, Slider, NumberInput) submit their value under the `name` (own prop or `<Field name>`), so `onSubmit` and the schema see them and their error clears when the user edits them. `Form<T>` is generic: with `schema` the handler's `values` has the schema's output type, otherwise `FormValues`. On a schema issue the first control marked `aria-invalid` is focused (for a group, its first focusable element).
