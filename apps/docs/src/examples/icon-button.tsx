import { IconButton } from '@avalancheteam1/ui/icon-button'
import { Plus, Trash2, X } from 'lucide-react'

export const meta = { group: 'Actions', name: 'IconButton', description: 'Square icon-only button. aria-label is required.' }

export function VariantsExample() {
  return (
    <>
      <IconButton aria-label="Add" variant="primary">
        <Plus aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton aria-label="Add" variant="secondary">
        <Plus aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton aria-label="Close" variant="ghost">
        <X aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton aria-label="Delete" variant="danger">
        <Trash2 aria-hidden="true" className="size-5" />
      </IconButton>
    </>
  )
}

// The aria-label doubles as a tooltip on hover and keyboard focus.
export function TooltipExample() {
  return (
    <>
      <IconButton aria-label="Add member" variant="secondary">
        <Plus aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton aria-label="Close" variant="ghost" tooltip={false}>
        <X aria-hidden="true" className="size-5" />
      </IconButton>
    </>
  )
}

export function SizesExample() {
  return (
    <>
      <IconButton aria-label="Add" variant="secondary" size="sm">
        <Plus aria-hidden="true" className="size-4" />
      </IconButton>
      <IconButton aria-label="Add" variant="secondary" size="md">
        <Plus aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton aria-label="Add" variant="secondary" size="lg">
        <Plus aria-hidden="true" className="size-6" />
      </IconButton>
    </>
  )
}

export function DisabledExample() {
  return (
    <IconButton aria-label="Add" variant="secondary" disabled>
      <Plus aria-hidden="true" className="size-5" />
    </IconButton>
  )
}

export function LoadingExample() {
  return (
    <IconButton aria-label="Saving" variant="secondary" loading>
      <Plus aria-hidden="true" className="size-5" />
    </IconButton>
  )
}

export function DangerToneExample() {
  return (
    <IconButton aria-label="Delete row" variant="ghost" tone="danger">
      <Trash2 aria-hidden="true" className="size-5" />
    </IconButton>
  )
}
