# Turnstile

`import { Turnstile } from '@avalancheteam1/ui/turnstile'`

Cloudflare Turnstile widget; loads its own script and shows a message if it is blocked.

| Prop | Type | Notes |
| --- | --- | --- |
| `siteKey` | `string` | Your site key |
| `onVerify` | `(token: string) => void` | Send the token to your server to verify |
| `onExpire`, `onError` | `() => void` | |
| `theme` | `'light' \| 'dark' \| 'auto'` | nearest `[data-theme]` ancestor (`light`/`dark`), else `dark`. `auto` follows the OS |
| `size` | `'normal' \| 'compact' \| 'flexible'` | |
| `resetKey` | `string \| number` | Change it to render a fresh widget; tokens are single-use, so bump it after each submit |
| `nonce` | `string` | CSP nonce for Cloudflare's script tag |
| `loadErrorMessage` | `string` | Deprecated: use `labels.loadError`. |
| `labels` | `LabelsOf<'turnstile'>` | Per-instance strings (keys `loadError`). |

```tsx
<Turnstile siteKey={siteKey} onVerify={setToken} theme="dark" />
```

`labels` overrides the strings of this component per instance (keys `loadError`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `loadErrorMessage` (use `labels.loadError`).
