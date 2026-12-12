import { useState } from 'react'
import { MonthPicker } from '@avalancheteam1/ui/month-picker'

export const meta = { group: 'Display', name: 'MonthPicker', description: 'Year and month picker as a single value' }

export function BasicExample() {
  const [month, setMonth] = useState('2026-11')
  return (
    <div className="flex flex-col gap-2">
      <MonthPicker aria-label="Billing month" value={month} onValueChange={setMonth} />
      <p className="text-sm text-fg-muted">{`Value: ${month || 'none'}`}</p>
    </div>
  )
}
