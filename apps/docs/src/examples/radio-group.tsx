import { Field } from '@avalancheteam1/ui/field'
import { RadioGroup } from '@avalancheteam1/ui/radio-group'

export const meta = { group: 'Forms', name: 'RadioGroup', description: 'Plain radio buttons with descriptions, horizontal layout and disabled options.' }

const options = [
  { value: 'free', label: 'Free', description: 'For personal projects' },
  { value: 'pro', label: 'Pro', description: 'For teams' },
  { value: 'ent', label: 'Enterprise', disabled: true },
]

export function DefaultExample() {
  return (
    <Field label="Plan">
      <RadioGroup options={options} defaultValue="free" />
    </Field>
  )
}

export function HorizontalExample() {
  return (
    <Field label="Plan" error="Choose a plan">
      <RadioGroup options={options.slice(0, 2)} orientation="horizontal" />
    </Field>
  )
}
