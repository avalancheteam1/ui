# Drawer

`import { Drawer } from '@avalancheteam1/ui/drawer'`

Dialog that slides in from an edge. Props of Dialog (including `dirty`, `hideCloseButton`) plus `side`: `'left' | 'right' | 'bottom'` (default `right`) and `size`: `'sm' | 'md' | 'lg'` (width of a left/right drawer: 20rem default, 24rem, 32rem). The bottom drawer pads for the device safe area. Only the body scrolls; title and close stay in view.

```tsx
<Drawer trigger={<Button>Filters</Button>} title="Filters" side="left">...</Drawer>
```
