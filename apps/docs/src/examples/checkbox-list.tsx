import { useState } from 'react'
import { CheckboxList } from '@avalancheteam1/ui/checkbox-list'

export const meta = { group: 'Forms', name: 'CheckboxList', description: 'Controlled group of labelled checkboxes: value is a string array.' }

const options = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'push', label: 'Push notifications' },
]

export function DefaultExample() {
  const [value, setValue] = useState<string[]>(['email'])
  return (
    <div className="flex flex-col gap-2">
      <CheckboxList aria-label="Notifications" options={options} value={value} onValueChange={setValue} />
      <p className="text-sm text-fg-muted">Selected: {value.join(', ') || 'none'}</p>
    </div>
  )
}

export function DisabledOptionExample() {
  const [value, setValue] = useState<string[]>(['email'])
  return (
    <CheckboxList
      aria-label="Notifications (SMS unavailable)"
      options={options.map((option) => ({ ...option, disabled: option.value === 'sms' }))}
      value={value}
      onValueChange={setValue}
    />
  )
}

export function DisabledExample() {
  return <CheckboxList aria-label="Notifications (disabled)" options={options} value={['sms']} onValueChange={() => {}} disabled />
}

export function ErrorExample() {
  const [value, setValue] = useState<string[]>([])
  return <CheckboxList aria-label="Notifications (required)" options={options} value={value} onValueChange={setValue} invalid />
}

const chapters = ['Vienna', 'Berlin', 'Lagos', 'Nairobi', 'Sao Paulo', 'Istanbul', 'Seoul', 'Manila', 'Bogota', 'Toronto'].map((name) => ({
  value: name.toLowerCase(),
  label: name,
}))

export function SearchableExample() {
  const [value, setValue] = useState<string[]>(['vienna'])
  return (
    <div className="w-full max-w-xs">
      <CheckboxList aria-label="Chapters" options={chapters} value={value} onValueChange={setValue} searchable maxHeight={200} />
    </div>
  )
}

export function EmptyListExample() {
  return <CheckboxList aria-label="Chapters" options={[]} emptyText="No chapters yet" />
}
