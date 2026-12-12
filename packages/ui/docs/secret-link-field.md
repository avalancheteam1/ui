# SecretLinkField

`import { SecretLinkField, type SecretLinkFieldLabels } from '@avalancheteam1/ui/secret-link-field'`

Shows a shareable secret URL (read-only with a copy button) with Regenerate and Disable actions, each behind a `ConfirmDialog` (Disable is danger). When `url` is `null` it shows a Create link button instead. All actions are async and show a pending state; a failure shows an alert line.

| Prop | Type | Default |
| --- | --- | --- |
| `url` | `string \| null` | required |
| `onCreate`, `onRegenerate`, `onDisable` | `() => Promise<unknown>` | required |
| `labels` | `Partial<SecretLinkFieldLabels>` (all visible and accessible texts) | English labels |
| `className` | `string` | none |

`emptyDescription` is text above the create button while no link exists (what the link is for, who can open it).

```tsx
<SecretLinkField url={url} onCreate={create} onRegenerate={regenerate} onDisable={disable} />
```
