# Textarea

`import { Textarea } from '@avalancheteam1/ui/textarea'`

All `<textarea>` attributes; `rows` defaults to 4. `autoResize` grows it with its content (CSS `field-sizing: content`, `rows` is the minimum). `invalid` is an alias for `aria-invalid`; `onValueChange(value: string)` is called alongside `onChange`.

`mono` sets a monospace font, for code, JSON or a key.

```tsx
<Field label="Bio"><Textarea rows={5} /></Field>
```
