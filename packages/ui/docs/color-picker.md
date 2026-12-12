# ColorPicker

`import { ColorPicker, normalizeHex } from '@avalancheteam1/ui/color-picker'`

Swatch grid plus a hex input and the native colour picker. The hex input accepts `#rgb` or `#rrggbb` (the `#` is optional) and only reports valid colours, normalised to lowercase `#rrggbb`; an invalid draft is marked `aria-invalid` and resets on blur. `normalizeHex(text)` returns the normalised colour or `null`.

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `string` (`#rrggbb`) | required |
| `onValueChange` | `(value: string) => void` | required |
| `swatches` | `string[]` | 12 preset colours |
| `allowCustom` | `boolean` (hex input and native picker) | `true` |
| `hexLabel`, `pickLabel`, `swatchesLabel` | `string` | English labels. Deprecated: `hexLabel` (use `labels.hex`); `pickLabel` (use `labels.pick`); `swatchesLabel` (use `labels.swatches`). |
| `className` | `string` | none |
| `labels` | `LabelsOf<'colorPicker'>` | Per-instance strings (keys `pick`, `swatches`). |

```tsx
const [color, setColor] = useState('#3b82f6')
<ColorPicker value={color} onValueChange={setColor} />
```

`labels` overrides the strings of this component per instance (keys `pick`, `swatches`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `hexLabel` (use `labels.hex`), `pickLabel` (use `labels.pick`), `swatchesLabel` (use `labels.swatches`).
