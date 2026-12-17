import { Button } from '@avalancheteam1/ui/button'
import { VisuallyHidden } from '@avalancheteam1/ui/visually-hidden'

export const meta = { group: 'Display', name: 'VisuallyHidden', description: 'Text only assistive technology gets.' }

export function BasicExample() {
  return (
    <Button variant="secondary" size="sm">
      x<VisuallyHidden> Close</VisuallyHidden>
    </Button>
  )
}
