import { useState } from 'react'
import { NotificationBell, type NotificationItem } from '@avalancheteam1/ui/notification-bell'

export const meta = { group: 'Overlays', name: 'NotificationBell', description: 'Bell with an unread badge that opens a list of notifications.' }

const seed: NotificationItem[] = [
  { id: '1', title: 'Invoice paid', body: 'Acme Corp paid invoice #1042.', at: new Date(Date.now() - 3600e3), read: false, href: '#invoice' },
  { id: '2', title: 'New comment', body: 'Grace replied to your post.', at: new Date(Date.now() - 86400e3), read: true, href: '#comment' },
]

export function NotificationBellExample() {
  const [items, setItems] = useState(seed)
  return (
    <NotificationBell
      items={items}
      onMarkAllRead={() => setItems((all) => all.map((i) => ({ ...i, read: true })))}
      renderLink={(item) => <a href={item.href} />}
    />
  )
}

export function EmptyExample() {
  return <NotificationBell items={[]} />
}

/** `items` is only the first page of a longer list: `count` carries the real unread total. */
export function CountExample() {
  return <NotificationBell items={seed} count={128} />
}
