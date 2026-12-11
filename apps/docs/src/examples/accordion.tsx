import { Accordion, AccordionItem } from '@avalancheteam1/ui/accordion'

export const meta = { group: 'Navigation', name: 'Accordion', description: 'Collapsible sections on Base UI Accordion.' }

export function BasicExample() {
  return (
    <Accordion className="w-full max-w-md">
      <AccordionItem title="What is Team1?">A global community.</AccordionItem>
      <AccordionItem title="How do I join?">Apply on the site.</AccordionItem>
    </Accordion>
  )
}

export function MultipleExample() {
  return (
    <Accordion multiple className="w-full max-w-md">
      <AccordionItem title="First">One.</AccordionItem>
      <AccordionItem title="Second">Two.</AccordionItem>
    </Accordion>
  )
}
