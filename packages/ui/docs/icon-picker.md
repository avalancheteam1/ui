# IconPicker

`import { IconPicker } from '@avalancheteam1/ui/icon-picker'`

Dialog with a searchable lucide icon grid.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `onValueChange` | `string \| null`, `(name: string) => void` | Icon name, e.g. `"Camera"` |
| `icons` | `Record<string, LucideIcon>` | Catalogue, default all lucide icons |
| `options` | `IconPickerOption[]`: `{ value, label, icon: ReactNode, keywords? }` | Custom catalogue (any icon element), replaces `icons`; search matches label, value and keywords |
| `showLabels` | `boolean` | Label under each icon |
| `trigger` | `ReactElement \| null` | Default: a secondary Button; `null`: none (control `open`) |
| `open`, `defaultOpen`, `onOpenChange` | | |
| `title`, `triggerLabel`, `searchLabel`, `searchPlaceholder`, `emptyText`, `moreText` | | Strings |
| `limit` | `number` | Max icons rendered at once |
| `children` | `ReactNode` | Extra actions below the grid |

```tsx
<IconPicker value={icon} onValueChange={setIcon} />
```
