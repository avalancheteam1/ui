# Heading

`import { Heading } from '@avalancheteam1/ui/heading'`

| Prop | Type | Notes |
| --- | --- | --- |
| `as` | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'p'` | Default `h2`; sets the element and, unless `size` is set, the size |
| `size` | `'sm' \| 'base' \| 'lg' \| 'xl' \| '2xl' \| '3xl' \| '4xl'` | Visual size, independent of `as` |
| `muted` | `ReactNode` | Second, quieter part of a two-tone heading (Kanit Light, muted colour); the red stop goes after it |
| `display` | `boolean` | Fluid hero size (36px to 60px) instead of the size of `as` |
| `stop` | `boolean` | Trailing red full stop, default true; skipped when the text already ends in `.` `?` `!` or `:` |

```tsx
<Heading as="h1">Members</Heading>
<Heading display muted="one global network">Local chapters,</Heading>
```
