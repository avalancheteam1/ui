import { Button } from '@avalancheteam1/ui/button'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'
import { useState } from 'react'

export const meta = {
  group: 'Overlays',
  name: 'ModalFooter',
  description: 'Action row for dialogs and drawers: right-aligned, stacked on mobile.',
}

export function DefaultExample() {
  return (
    <ModalFooter className="w-full">
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ModalFooter>
  )
}

export function ActionsExample() {
  const [saving, setSaving] = useState(false)
  return (
    <ModalFooter
      className="w-full"
      bordered
      error={saving ? undefined : 'Could not save. Try again.'}
      onCancel={() => setSaving(false)}
      confirmLabel="Save"
      onConfirm={() => setSaving(true)}
      loading={saving}
    />
  )
}

export function DangerExample() {
  return <ModalFooter className="w-full" onCancel={() => {}} confirmLabel="Remove" tone="danger" onConfirm={() => {}} />
}
