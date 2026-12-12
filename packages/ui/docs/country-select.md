# CountrySelect

`import { CountrySelect } from '@avalancheteam1/ui/country-select'`

Combobox of countries; values are ISO 3166-1 alpha-2 codes (the search matches names and codes). Props of Combobox (without `options`) plus `codes` (restrict the list) and `locale` (BCP 47, localised names). The selected country's flag shows before its name in the input (single mode) and in each chip (`multiple`). Also exports `COUNTRY_NAMES` and `flagEmoji(code)`.

```tsx
<CountrySelect aria-label="Country" value={country} onValueChange={setCountry} />
```

`labels` overrides the strings of this component per instance (keys `placeholder`, `placeholderMultiple`; plus the keys of the inner Combobox (`clear`, `open`, `remove`, ...); precedence: defaults, `LabelsProvider`, `labels`).
