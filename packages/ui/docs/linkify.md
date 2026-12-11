# Linkify

`import { Linkify, linkifyParts } from '@avalancheteam1/ui/linkify'`

Plain text with http(s) URLs and email addresses as links; nothing else is linked, so every href is `http(s):` or `mailto:`. URLs open in a new tab with `rel="noopener noreferrer nofollow"`; trailing sentence punctuation and unbalanced `)` stay outside the link. Link clicks don't bubble, so it is safe inside clickable rows. `text` (required), `linkClassName`. For formatted text use Markdown; `linkifyParts(text)` returns the parsed parts.

```tsx
<p><Linkify text={member.bio} /></p>
```
