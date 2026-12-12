# Drawer

`import { Drawer } from '@avalancheteam1/ui/drawer'`

Dialog that slides in from an edge. Props of Dialog (including `dirty`, `hideCloseButton`) plus `side`: `'left' | 'right' | 'start' | 'end' | 'bottom'` (default `right`; `start` and `end` follow the reading direction and flip in right-to-left, `left` and `right` are physical) and `size`: `'sm' | 'md' | 'lg'` (width of a side drawer: 20rem default, 24rem, 32rem). The bottom drawer pads for the device safe area. Only the body scrolls; title and close stay in view.

```tsx
<Drawer trigger={<Button>Filters</Button>} title="Filters" side="left">...</Drawer>
```
