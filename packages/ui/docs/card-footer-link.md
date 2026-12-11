# CardFooterLink

`import { CardFooterLink } from '@avalancheteam1/ui/card-footer-link'`

The "See all" row at the bottom of a card: a full-width link below a hairline with a trailing arrow. Renders `<a>`; pass `render={<RouterLink to="..." />}` for client-side routing. It bleeds to the edges of a default `Card` (padding 6). Accepts all `<a>` attributes; `children` default to `See all`.

```tsx
<Card>
  <CardHeader title="Recent invoices" />
  ...
  <CardFooterLink href="/invoices" />
</Card>
```
