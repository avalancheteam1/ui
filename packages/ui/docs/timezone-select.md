# TimezoneSelect

`import { TimezoneSelect } from '@avalancheteam1/ui/timezone-select'`

SearchSelect over every IANA timezone (`Intl.supportedValuesOf('timeZone')`), UTC first, then sorted by current UTC offset; rows read `UTC+01:00 Europe/Vienna` and the search matches the offset, the city and the id. Values are IANA ids; legacy aliases (`Asia/Calcutta`) are mapped to their current names. Props of SearchSelect without `options` and `renderOption`. The list is built in the browser only (offsets depend on the clock and ICU data), so the server renders just the value and hydration matches. Also exports `timezoneOptions(at?)`, `utcOffset(tz, at?)` and `canonicalTimeZone(tz)`.

```tsx
<Field label="Timezone"><TimezoneSelect value={tz} onValueChange={(v) => v && setTz(v)} /></Field>
```

`labels` overrides the strings of this component per instance (keys `empty`, `searchPlaceholder`; plus the keys of the inner SearchSelect (`clear`, `search`, ...); precedence: defaults, `LabelsProvider`, `labels`).
