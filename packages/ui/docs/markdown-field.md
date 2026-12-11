# MarkdownField

`import { MarkdownField } from '@avalancheteam1/ui/markdown-field'`

Textarea with Write / Preview tabs; use it in a Field like a Textarea. Needs `react-markdown` and `remark-gfm`. The textarea stays mounted in Preview, so `name` and `required` work in a form; an invalid submit switches back to Write.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue` | `string` | Controlled or uncontrolled |
| `onValueChange` | `(value: string) => void` | Native `onChange` works too |
| `maxLength` | `number` | `length/max` counter that turns red past the limit; not enforced natively (that cuts off pastes), validate on submit |
| `rows` | `number` | Default 8; minimum height, it grows with the text (`autoResize`, default on); Preview keeps the same height |
| `previewProps` | `Omit<MarkdownProps, 'content'>` | Passed to the preview's Markdown (`allowImagesFrom`, `components`); match how the text is displayed |
| `labels` | `{ tabs, write, preview, empty, help, tooLong }` | English defaults; `help: ''` hides the syntax line |
| (all `<textarea>` attributes) | | |

```tsx
<Field label="About" description="Shown on the project page."><MarkdownField value={about} onValueChange={setAbout} maxLength={5000} /></Field>
```
