# CommandPalette

`import { CommandPalette, useShortcutLabel } from '@avalancheteam1/ui/command-palette'`

Cmd/Ctrl+K dialog to search and run commands, built on Dialog. Items are filtered by label, group and `keywords`, listed under their `group`; arrow keys move, Enter runs, Escape closes, and the palette closes on select. `useShortcutLabel()` returns `⌘K` on Apple platforms and `Ctrl K` elsewhere (always `Ctrl K` on the server, so hydration matches). `CommandItem` is the item type.

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `CommandItem[]` | `{ id, label, group?, icon?, keywords?, shortcut?, onSelect?, href? }`, at least one of `onSelect` or `href`. Required. With `href` the item is a link: Cmd/Ctrl-click, middle-click and Cmd/Ctrl+Enter open a new tab; plain click/Enter runs `onSelect` (router navigate) or follows the link. |
| `open`, `onOpenChange` | `boolean`, `(open) => void` | Controlled state. Omit `open` to let the shortcut toggle it. |
| `shortcut` | `string \| false` | Key pressed with Cmd/Ctrl. Default `k`; `false` disables the global shortcut. |
| `placeholder` | `string` | Search field placeholder and name. |
| `labels` | `{ title, placeholder, empty }` | English defaults. |

```tsx
const shortcut = useShortcutLabel()
<Button variant="secondary" onClick={() => setOpen(true)}>Search <kbd>{shortcut}</kbd></Button>
<CommandPalette open={open} onOpenChange={setOpen} items={[{ id: 'new', label: 'New project', group: 'Create', onSelect: create }]} />
```
