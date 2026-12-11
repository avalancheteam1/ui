# Accordion, AccordionItem

`import { Accordion, AccordionItem } from '@avalancheteam1/ui/accordion'`

Collapsible sections on Base UI Accordion. `Accordion` takes the Base UI root props (`multiple` allows several open items, `defaultValue`, `value`, `onValueChange`). `AccordionItem` takes `title`, an optional `value` and `headingLevel` (`h2`, `h3` default, `h4`); the trigger is a button inside that heading. The chevron and the panel height animate, and both stop under `prefers-reduced-motion`.

```tsx
<Accordion multiple>
  <AccordionItem title="What is Team1?">A global community.</AccordionItem>
  <AccordionItem title="How do I join?">Apply on the site.</AccordionItem>
</Accordion>
```
