# CollapsibleCard

`import { CollapsibleCard } from '@avalancheteam1/ui/collapsible-card'`

A Card whose header button opens and closes its content (`aria-expanded`, inside a heading). It takes the props of Card except `render`, `interactive` and `padding`. For a stack of sections in one frame use Accordion.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Content of the header button; a Badge or a count may sit beside the text |
| `headingLevel` | `'h2' \| 'h3' \| 'h4'` | Default `h3` |
| `actions` | `ReactNode` | Buttons beside the header button (reorder, delete), separate controls |
| `open`, `defaultOpen`, `onOpenChange` | `boolean`, `(open) => void` | `defaultOpen` is true |
| `keepMounted` | `boolean` | Keeps closed content mounted, so uncontrolled fields keep their values. Default false |

```tsx
<CollapsibleCard title={<>Week 1 <Badge tone="warning">Draft</Badge></>} actions={<IconButton aria-label="Delete block" size="xs" variant="ghost"><Trash2 /></IconButton>}>
  {fields}
</CollapsibleCard>
```
