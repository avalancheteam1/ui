# SocialLinksInput

`import { SocialLinksInput, SOCIAL_LINK_PLATFORMS, type SocialLinkValue } from '@avalancheteam1/ui/social-links-input'`

Editable list of social accounts (`SocialLinkValue`: `{ platform, value }`). Each row is one control: an icon-only platform picker (a menu with icon + name), the handle or link, an open-link button and a remove button. A dashed empty row at the end takes the next entry, so there is no Add button:

- Paste or type a link: the platform is picked from the host (x.com selects X, t.me selects Telegram).
- Paste several links at once (one per line, or separated by spaces or commas): one row each, duplicates skipped.
- For a bare handle, pick the platform in the empty row first, then type it.
- On blur the value becomes canonical via `normalizeSocialValue` (`t.me/foo` becomes `foo`). A link to an unknown site on a handle platform moves to Website. A row that is cleared is removed.

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` | Required group label (legend) |
| `value`, `onValueChange` | `SocialLinkValue[]` | Controlled |
| `platforms` | `readonly SocialPlatform[]` | Choices, default `SOCIAL_LINK_PLATFORMS` |
| `max` | `number` | Default 10; the empty row disappears at the limit |
| `error` | `string` | Shown under the rows |
| `addPlaceholder` | `string` | Placeholder of the empty row |
| `labels` | `{ platform, newRow, open, remove, choose }` | Accessible names for localisation |
| `className` | `string` | |

Render the saved list with `<SocialLink platform={l.platform} value={l.value} />`.

```tsx
<SocialLinksInput label="Socials" value={links} onValueChange={setLinks} />
```
