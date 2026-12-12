# CopyField

`import { CopyField } from '@avalancheteam1/ui/copy-field'`

Read-only input with a copy button inside the end of the field. `value`, `label` (accessible name of the input), `copyLabel`, plus `copiedLabel`, `failedLabel`, `writeText`, `onCopy`, `onError` of CopyButton.

```tsx
<CopyField label="Invite link" value={inviteUrl} />
```

`labels` overrides the strings of this component per instance (keys `value`, `copy`, `copied`, `failed`; precedence: defaults, `LabelsProvider`, `labels`). `copied` and `failed` have no default of their own: unset, they come from a provider's `copyButton` strings. Deprecated flat aliases: `copyLabel` (use `labels.copy`), `copiedLabel` (use `labels.copied`), `failedLabel` (use `labels.failed`).
