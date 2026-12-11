import { Button } from '@avalancheteam1/ui/button'
import { IconPicker } from '@avalancheteam1/ui/icon-picker'
import { Camera, Globe, Heart, Rocket, Star } from 'lucide-react'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'IconPicker',
  description: 'Dialog with a searchable grid of lucide icons. Picking an icon calls `onValueChange` with its name and closes.',
}

export function DefaultExample() {
  const [icon, setIcon] = useState<string | null>('Rocket')
  return (
    <div className="flex flex-col gap-2">
      <IconPicker value={icon} onValueChange={setIcon} />
      <p className="text-sm text-fg-muted">Value: {icon ?? 'none'}</p>
    </div>
  )
}

export function CustomCatalogueExample() {
  const [icon, setIcon] = useState<string | null>(null)
  return (
    <IconPicker
      value={icon}
      onValueChange={setIcon}
      icons={{ Camera, Globe, Heart, Rocket, Star }}
      title="Pick a link icon"
      trigger={<Button variant="ghost">{icon ?? 'Pick a link icon'}</Button>}
    >
      <Button variant="secondary" onClick={() => setIcon(null)}>
        No icon
      </Button>
    </IconPicker>
  )
}

const linkIcons = [
  { value: 'web', label: 'Website', keywords: ['site', 'homepage'], icon: <Globe aria-hidden="true" className="size-5" /> },
  { value: 'photo', label: 'Photos', keywords: ['camera', 'gallery'], icon: <Camera aria-hidden="true" className="size-5" /> },
  { value: 'fav', label: 'Favourite', keywords: ['heart', 'like'], icon: <Heart aria-hidden="true" className="size-5" /> },
  { value: 'launch', label: 'Launch', keywords: ['rocket'], icon: <Rocket aria-hidden="true" className="size-5" /> },
]

export function OptionsExample() {
  const [icon, setIcon] = useState<string | null>('web')
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Choose link icon
      </Button>
      <IconPicker
        open={open}
        onOpenChange={setOpen}
        trigger={null}
        options={linkIcons}
        showLabels
        value={icon}
        onValueChange={setIcon}
      />
      <p className="text-sm text-fg-muted">Value: {icon ?? 'none'} (try searching “gallery”)</p>
    </div>
  )
}
