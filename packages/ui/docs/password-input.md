# PasswordInput

`import { PasswordInput } from '@avalancheteam1/ui/password-input'`

`Input` with a show/hide toggle (`aria-pressed`; the button keeps one accessible name, the `show` label, so the state is announced once; the icon swaps). Props of `Input` except `type`, plus `labels` (`show`, `hide`; `hide` is kept for compatibility and no longer names the button). Defaults: `autoComplete="current-password"` (use `new-password` for sign-up), `spellCheck={false}`, `autoCapitalize="none"`. Paste is never blocked. Field-aware like `Input`.

```tsx
<Field label="Password"><PasswordInput autoComplete="new-password" /></Field>
```
