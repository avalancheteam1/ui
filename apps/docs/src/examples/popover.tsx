import { Button } from '@avalancheteam1/ui/button'
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@avalancheteam1/ui/popover'

export const meta = { group: 'Overlays', name: 'Popover', description: 'Floating panel anchored to a trigger. Escape or an outside click closes it.' }

export function DefaultExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Show details</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Chapter hosts</PopoverTitle>
        <PopoverDescription>Hosts organise events and approve new members in their city.</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

export function WithCloseExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Share this page</PopoverTitle>
        <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
        <div className="mt-4 flex justify-end">
          <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function DisabledExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" disabled />}>Disabled</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Never shown</PopoverTitle>
      </PopoverContent>
    </Popover>
  )
}
