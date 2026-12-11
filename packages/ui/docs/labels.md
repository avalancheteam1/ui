# Labels

`import { LabelsProvider, useLabels, useLocale, useExplicitLocale, defaultLabels, type Team1Labels, type Team1LabelsOverride } from '@avalancheteam1/ui/labels'`

Every default UI string of the library lives in `defaultLabels`, one camelCase namespace per component (`dialog`, `dataTable`, `pagination`, `field`, ...). Wrap the app in `LabelsProvider` to localise everything once instead of passing label props to each instance.

| Export | Notes |
| --- | --- |
| `defaultLabels` | The English dictionary. Values are strings, or functions where the text needs a count or name |
| `Team1Labels` | `typeof defaultLabels` |
| `Team1LabelsOverride` | Deep-partial `Team1Labels`, the type of the provider's `labels` |
| `LabelsProvider` | Props `labels` (deep-partial override), `locale` (BCP 47 tag), `children`. Nested providers merge over the parent |
| `useLabels(namespace, overrides?)` | Strings of one namespace. Precedence: defaults, then provider, then `overrides` (`undefined` values ignored). Works without a provider |
| `useExplicitLocale()` | The provider's `locale`, `undefined` without a provider (used to tell an explicit locale from the default) |
| `useLocale()` | The provider's `locale`, else the fixed `en-US` (never the runtime locale, so server and client markup agree) |

```tsx
<LabelsProvider locale="de-DE" labels={{ dialog: { close: 'Schließen' }, pagination: { next: 'Weiter' } }}>
  <App />
</LabelsProvider>
```

Inside a component: `const t = useLabels('dialog', { close: closeLabel })` keeps the old flat prop working.
