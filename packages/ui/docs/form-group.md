# FormGroup

`import { FormGroup } from '@avalancheteam1/ui/form-group'`

Bordered `<fieldset>` with the `<legend>` on the border, for sections of a longer form. Props: `legend` (`ReactNode`, required), `required` (visual asterisk only; mark the controls `required`), plus all `<fieldset>` attributes (`disabled` disables every control inside).

```tsx
<FormGroup legend="Contact" required>
  <Field label="Email" required><Input type="email" /></Field>
</FormGroup>
```
