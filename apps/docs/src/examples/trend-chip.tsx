import { TrendChip } from '@avalancheteam1/ui/trend-chip'

export const meta = { group: 'Display', name: 'TrendChip', description: 'Small change indicator with arrow, signed number and tone' }

export function BasicExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <TrendChip value={12.4} format={(n) => `${n}%`} label="vs last month" />
      <TrendChip value={-3} format={(n) => `${n}%`} />
      <TrendChip value={-8} format={(n) => `${n}%`} inverse label="cost, lower is better" />
      <TrendChip value={0} />
    </div>
  )
}
