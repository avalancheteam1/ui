import { useState } from 'react'
import { RelativeTime } from '@avalancheteam1/ui/relative-time'

export const meta = { group: 'Display', name: 'RelativeTime', description: '"3 hours ago" as a `<time>` with the full date on hover; hydration-safe and kept up to date.' }

export function BasicExample() {
  const [now] = useState(() => Date.now())
  return (
    <ul className="flex flex-col gap-1 text-sm text-fg">
      <li><RelativeTime date={now} /></li>
      <li><RelativeTime date={now - 3 * 3_600_000} /></li>
      <li><RelativeTime date={now + 2 * 86_400_000} /></li>
    </ul>
  )
}

export function MaxDaysExample() {
  const [now] = useState(() => Date.now())
  return <RelativeTime date={now - 40 * 86_400_000} maxDays={7} className="text-sm text-fg" />
}
