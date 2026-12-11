# NotificationBell

`import { NotificationBell, type NotificationItem } from '@avalancheteam1/ui/notification-bell'`

Bell icon button with an unread count badge (99+) that opens a Popover listing notifications, with a mark-all-as-read action, an empty state and a footer slot. Polling and data stay in the app.

| Prop | Type | Notes |
|---|---|---|
| `items` | `NotificationItem[]` | `{ id, title, body?, at, read, href? }` |
| `onOpenChange` | `(open) => void` | E.g. refresh on open |
| `onMarkAllRead` | `() => void` | Shows the action |
| `onSelect` | `(item) => void` | Item activated |
| `renderLink` | `(item) => ReactElement` | Renders items with `href` as links, e.g. `<a href={item.href} />` |
| `footer` | `ReactNode` | Below the list |
| `labels` | `Partial<...>` | `bell`, `title`, `markAllRead`, `empty` |

```tsx
<NotificationBell items={items} onMarkAllRead={markAll} renderLink={(i) => <a href={i.href} />} />
```
