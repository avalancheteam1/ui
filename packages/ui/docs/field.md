# Field

`import { Field, FieldLabel, FieldError, controlClasses, useFieldControlProps, useFieldGroupProps, useNameCheck, useInField, FieldReset, FieldErrorsContext } from '@avalancheteam1/ui/field'`

Wires label, description and error to the one control inside it (`id`, `aria-describedby`, `aria-invalid`, `required`, `disabled`).

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `ReactNode` | Required |
| `description` | `ReactNode` | Help text |
| `hint` | `ReactNode` | Longer explanation behind an info button next to the label (`aria-expanded`) |
| `hintLabel` | `string` | Accessible name of the info button, default `More information` Deprecated: use `labels.hint`. |
| `error` | `ReactNode` | Error message; marks the control invalid |
| `hideLabel` | `boolean` | Label stays for assistive tech, visually hidden |
| `optional` | `boolean` | Muted "optional" marker after the label (text from `useLabels('field')`) |
| `orientation` | `'vertical' \| 'horizontal'` | Horizontal puts the label left from the `sm` breakpoint. Default vertical |
| `name` | `string` | Passed to the control as `name`; also looks up `FieldErrorsContext` |
| `required`, `disabled` | `boolean` | |
| `children` | `ReactNode` | One Input, Textarea or Select |
| `labels` | `LabelsOf<'field'>` | Per-instance strings (keys `optional`). |

`labelExtra` puts a small control at the end of the label row (a visibility `Select`; give it its own `aria-label`, it is not wired to the Field). `descriptionPlacement="before"` shows the description between the label and the control: use it for `TileGroup`, `CheckboxList` and other groups, where the text belongs under the legend and not after the last option.

`FieldValue` wires a custom control (a rich text editor, a map picker) into a `Form`: render `<FieldValue value={html} />` next to it inside the `<Field name>` and the value is submitted under that name; a change of `value` counts as an edit, so the Form marks itself dirty and clears this field's error. Name the control itself with `useFieldGroupProps` (`id`, `aria-labelledby`, `aria-invalid`); the Field shows the error below it.

```tsx
<Field label="Username" description="Letters and numbers only." error={error}><Input /></Field>
```

Library pickers (Select, Combobox, SearchSelect, CountrySelect, ...) read the Field wiring too. For a custom widget Field cannot wire, use the same pieces on their own: `FieldLabel` (a `<label>`, `required` adds the asterisk) and `FieldError` (`role="alert"`), and connect them with `htmlFor` / `aria-labelledby` / `aria-describedby` yourself.

```tsx
<FieldLabel id="days-label" required>Days</FieldLabel>
<div role="group" aria-labelledby="days-label" aria-describedby="days-error">{/* custom chips */}</div>
{error && <FieldError id="days-error">{error}</FieldError>}
```

## Wiring a control

- `useFieldControlProps(props)`: for a control with a `<label for>` (inputs). Merges `id`, `aria-describedby`, `aria-invalid`, `required`, `disabled` and `name` from the Field; outside a Field returns `props` unchanged.
- `useFieldGroupProps(own?)`: for groups and composite widgets. Returns `[props, inField]`. Inside a Field: `aria-labelledby` points at the Field label (an own `aria-label` is dropped), plus merged `aria-describedby`, `aria-invalid`, `required`, `disabled`, `name` and the Field `id` (put it on the one focusable trigger so clicking the label focuses it). Outside: `own` unchanged.
- `useNameCheck(component, named)`: dev warning when a control renders outside a Field without `aria-label` or `aria-labelledby`.
- `useInField()`: `true` inside a Field. It does not register as a control, so use it (not `useFieldControlProps`) just to detect a Field, e.g. to skip a default `aria-label`.
- `FieldReset`: hides the surrounding Field (the Field context only; Form errors still reach a `<Field name>` inside) from its children. React context crosses portals, so wrap the content of a popover or dialog opened by a Field-wired widget in it; the controls inside then keep their own names and ids (`PopoverContent` and the Combobox popup already do).
- `FieldErrorsContext`: `Record<string, ReactNode> | null`. A Field with a `name` and no own `error` shows `errors[name]`.

Two controls in one Field share one id and log a dev warning.

`labels` overrides the strings of this component per instance (keys `optional`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `hintLabel` (use `labels.hint`).

`FormEditContext` and `useFormEdit(name, callback)` are internal: the library's pickers use them to report a user's change to the surrounding `Form`, with or without a `name`. For your own control use `FieldValue`.
