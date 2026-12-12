# CountryLabel

`import { CountryLabel } from '@avalancheteam1/ui/country-label'`

Read-only country: its flag and name, from the ISO 3166-1 alpha-2 code that `CountrySelect` stores. The flag is hidden from screen readers; the name is read. Renders nothing for an empty code and the code itself for an unknown one. Usable from a Server Component.

```tsx
<DetailItem label="Country"><CountryLabel code={member.country} /></DetailItem>
```

| Prop | Type | Notes |
| --- | --- | --- |
| `code` | `string \| null \| undefined` | ISO 3166-1 alpha-2 code (any case); nothing renders when empty |
| `locale` | `string` | BCP 47 tag for the localised name via `Intl.DisplayNames`; default English names, same as `CountrySelect` |
| `hideFlag` | `boolean` | Name only |
| `className` | `string` | Merged onto the outer `<span>`; other `<span>` props are spread |
