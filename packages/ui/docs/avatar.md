# Avatar

`import { Avatar } from '@avalancheteam1/ui/avatar'`

| Prop | Type | Notes |
| --- | --- | --- |
| `name` | `string` | Required; initials fallback and accessible name |
| `src` | `string \| null` | Image URL; initials show when missing or broken |
| `alt` | `string` | Defaults to `name` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | 20, 32, 40, 56, 80 px. Default `md` |
| `shape` | `'circle' \| 'square'` | `circle` for people (default), `square` with rounded corners for organisations and other profile images; the radius follows the theme and the size |
| `render` | `ReactElement` | Custom `<img>` (framework image component) |
| `imageProps` | `ComponentProps<'img'>` | Extra `<img>` attributes |

`fallback` (a node, e.g. an emoji or an icon) replaces the initials when there is no image. It is decorative: `name` stays the accessible name.

```tsx
<Avatar name="Ada Lovelace" src={user.image} />
<Avatar name="Lumen Labs" src={org.logo} shape="square" />
```
