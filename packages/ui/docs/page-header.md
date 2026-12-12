# PageHeader

`import { PageHeader } from '@avalancheteam1/ui/page-header'`

`title` (required), `description`, `back` (above the title, e.g. BackLink), `actions` (right-aligned, e.g. Buttons), `icon` (decorative, left of the title), `badge` (a Badge or StatusPill next to the title, e.g. "Draft"; several wrap with a gap), `as` (`'h1' | 'h2'`, default `h1`; `h2` for a sub-page under a layout that has the h1); all `<header>` attributes.

```tsx
<PageHeader title="Members" description="Everyone in your chapter." actions={<Button>Invite</Button>} />
```
