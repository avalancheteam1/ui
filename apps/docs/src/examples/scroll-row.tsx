import { Badge } from '@avalancheteam1/ui/badge'
import { ScrollRow } from '@avalancheteam1/ui/scroll-row'

export const meta = {
  group: 'Display',
  name: 'ScrollRow',
  description: 'Horizontal card row that scrolls and snaps, scrollbar hidden. Focusable, so arrow keys scroll it.',
}

const items = ['Vienna', 'Lagos', 'Bangalore', 'Istanbul', 'Seoul', 'Berlin', 'São Paulo', 'Nairobi', 'Tokyo', 'Lisbon', 'Mumbai']

export function DefaultExample() {
  return (
    <ScrollRow aria-label="Upcoming sessions" className="w-full">
      {items.map((city, i) => (
        <article key={city} className="flex w-[78%] flex-col gap-3 sm:w-64">
          <div className="flex aspect-square items-end rounded-card border border-border bg-surface-subtle p-4">
            <Badge tone="neutral">Session {i + 1}</Badge>
          </div>
          <p className="text-xs font-medium tracking-[0.14em] text-fg-muted uppercase">{city}</p>
          <h3 className="text-lg font-medium text-fg-strong">Builders night {city}</h3>
        </article>
      ))}
    </ScrollRow>
  )
}
