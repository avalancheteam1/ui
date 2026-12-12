# Menu

`import { Menu, MenuTrigger, MenuContent, MenuItem, MenuLinkItem, MenuCheckboxItem, MenuRadioGroup, MenuRadioItem, MenuSubmenu, MenuSubmenuTrigger, MenuSeparator, MenuGroup, MenuLabel } from '@avalancheteam1/ui/menu'`

Dropdown menu on Base UI Menu: arrows move, Enter selects, Escape closes. The content scrolls when taller than the space available.

| Part | Notes |
| --- | --- |
| `Menu` | Root: `open`, `onOpenChange`, `modal`, ... of Base UI `Menu.Root` |
| `MenuTrigger` | Use `render={<Button />}` to style it |
| `MenuContent` | `side` (`top`, `bottom`, `left`, `right`, or the logical `inline-start`, `inline-end`), `align`, `sideOffset`, `after` (rendered under the popup, outside `role="menu"`, e.g. an error alert) |
| `MenuItem` | `tone`: `'default' \| 'danger'`; `onClick` |
| `MenuLinkItem` | `href` or `render` for a router link |
| `MenuCheckboxItem` | `checked`, `onCheckedChange` |
| `MenuRadioGroup`, `MenuRadioItem` | Single choice: `value`, `defaultValue`, `onValueChange` on the group, `value` on each item |
| `MenuSubmenu`, `MenuSubmenuTrigger` | Nested menu: the trigger item plus a `MenuContent side="inline-end"` inside `MenuSubmenu` |
| `MenuGroup`, `MenuLabel`, `MenuSeparator` | Grouping |

```tsx
<Menu>
  <MenuTrigger render={<Button variant="secondary" />}>Actions</MenuTrigger>
  <MenuContent><MenuItem>Edit</MenuItem><MenuSeparator /><MenuItem tone="danger">Delete</MenuItem></MenuContent>
</Menu>
```
