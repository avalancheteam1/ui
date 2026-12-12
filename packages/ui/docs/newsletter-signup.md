# NewsletterSignup

`import { NewsletterSignup } from '@avalancheteam1/ui/newsletter-signup'`

Email signup built from `Form`, `Field`, `Input type="email"` and `FormSubmit`. Checks the address in the browser first (message next to the field, focus back on the input), then calls `onSubscribe`. While that promise is pending the button shows loading; a rejection shows its `Error` message (or `labels.error`) in an alert and keeps the form. On success the form is replaced by a status message that takes focus. Field and button sit in one row from a 28rem wide container, stacked below that.

| Prop | Type | Notes |
| --- | --- | --- |
| `onSubscribe` | `(email: string) => void \| Promise` | Gets the trimmed address. Throw an `Error` with a user-facing message to show it. |
| `doubleOptIn` | `boolean` | The success text asks to confirm by email (`labels.confirm`). |
| `disabled` | `boolean` | E.g. in an editor preview. |
| `hideLabel` | `boolean` | Hides the field label visually; screen readers still get it. |
| `children` | `ReactNode` | Rendered between field and button, e.g. a [Turnstile](turnstile.md). |
| `labels` | `LabelsOf<'newsletterSignup'>` | `email`, `subscribe`, `invalid`, `error`, `success`, `confirm`. |

```tsx
<NewsletterSignup
  doubleOptIn
  onSubscribe={async (email) => {
    const res = await fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) })
    if (!res.ok) throw new Error((await res.json()).error ?? 'Could not subscribe.')
  }}
/>
```
