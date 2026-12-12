# SocialLink

`import { SocialLink } from '@avalancheteam1/ui/social-link'`

External link with the platform icon, the handle as text and a copy button. Pass either a `url` (`string | null | undefined`; nothing renders for an empty or non-http(s) URL) or a stored `value` (a handle, path or URL as `normalizeSocialValue` returns it) together with `platform`: the profile URL is built from it, so a stored Telegram handle `foo` links to `https://t.me/foo` and reads `foo` (no `@`). A value without a profile URL (a Discord username, a Builders Hub email) shows as text with a copy button. `platform` (`SocialPlatform | 'custom'`; omit with `url` to detect it from the host, unknown hosts get a globe), `label` (replaces the handle), `copyLabel`.

`showPlatform` shows the platform name before the handle ("GitHub  ada"), kept out of page translation; not for `custom` links.

```tsx
<SocialLink platform="x" url="https://x.com/team1" />
<SocialLink platform="telegram" value={user.telegram} />
```
