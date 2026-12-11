import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'ToggleChip', description: 'Pill-shaped on/off filter chip.' }

export function DefaultExample() {
  return (
    <>
      <ToggleChip>Online</ToggleChip>
      <ToggleChip defaultPressed>Verified</ToggleChip>
    </>
  )
}

export function ControlledExample() {
  const [pressed, setPressed] = useState(true)
  return (
    <>
      <ToggleChip pressed={pressed} onPressedChange={setPressed}>
        Events
      </ToggleChip>
      <span className="text-sm text-fg-muted">{pressed ? 'On' : 'Off'}</span>
    </>
  )
}

export function DisabledExample() {
  return (
    <>
      <ToggleChip disabled>Off</ToggleChip>
      <ToggleChip disabled defaultPressed>
        On
      </ToggleChip>
    </>
  )
}

export function WithoutIndicatorExample() {
  return <ToggleChip defaultPressed indicator={false}>No check mark</ToggleChip>
}
