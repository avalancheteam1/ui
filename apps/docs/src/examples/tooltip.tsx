import { Button } from '@avalancheteam1/ui/button'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { Tooltip, TooltipProvider } from '@avalancheteam1/ui/tooltip'
import { Info } from 'lucide-react'

export const meta = { group: 'Overlays', name: 'Tooltip', description: 'Short hint on hover and keyboard focus. Wrap the focusable element.' }

export function DefaultExample() {
  return (
    <Tooltip content="Save your changes">
      <Button>Save</Button>
    </Tooltip>
  )
}

export function IconButtonExample() {
  return (
    <Tooltip content="More information">
      <IconButton aria-label="More information" variant="ghost">
        <Info aria-hidden="true" className="size-5" />
      </IconButton>
    </Tooltip>
  )
}

export function SidesExample() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-3">
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Tooltip key={side} content={`Shown on the ${side}`} side={side}>
            <Button variant="secondary">{side}</Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

export function DisabledExample() {
  // A disabled button cannot take focus; wrap it in a focusable span so the hint stays reachable.
  return (
    <Tooltip content="You need the admin role to publish">
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the wrapper is the only focusable stop for a disabled button */}
      <span tabIndex={0} className="inline-flex rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        <Button disabled>Publish</Button>
      </span>
    </Tooltip>
  )
}
