# CommandPalette

`import { CommandPalette, CommandPaletteTrigger, useShortcutLabel } from '@avalancheteam1/ui/command-palette'`

Cmd/Ctrl+K dialog to search and run commands, built on Dialog. Items are filtered by label, group and `keywords` (every word of the query must match somewhere, in any order: "add org" finds "Add a new organisation"), listed under their `group`; arrow keys move, Enter runs, Escape closes, and the palette closes on select. `useShortcutLabel()` returns `⌘K` on Apple platforms and `Ctrl K` elsewhere (always `Ctrl K` on the server, so hydration matches). `CommandItem` is the item type.

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `CommandItem[]` | `{ id, label, group?, icon?, keywords?, shortcut?, onSelect?, href? }`, at least one of `onSelect` or `href`. Required. With `href` the item is a link: Cmd/Ctrl-click, middle-click and Cmd/Ctrl+Enter open a new tab; plain click/Enter runs `onSelect` (router navigate) or follows the link. |
| `open`, `onOpenChange` | `boolean`, `(open) => void` | Controlled state. Omit `open` to let the shortcut toggle it. |
| `shortcut` | `string \| false` | Key pressed with Cmd/Ctrl. Default `k`; `false` disables the global shortcut. |
| `placeholder` | `string` | Search field placeholder and name. |
| `labels` | `{ title, placeholder, empty, trigger }` | English defaults. |

`CommandPaletteTrigger` is the search-box button that opens the palette: a `Button` (all its props, `variant` default `secondary`) with a search icon, the `labels.trigger` text and the `⌘K` / `Ctrl K` hint (hidden below `sm`, `aria-keyshortcuts` set). `shortcutKey` (default `K`) must match the palette's `shortcut`.

```tsx
<CommandPaletteTrigger onClick={() => setOpen(true)} />
<CommandPalette open={open} onOpenChange={setOpen} items={[{ id: 'new', label: 'New project', group: 'Create', onSelect: create }]} />
```
