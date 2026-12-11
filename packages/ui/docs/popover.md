# Popover

`import { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription, PopoverClose } from '@avalancheteam1/ui/popover'`

Floating panel anchored to a trigger. `PopoverContent` takes `side`, `align`, `sideOffset` and `anchor` (an element, ref or virtual element to position against instead of the trigger). `PopoverTrigger` and `PopoverClose` take `render`.

```tsx
<Popover>
  <PopoverTrigger render={<Button variant="secondary" />}>Details</PopoverTrigger>
  <PopoverContent><PopoverTitle>Hosts</PopoverTitle><PopoverDescription>Hosts run events.</PopoverDescription></PopoverContent>
</Popover>
```
