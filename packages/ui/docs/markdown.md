# Markdown

`import { Markdown } from '@avalancheteam1/ui/markdown'`

GitHub-flavoured Markdown, raw HTML off. Needs `react-markdown` and `remark-gfm`. Off-site links open in a new tab with `rel="noopener noreferrer nofollow"`; relative, anchor and same-origin links stay in the tab. `content` (`string | null | undefined`), `className`, `components` (override element renderers, e.g. router links), `allowImagesFrom` (`'all' | string[]`). Remote images are blocked by default (no tracking pixels, no IP leak); only relative URLs and `data:image/` load, blocked images render as a link. Allow your own hosts with `allowImagesFrom={['https://cdn.example']}`; use `'all'` only for trusted content.

```tsx
<Markdown content={post.body} />
```
