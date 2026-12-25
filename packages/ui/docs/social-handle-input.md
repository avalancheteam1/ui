# SocialHandleInput

`import { SocialHandleInput } from '@avalancheteam1/ui/social-handle-input'`

Labelled input for one social account. Accepts a handle, `@handle` or any profile URL and, on blur, replaces it with the canonical value from `normalizeSocialValue` (`t.me/foo`, `https://telegram.me/foo`, `@foo` and `foo` all become `foo`). The resolved profile URL is shown under the field as a link to check it. A link to another site (an x.com link in the Telegram field) shows an error.

| Prop | Type | Notes |
| --- | --- | --- |
| `platform` | `SocialPlatform` | Required. Sets icon, placeholder, normalization and the default label |
| `label`, `description` | `ReactNode` | `label` defaults to the platform name |
| `labelExtra` | `ReactNode` | A small control at the end of the label row, as on `Field` (a visibility select) |
| `value`, `defaultValue` | `string` | |
| `onValueChange` | `(value: string) => void` | Always the canonical value: typing `@foo` reports `foo`. The field shows the typed text until blur |
| `error` | `ReactNode` | Overrides built-in validation (e.g. server error) |
| `invalidMessage`, `requiredMessage` | `ReactNode` | Override the `labels` messages |
| `labels` | `LabelsOf<'socialHandleInput'>` | `required`, `wrongPlatform(found, platform)`, `invalid(platform)` |
| `name` | `string` | Submits the canonical value with the form, also on Enter without a blur. Also picks the error from a surrounding `Form` (shown on the field, cleared when it is edited) |
| (other `<input>` attributes) | | |

Normalize on the server too; the client value is only a convenience:

```ts
import { normalizeSocialValue } from '@avalancheteam1/ui/social-icon'
const schema = z.object({ telegram: z.string().max(100).transform((v) => normalizeSocialValue('telegram', v)) })
```

```tsx
<SocialHandleInput platform="telegram" value={telegram} onValueChange={setTelegram} />
```
