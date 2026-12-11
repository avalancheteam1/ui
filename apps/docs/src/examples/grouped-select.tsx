import { GroupedSelect, type GroupedSelectOption } from '@avalancheteam1/ui/grouped-select'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'GroupedSelect',
  description: 'Searchable single select with grouped options, descriptions and a clear action.',
}

const options: GroupedSelectOption[] = [
  { value: 'free', label: 'Free', group: 'Personal', description: 'One project, community support' },
  { value: 'pro', label: 'Pro', group: 'Personal', description: 'Unlimited projects', keywords: ['paid'] },
  { value: 'team', label: 'Team', group: 'Business', description: 'Shared workspace and roles' },
  { value: 'enterprise', label: 'Enterprise', group: 'Business', description: 'SSO and audit log' },
]

export function GroupedSelectExample() {
  const [plan, setPlan] = useState<string | null>('pro')
  return (
    <div className="w-full max-w-sm">
      <GroupedSelect aria-label="Plan" placeholder="Choose a plan" options={options} value={plan} onValueChange={setPlan} />
    </div>
  )
}
