# Card

`import { Card, CardHeader, GlassCard } from '@avalancheteam1/ui/card'`

`Card` is a bordered surface; `variant="hairline"` drops the shadow and uses a barely-there fill, for content on the page canvas. `GlassCard` is a translucent one for use over imagery. Both take all `<div>` attributes, `padding`, `highlighted`, `render` and `interactive` (lift and accent border on hover, for cards that are or wrap a link).

`CardHeader` is the header row inside a card: `title` (required), `description`, `icon` (decorative), `action` (right-aligned), `as` (`'h2' | 'h3' | 'h4'`, default `h2`); children sit right of the title (e.g. a Badge).

`padding` (`'default'` 1.5rem, `'compact'` 1rem, `'none'` for edge-to-edge content such as hairline rows or a sticky save bar), `highlighted` (accent border and ring, for "your item" in a list of cards) and `render` (another element instead of the `div`: `render={<a href="/x" />}`, `<Button variant="plain" />` (not a raw `<button>`: the lint rule `t1/no-raw-button` flags it; the card radius wins over the plain variant), `<section />`; its own props and className are kept). `href` makes the whole card a link through the router link of [LinkProvider](link-provider.md).

```tsx
<Card>
  <CardHeader icon={<Users />} title="Members" action={<Button size="sm">Invite</Button>} />
  {list}
</Card>
```
