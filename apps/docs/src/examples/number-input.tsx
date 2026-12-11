import { Field } from '@avalancheteam1/ui/field'
import { NumberInput } from '@avalancheteam1/ui/number-input'

export const meta = { group: 'Forms', name: 'NumberInput', description: 'Numeric field with step buttons, min, max and formatting.' }

export function DefaultExample() {
  return (
    <Field label="Seats" description="Between 1 and 10">
      <NumberInput defaultValue={1} min={1} max={10} />
    </Field>
  )
}

export function CurrencyExample() {
  return (
    <Field label="Budget">
      <NumberInput defaultValue={50} step={5} format={{ style: 'currency', currency: 'EUR' }} />
    </Field>
  )
}

export function ErrorExample() {
  return (
    <Field label="Seats" error="Pick at least 2">
      <NumberInput defaultValue={1} />
    </Field>
  )
}
