import { useState } from 'react'
import { Checkbox } from '@avalancheteam1/ui/checkbox'

export const meta = { group: 'Forms', name: 'Checkbox', description: 'Labelled checkbox with checked, indeterminate, disabled and error states.' }

export function DefaultExample() {
  const [checked, setChecked] = useState(false)
  return <Checkbox label="Accept the terms" checked={checked} onCheckedChange={setChecked} />
}

export function CheckedExample() {
  return <Checkbox label="Subscribed" defaultChecked />
}

export function IndeterminateExample() {
  return <Checkbox label="Some selected" indeterminate />
}

export function DisabledExample() {
  return (
    <>
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled checked" disabled defaultChecked />
    </>
  )
}

export function ErrorExample() {
  return <Checkbox label="Accept the terms" invalid />
}

export function WithoutLabelExample() {
  return <Checkbox aria-label="Select row" />
}
