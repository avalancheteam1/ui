import { Button } from '@avalancheteam1/ui/button'
import { Lightbox, type LightboxImage } from '@avalancheteam1/ui/lightbox'
import { useState } from 'react'

export const meta = { group: 'Display', name: 'Lightbox', description: 'Full-screen image viewer with keyboard navigation between images, zoom and captions.' }

/** A generated 1600x900 "screenshot" so the demo needs no network. */
const shot = (label: string, fill: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="${fill}"/><text x="800" y="470" font-family="sans-serif" font-size="96" fill="white" text-anchor="middle">${label}</text></svg>`,
  )

const screenshots: LightboxImage[] = [
  { src: shot('Dashboard', 'darkslateblue'), alt: 'Dashboard with the weekly totals', caption: 'The dashboard after sign-in', width: 1600, height: 900 },
  { src: shot('Swap', 'teal'), alt: 'Swap form with two token fields', caption: 'Swapping tokens', width: 1600, height: 900 },
  { src: shot('Pools', 'firebrick'), alt: 'Table of liquidity pools', width: 1600, height: 900 },
  { src: 'https://invalid.invalid/missing.png', alt: 'Settings page (this file is missing on purpose)', caption: 'A broken image shows its alt text' },
]

export function GalleryExample() {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {screenshots.map((img, i) => (
          <li key={img.src}>
            <Button
              variant="plain"
              aria-label={img.alt}
              className="block w-full cursor-zoom-in overflow-hidden rounded-control border border-border p-0"
              onClick={() => {
                setIndex(i)
                setOpen(true)
              }}
            >
              <img src={img.src} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            </Button>
          </li>
        ))}
      </ul>
      <Lightbox images={screenshots} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />
    </>
  )
}

export function SingleImageExample() {
  return (
    <Lightbox
      images={[screenshots[0]!]}
      trigger={
        <Button variant="plain" aria-label="Open cover image" className="block w-64 cursor-zoom-in overflow-hidden rounded-control border border-border p-0">
          <img src={screenshots[0]!.src} alt="" className="aspect-video w-full object-cover" />
        </Button>
      }
    />
  )
}
