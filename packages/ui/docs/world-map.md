# WorldMap

`import { WorldMap } from '@avalancheteam1/ui/world-map'`

Dotted (or outlined) world map with value colouring, markers for areas (chapters), hover or pinned cards, zoom (buttons, wheel, drag, pinch) and select. Also works as a static region picture.

| Prop | Type | Notes |
| --- | --- | --- |
| `variant` | `'dots' \| 'shapes'` | Default `'dots'`. `'shapes'` draws country outlines (Natural Earth 110m; tiny states such as Singapore or Malta as small circles). The outlines (~72 kB, ~24 kB gzip) load on demand via dynamic `import()`, so apps that only use dots never download them; the map stays empty, at its final size, until they arrive. Everything else works the same in both |
| `values` | `Record<string, number>` | Keyed by ISO 3166-1 alpha-2 code (`'AT'`, same as CountrySelect); higher is redder. Keep it stable (module-level or `useMemo`) |
| `markers` | `{ id, lat?, lng?, label, description?, countries? }[]` | Labels are decluttered. `countries` (ISO codes, e.g. a chapter's area): hovering one highlights the whole area and the label, clicking one selects the marker, and the area stays highlighted while selected. Leave out `lat`/`lng` to place the marker at the centre of its `countries` |
| `selected` | `{ type: 'country' \| 'marker'; id: string } \| null` | |
| `onSelect` | `(selection) => void` | Clicked country, or the marker whose area it is in |
| `onDeselect` | `() => void` | Click on empty map (sea) or Escape: clear your selection |
| `formatValue` | `(value, code) => ReactNode` | Tooltip value line; default is the number in the locale, or `labels.noData` |
| `renderTooltip` | `(code, { pinned }) => ReactNode` | Replaces the tooltip body, e.g. a list of projects |
| `pinOnClick` | `boolean` | A click keeps the tooltip open with a close button (links and buttons inside work); Escape or empty map closes it |
| `fillMarkerAreas` | `boolean` | Tints the `countries` of every marker all the time (default: only on hover and selection); countries with a `values` entry keep their value colour |
| `focus`, `focusOnly` | `string[]`, `boolean` | Fit the view to these countries (reset returns here); `focusOnly` draws only them, e.g. a chapter hero |
| `zoomable` | `boolean` | Default true. `false`: no zoom buttons, wheel, drag or pinch; hover and clicks stay |
| `wheelZoom` | `boolean` | Default true: Ctrl/⌘ + wheel and trackpad pinch zoom. `false` turns that off too |
| `decorative` | `boolean` | Static picture: no interaction, hidden from screen readers |
| `countryNames` | `Record<string, string>` | Name overrides |
| `aria-label`, `zoomInLabel`, `zoomOutLabel`, `resetViewLabel`, `closeLabel`, `wheelHintLabel`, `selectCountryLabel` | `string` | `selectCountryLabel` names the keyboard country picker (shown on focus; needs `values` and `onSelect`, or `pinOnClick`; with `pinOnClick` it lists every country that can be pinned, and the next Tab stop is the pinned card). Deprecated: `wheelHintLabel` (use `labels.wheelHintMac` and `labels.wheelHintOther`); `zoomInLabel` (use `labels.zoomIn`); `zoomOutLabel` (use `labels.zoomOut`); `resetViewLabel` (use `labels.reset`); `closeLabel` (use `labels.close`); `selectCountryLabel` (use `labels.selectCountry`). |
| `labels` | `LabelsOf<'worldMap'>` | Per-instance strings (keys `label`, `zoomIn`, `zoomOut`, `reset`, `close`, `selectCountry`, `noData`, `wheelHintMac`, `wheelHintOther`). |

Scrolling: a plain mouse wheel or trackpad scroll always scrolls the page, also when zoomed in, and briefly shows "Hold Ctrl (⌘) and scroll to zoom". On touch, vertical swipes scroll the page; horizontal drags pan, two fingers pinch and pan. So the map never traps scrolling.

Keyboard: focus the map, `+`/`-` zoom, arrows pan, `0` resets, Escape deselects. The reset button appears once the view differs from the start (or `focus`) view.

`fitView(codes)` and `countriesCentre(codes)` are exported for custom overlays.

`busy` dims the map and shows "Loading map data…" (announced, `aria-busy`); `empty` does the same with "No data to show yet." for a map without values or markers. `busy` wins while both are set. `labels.loadingData` and `labels.emptyData` hold the texts.

```tsx
// Chapter overview: areas, hover groups, click a country to pick its chapter
<WorldMap markers={chapters.map((c) => ({ id: c.slug, label: c.name, description: `${c.members} members`, countries: c.countries }))} selected={sel} onSelect={setSel} onDeselect={() => setSel(null)} />

// Partners per country with a pinned list
<WorldMap values={counts} pinOnClick renderTooltip={(code) => <PartnerList country={code} />} wheelZoom={false} />

// Country outlines instead of dots
<WorldMap variant="shapes" values={members} />

// Chapter page hero
<WorldMap focus={['AT', 'DE', 'CH']} focusOnly decorative />
```

Ceiling: `focus` zooms the precomputed world grid (max 8x), so a region map is coarser than a fresh projection and regions across the date line stay split.

`labels` overrides the strings of this component per instance (keys `label`, `zoomIn`, `zoomOut`, `reset`, `close`, `selectCountry`, `wheelHintMac`, `wheelHintOther`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `wheelHintLabel` (use `labels.wheelHintMac` and `labels.wheelHintOther`), `zoomInLabel` (use `labels.zoomIn`), `zoomOutLabel` (use `labels.zoomOut`), `resetViewLabel` (use `labels.reset`), `closeLabel` (use `labels.close`), `selectCountryLabel` (use `labels.selectCountry`).
