import { Markdown } from '@avalancheteam1/ui/markdown'

export const meta = {
  group: 'Display',
  name: 'Markdown',
  description:
    'Renders untrusted markdown (GitHub flavoured) with theme styling. Raw HTML is never rendered; off-site links open in a new tab, relative ones stay in it. Needs the optional peers react-markdown and remark-gfm.',
}

const source = `## Release notes

Team1 UI ships **one package** with a subpath per component. See the [docs](https://team1.network) or the [Button page](#/button) for more.

- Dark is the default theme
- Light is opt-in via \`data-theme="light"\`

> Quotes are muted and indented.

\`\`\`ts
import { Button } from '@avalancheteam1/ui/button'
\`\`\`
`

const table = `| Component | Peer |
| --- | --- |
| Markdown | react-markdown |
| QrCodeDialog | qrcode |

~~Strikethrough~~ and task lists come from GitHub flavoured markdown:

- [x] Tables
- [ ] Nothing else`

export function BasicExample() {
  return <Markdown content={source} className="max-w-prose" />
}

export function TableExample() {
  return <Markdown content={table} className="max-w-prose" />
}

// Raw HTML is shown as text, never executed.
export function RawHtmlExample() {
  return <Markdown content={'Safe by default: <script>alert(1)</script> stays inert.'} />
}

// Override single renderers, e.g. to use a router link.
export function CustomLinkExample() {
  return (
    <Markdown
      content="Go to [the dashboard](/dashboard)."
      components={{ a: ({ node: _node, ...props }) => <a {...props} className="font-medium text-fg-accent underline" /> }}
    />
  )
}

export function EmptyExample() {
  return (
    <div className="flex items-center gap-2 text-sm text-fg-muted">
      Empty content renders nothing: <Markdown content="  " />
      (nothing here)
    </div>
  )
}
