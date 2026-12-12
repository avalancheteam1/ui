# ScrollRow

`import { ScrollRow } from '@avalancheteam1/ui/scroll-row'`

Horizontal row that scrolls and snaps, scrollbar hidden; previous/next buttons appear while the row overflows (hidden on touch screens; labels in the `scrollRow` namespace), children never shrink and snap to the start, so give them a width. `aria-label` is required (the row is a focusable region, arrow keys scroll it).

```tsx
<ScrollRow aria-label="Upcoming events">
  {events.map((e) => <EventCard key={e.id} event={e} className="w-[78%] sm:w-72" />)}
</ScrollRow>
```

`labels` overrides the strings of this component per instance (keys `next`; precedence: defaults, `LabelsProvider`, `labels`).
