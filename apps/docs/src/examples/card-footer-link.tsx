import { Card, CardHeader } from '@avalancheteam1/ui/card'
import { CardFooterLink } from '@avalancheteam1/ui/card-footer-link'

export const meta = {
  group: 'Display',
  name: 'CardFooterLink',
  description: 'Full-width "See all" row at the bottom of a card, with a trailing arrow.',
}

export function CardFooterLinkExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader title="Recent invoices" />
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        <li>INV-1042, Northwind Traders</li>
        <li>INV-1041, Contoso Ltd</li>
      </ul>
      <CardFooterLink href="#invoices">See all invoices</CardFooterLink>
    </Card>
  )
}
