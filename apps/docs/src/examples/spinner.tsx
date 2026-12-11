import { Spinner } from '@avalancheteam1/ui/spinner'

export const meta = { group: 'Display', name: 'Spinner', description: 'Loading indicator with role="status" and a screen-reader label.' }

export function SizesExample() {
  return (
    <>
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </>
  )
}

export function CustomLabelExample() {
  return <Spinner label="Saving your changes" />
}
