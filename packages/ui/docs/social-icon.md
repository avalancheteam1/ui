# SocialIcon

`import { SocialIcon, detectSocialPlatform, normalizeSocialValue, socialUrl, socialDisplay, SOCIAL_PLATFORM_LABELS } from '@avalancheteam1/ui/social-icon'`

Platform icon in `currentColor`. `platform` (`SocialPlatform`: `x`, `discord`, `telegram`, `github`, `linkedin`, `instagram`, `reddit`, `youtube`, `tiktok`, `twitch`, `farcaster`, `linktree`, `medium`, `facebook`, `bluesky`, `google`, `podcast`, `blog`, `website`, `buildersHub`, `arena`; `null` draws a globe), `size` (px), `label` (accessible name; omit next to text).

This entry has no `'use client'`, so its helpers also run on the server (zod transforms, API routes):

- `detectSocialPlatform(url)`: platform of a link from its host (scheme optional, any subdomain), or `null`.
- `normalizeSocialValue(platform, raw)`: the one canonical stored value. Handle platforms (X, Telegram, GitHub, Instagram, TikTok, Twitch, Farcaster, Arena, Facebook, Reddit) store a bare handle: `t.me/foo`, `@foo`, `foo` all become `foo`. LinkedIn stores `name` or `company/acme`, YouTube `@channel` or `channel/…`, Bluesky `name.bsky.social`, Discord a username or an invite URL; website, blog, podcast, Linktree, Medium store https URLs. TikTok share links (`vm.tiktok.com/…`, `vt.tiktok.com/…`) carry a code, not a handle, and stay https URLs. A link to another site becomes an https URL. Idempotent.
- `socialUrl(platform, value)`: the profile URL, or `null` when there is none (Discord username, Builders Hub email).
- `socialDisplay(platform, value)`: short text (`@foo`, `u/foo`, `example.com/page`).
- `SOCIAL_PLATFORM_LABELS`: display names (`X`, `Telegram`, …).

`whatsapp` and `substack` are platforms too. WhatsApp stores the number as digits (`436601234567`, from `+43 660 1234567` or a `wa.me` link) and links to `wa.me/<digits>`; Substack stores the publication name and links to `<name>.substack.com`. WhatsApp uses a generic chat icon, Substack its glyph.

```tsx
<SocialIcon platform={detectSocialPlatform(url)} label="GitHub" />
```
