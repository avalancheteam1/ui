# CodeBlock and InlineCode

`import { CodeBlock, InlineCode } from '@avalancheteam1/ui/code-block'`

`CodeBlock` is a monospace block for a command or snippet: scrolls sideways, never translated, always left-to-right, focusable so a keyboard can scroll it, with a copy button. `InlineCode` is short code in a sentence; with `copyable` a small copy button follows it.

| Prop | Type | Notes |
| --- | --- | --- |
| `code` | `string` | `CodeBlock`: the code, also what is copied |
| `copyable` | `boolean` | `CodeBlock`: copy button (default true). `InlineCode`: adds one (default false) |
| `label` | `string` | `CodeBlock`: names the region and the copy button ("Install command") |
| `children` | `string` | `InlineCode`: the text, also what is copied |
| `labels` | `{ copy }` | `codeBlock` namespace. Default "Copy code" |
| `className` | `string` | Merged |

```tsx
<CodeBlock code="pnpm add @avalancheteam1/ui" label="Install command" />
<InlineCode copyable>0x1234</InlineCode>
```
