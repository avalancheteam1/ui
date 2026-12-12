# ClampText

`import { ClampText } from '@avalancheteam1/ui/clamp-text'`

Long text cut to a few lines. The "Read more" button shows only when the text really overflows, and it controls the text (`aria-expanded`, `aria-controls`). Once expanded it stays as "Show less".

| Prop | Type | Notes |
| --- | --- | --- |
| `lines` | `number` | 1 to 6. Default 3 |
| `defaultExpanded` | `boolean` | Start open |
| `labels` | `{ more, less }` | Button texts (`clampText` namespace) |
| `className` | `string` | On the wrapper |

Other props go to the text element.

```tsx
<ClampText lines={4}>{bio}</ClampText>
```
