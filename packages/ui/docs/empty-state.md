# EmptyState

`import { EmptyState } from '@avalancheteam1/ui/empty-state'`

`title` (required), `description`, `icon` (decorative), `action` (usually a Button), `titleAs` (`'p' | 'h2' | 'h3' | 'h4'`, default `p`; use a heading when the block stands in for a section), `dashed` (dashed panel frame); all `<div>` attributes.

```tsx
<EmptyState title="No members yet" description="Invite the first one." action={<Button>Invite</Button>} />
```
