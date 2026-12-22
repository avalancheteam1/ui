# NotificationBell

`import { NotificationBell, type NotificationItem } from '@avalancheteam1/ui/notification-bell'`

Bell icon button with an unread count badge (99+) that opens a Popover listing notifications, with a mark-all-as-read action, an empty state and a footer slot. Polling and data stay in the app.

| Prop | Type | Notes |
|---|---|---|
| `items` | `NotificationItem[]` | `{ id, title, body?, at, read, href? }` |
| `count` | `number` | Unread total for the badge and the button name. Default: the unread items in `items`; set it when `items` is only the first page of a longer list |
| `open`, `onOpenChange` | `boolean`, `(open) => void` | Controlled open state; `onOpenChange` is also the place to refresh on open |
| `onMarkAllRead` | `() => void` | Shows the action |
| `onSelect` | `(item) => void` | Item activated |
| `renderLink` | `(item) => ReactElement` | Renders items with `href` as links, e.g. `<a href={item.href} />` |
| `footer` | `ReactNode` | Below the list |
| `labels` | `Partial<...>` | `bell`, `title`, `markAllRead`, `empty`, `unread` (read before the title of an unread item) |

```tsx
<NotificationBell items={items} onMarkAllRead={markAll} renderLink={(i) => <a href={i.href} />} />
```
