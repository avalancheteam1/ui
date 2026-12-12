import { Button } from '@avalancheteam1/ui/button'
import { Dialog, DialogClose } from '@avalancheteam1/ui/dialog'
import { Field } from '@avalancheteam1/ui/field'
import { Input } from '@avalancheteam1/ui/input'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'
import { useState } from 'react'

export const meta = {
  group: 'Overlays',
  name: 'Dialog',
  description: 'Modal dialog on Base UI Dialog: focus trap, Escape to close, required title, optional description.',
}

export function BasicExample() {
  return (
    <Dialog trigger={<Button>Open dialog</Button>} title="Edit profile" description="Update how your name appears to others.">
      <Field label="Display name">
        <Input defaultValue="Ada Lovelace" />
      </Field>
      <ModalFooter>
        <Button>Save</Button>
      </ModalFooter>
    </Dialog>
  )
}

export function TitleOnlyExample() {
  return (
    <Dialog trigger={<Button variant="secondary">Title only</Button>} title="Heads up">
      <p className="text-sm">A dialog needs a title, the description is optional.</p>
    </Dialog>
  )
}

export function DirtyGuardExample() {
  const [name, setName] = useState('Ada Lovelace')
  const dirty = name !== 'Ada Lovelace'
  return (
    <Dialog
      trigger={<Button variant="secondary">Edit with unsaved-changes guard</Button>}
      title="Edit profile"
      size="lg"
      dirty={dirty}
      onOpenChange={(open) => !open && setName('Ada Lovelace')}
    >
      <Field label="Display name" description="Change it, then press Escape or Cancel.">
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <ModalFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button>Save</Button>
      </ModalFooter>
    </Dialog>
  )
}

export function FullscreenExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open fullscreen</Button>
      <Dialog open={open} onOpenChange={setOpen} aria-label="Preview" size="fullscreen">
        <div className="flex h-full flex-col">
          <div className="pt-safe flex items-center border-b border-border px-6 py-3 font-medium text-fg-strong">Preview</div>
          <p className="flex-1 p-6 text-fg-muted">Edge to edge. The content brings its own top bar.</p>
        </div>
      </Dialog>
    </>
  )
}
