# ColorDot

`import { ColorDot } from '@avalancheteam1/ui/color-dot'`

Round colour marker for a colour that comes from your data (a contribution level, a chapter colour). Theme tones belong on `Badge`; this is for colours the theme does not know. A dot never carries meaning alone: pair it with text, or give it a `label`.

| Prop | Type | Notes |
| --- | --- | --- |
| `color` | `string` | Any CSS colour; required |
| `size` | `'sm' \| 'md' \| 'lg'` | 8, 10 or 12 px. Default `md` |
| `label` | `string` | Names the dot (`role="img"`); without it the dot is decorative (`aria-hidden`) |
| `className` | `string` | Merged |

```tsx
<ColorDot color="#e5b94e" label="Gold level" />
```
