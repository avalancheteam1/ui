# Avatar

`import { Avatar } from '@avalancheteam1/ui/avatar'`

| Prop | Type | Notes |
| --- | --- | --- |
| `name` | `string` | Required; initials fallback and accessible name |
| `src` | `string \| null` | Image URL; initials show when missing or broken |
| `alt` | `string` | Defaults to `name` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | 20, 32, 40, 56, 80 px. Default `md` |
| `render` | `ReactElement` | Custom `<img>` (framework image component) |
| `imageProps` | `ComponentProps<'img'>` | Extra `<img>` attributes |

```tsx
<Avatar name="Ada Lovelace" src={user.image} />
```
