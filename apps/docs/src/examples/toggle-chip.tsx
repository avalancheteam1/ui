import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'
import { useState } from 'react'
import { useHashParam } from '../hash-param'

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

const categories = ['defi', 'gaming', 'infra']

/** Link chips in a nav: each chip is the URL with the filter applied, so it can be shared or opened in a new tab. The active chip comes from the URL. */
export function LinkExample() {
  const [category, href] = useHashParam('category')
  return (
    <nav aria-label="Category">
      <ul className="flex flex-wrap gap-2">
        <li>
          <ToggleChip href={href(null)} active={!category}>
            All
          </ToggleChip>
        </li>
        {categories.map((c) => (
          <li key={c}>
            <ToggleChip href={href(c)} active={category === c} className="capitalize">
              {c}
            </ToggleChip>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function WithoutIndicatorExample() {
  return <ToggleChip defaultPressed indicator={false}>No check mark</ToggleChip>
}
