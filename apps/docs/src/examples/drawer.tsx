import { Button } from '@avalancheteam1/ui/button'
import { Drawer } from '@avalancheteam1/ui/drawer'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'

export const meta = {
  group: 'Overlays',
  name: 'Drawer',
  description: 'Side or bottom sheet on Base UI Dialog (left, right or bottom).',
}

function Sheet({ side }: { side: 'left' | 'right' | 'bottom' }) {
  return (
    <Drawer
      side={side}
      trigger={<Button variant="secondary">Open {side}</Button>}
      title="Filters"
      description="Narrow down the list."
    >
      <p className="text-sm">Drawer content goes here.</p>
      <ModalFooter>
        <Button>Apply</Button>
      </ModalFooter>
    </Drawer>
  )
}

export function RightExample() {
  return <Sheet side="right" />
}

export function LeftExample() {
  return <Sheet side="left" />
}

export function BottomExample() {
  return <Sheet side="bottom" />
}

export function SizeExample() {
  return (
    <>
      <Drawer size="md" trigger={<Button variant="secondary">Medium</Button>} title="Details" description="Wider panel.">
        <p className="text-sm">A medium drawer.</p>
      </Drawer>
      <Drawer size="lg" trigger={<Button variant="secondary">Large</Button>} title="Details" description="Widest panel.">
        <p className="text-sm">A large drawer.</p>
      </Drawer>
    </>
  )
}
