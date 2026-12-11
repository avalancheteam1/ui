import { Slider } from '@avalancheteam1/ui/slider'
import { useState } from 'react'

export const meta = { group: 'Forms', name: 'Slider', description: 'Single value or range slider with labelled thumbs. Built on Base UI Slider.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Slider aria-label="Volume" defaultValue={40} />
    </div>
  )
}

export function RangeExample() {
  const [range, setRange] = useState<number | number[]>([20, 70])
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Slider aria-label="Price" thumbLabels={['Minimum price', 'Maximum price']} value={range} onValueChange={setRange} />
      <span className="text-sm text-fg-muted">{Array.isArray(range) ? range.join(' to ') : range}</span>
    </div>
  )
}

export function StepExample() {
  return (
    <div className="w-full max-w-sm">
      <Slider aria-label="Rating" min={0} max={5} step={1} defaultValue={3} />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Slider aria-label="Volume" defaultValue={40} disabled />
    </div>
  )
}

export function ValueReadoutExample() {
  return (
    <div className="w-full max-w-sm">
      <Slider aria-label="Module size" defaultValue={0.8} min={0.5} max={1} step={0.05} formatValue={(v) => `${Math.round(v * 100)}%`} showValue />
    </div>
  )
}
