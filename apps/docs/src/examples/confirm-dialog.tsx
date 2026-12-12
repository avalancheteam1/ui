import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { ConfirmDialog } from '@avalancheteam1/ui/confirm-dialog'

export const meta = {
  group: 'Overlays',
  name: 'ConfirmDialog',
  description: 'Confirmation prompt (alertdialog) with confirm and cancel, danger tone and a loading state.',
}

export function DefaultExample() {
  return (
    <ConfirmDialog
      trigger={<Button variant="secondary">Publish</Button>}
      title="Publish this page?"
      description="It becomes visible to everyone."
      labels={{ confirm: "Publish" }}
      onConfirm={() => {}}
    />
  )
}

export function DangerExample() {
  return (
    <ConfirmDialog
      trigger={<Button variant="danger">Delete</Button>}
      title="Delete this item?"
      description="This cannot be undone."
      tone="danger"
      labels={{ confirm: "Delete" }}
      onConfirm={() => {}}
    />
  )
}

export function LoadingExample() {
  const [loading, setLoading] = useState(false)
  return (
    <ConfirmDialog
      trigger={<Button variant="secondary">Save (slow)</Button>}
      title="Save changes?"
      description="Confirm to simulate a 2 second request."
      loading={loading}
      labels={{ confirm: "Save" }}
      onConfirm={async () => {
        setLoading(true)
        await new Promise((resolve) => setTimeout(resolve, 2000))
        setLoading(false)
      }}
    />
  )
}
