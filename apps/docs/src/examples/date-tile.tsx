import { DateTile } from '@avalancheteam1/ui/date-tile'

export const meta = {
  group: 'Display',
  name: 'DateTile',
  description: 'Calendar-leaf tile with month abbreviation and day number.',
}

export function SizesExample() {
  return (
    <div className="flex items-center gap-4">
      <DateTile size="sm" date={new Date(2025, 5, 12)} />
      <DateTile date={new Date(2025, 5, 12)} />
      <DateTile date={new Date(2025, 11, 24)} weekday accent />
    </div>
  )
}
