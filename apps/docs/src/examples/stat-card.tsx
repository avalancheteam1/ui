import { CalendarDays, Users } from 'lucide-react'
import { StatCard } from '@avalancheteam1/ui/stat-card'

export const meta = { group: 'Display', name: 'StatCard', description: 'Dashboard metric on a Card: value, icon, trend and sparkline.' }

export function BasicExample() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <StatCard label="Members" value={1284} icon={<Users />} trend={12} sparklineData={[3, 5, 4, 8, 6, 9, 12]} />
      <StatCard
        label="Events"
        value={7}
        valueSuffix="/ 10"
        icon={<CalendarDays />}
        tone="warning"
        trend={-4}
        sparklineData={[9, 8, 8, 6, 7, 5]}
        labels={{ period: 'vs. last week' }}
      />
    </div>
  )
}

// render makes the whole card a link; pass your router's link instead of <a>.
export function LinkAndLoadingExample() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <StatCard label="Grants paid" value="$5K" helperText="Across 3 rounds" tone="success" render={<a href="#grants" />} />
      <StatCard label="Applications" value={null} loading />
    </div>
  )
}

export function ValueToneExample() {
  return <StatCard label="Net change" value={-12} valueTone="danger" tone="cat-3" icon={<Users />} helperText="vs last month" />
}
