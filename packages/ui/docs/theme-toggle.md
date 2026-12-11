# ThemeToggle

`import { ThemeToggle, ThemeScript, themeScript, useTheme } from '@avalancheteam1/ui/theme-toggle'`

Light, dark or "System" (follows the OS setting live). The choice is stored in localStorage and applied as `data-theme` on `<html>`; every instance and other tabs stay in sync. Put `ThemeScript` in `<head>` so the right theme paints before React loads (no flash), and add `suppressHydrationWarning` to `<html>`.

| Prop | Type | Notes |
| --- | --- | --- |
| `variant` | `'menu' \| 'segmented'` | `menu` (default): icon button opening Light / Dark / System. `segmented`: three icon buttons side by side |
| `storageKey` | `string` | localStorage key, default `t1-theme`; use the same key for `ThemeScript` and `useTheme` |
| `labels` | `Partial<{ theme, light, dark, system }>` | |

`useTheme(storageKey?)` returns `{ preference: 'light' \| 'dark' \| 'system', resolved: 'light' \| 'dark', setPreference }` for custom controls. `ThemeScript` takes `storageKey` and a CSP `nonce`; `themeScript(storageKey)` returns the same code as a string.

```tsx
// app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <head><ThemeScript nonce={nonce} /></head>
  <body><header><ThemeToggle /></header>{children}</body>
</html>
```
