# Button

`import { Button, buttonVariants } from '@avalancheteam1/ui/button'`

| Prop | Type | Notes |
| --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'inverse' \| 'ghost' \| 'danger' \| 'success' \| 'warning' \| 'link' \| 'plain'` | Default `primary`; `inverse` is white on dark (dark on light) for a call to action over imagery; `secondary` is a translucent light button with a hairline border for secondary actions and neutral controls that show a value or steer a view (picker triggers, zoom); `outline` is a transparent button with a red (accent) border and text; `danger` is a filled deep red button for destructive actions (darker than the Ava Red primary); `link` is underlined so it reads as a link in running text; `success` and `warning` are filled tone buttons for approve / flag actions; `plain` has no padding, height, background, border or text styling of its own, for custom-shaped clickable areas (cards, logos, tiles): the shape comes from `className`, `size` has no effect, and it keeps `type="button"`, the pointer cursor, the focus ring, the disabled treatment and `render` |
| `size` | `'sm' \| 'md' \| 'lg'` | Default `md` |
| `loading` | `boolean` | Spinner, `aria-busy`, clicks are ignored. The button is `aria-disabled` instead of `disabled`, so it keeps the focus |
| `href` | `string` | Makes it a link, through the router link of [LinkProvider](link-provider.md) |
| `render` | `ReactElement` | Render another element, e.g. a router link |

`variant="plain"` wraps its content and starts at the inline start (`whitespace-normal text-start justify-start`), so a multi-line card title needs no overrides; add `justify-center` or `whitespace-nowrap` where you want them.

```tsx
<Button variant="secondary" loading={saving} onClick={save}>Save</Button>
<Button href="/members">Members</Button>
```
