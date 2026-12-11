import { useState } from 'react'
import { Switch } from '@avalancheteam1/ui/switch'

export const meta = { group: 'Forms', name: 'Switch', description: 'On/off switch with an optional visible label.' }

export function DefaultExample() {
  const [checked, setChecked] = useState(false)
  return <Switch label={checked ? 'Notifications on' : 'Notifications off'} checked={checked} onCheckedChange={setChecked} />
}

export function CheckedExample() {
  return <Switch label="Dark mode" defaultChecked />
}

export function DisabledExample() {
  return (
    <>
      <Switch label="Disabled" disabled />
      <Switch label="Disabled on" disabled defaultChecked />
    </>
  )
}

export function WithoutLabelExample() {
  return <Switch aria-label="Enable feature" />
}
