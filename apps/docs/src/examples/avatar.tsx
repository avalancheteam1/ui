import { Avatar } from '@avalancheteam1/ui/avatar'

export const meta = { group: 'Display', name: 'Avatar', description: 'Avatar with an image and an initials fallback: round for people, rounded square for organisations.' }

// Inline SVG so the demo needs no network.
const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="red"/><circle cx="20" cy="16" r="7" fill="white"/><rect x="8" y="26" width="24" height="14" rx="7" fill="white"/></svg>',
  )

export function ImageExample() {
  return <Avatar src={photo} name="Ada Lovelace" />
}

export function InitialsExample() {
  return <Avatar name="Ada Lovelace" />
}

export function BrokenImageExample() {
  return <Avatar src="https://invalid.invalid/missing.png" name="Grace Hopper" />
}

export function SizesExample() {
  return (
    <>
      <Avatar name="Ada Lovelace" size="xs" />
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Ada Lovelace" size="lg" />
      <Avatar name="Ada Lovelace" size="xl" />
    </>
  )
}

export function CustomImageExample() {
  return <Avatar src={photo} name="Ada Lovelace" render={<img alt="" loading="lazy" />} />
}

export function SquareExample() {
  return (
    <>
      <Avatar name="Lumen Labs" shape="square" size="xs" />
      <Avatar name="Lumen Labs" shape="square" size="sm" />
      <Avatar name="Lumen Labs" shape="square" size="md" />
      <Avatar name="Lumen Labs" shape="square" size="lg" src={photo} />
      <Avatar name="Lumen Labs" shape="square" size="xl" src={photo} />
    </>
  )
}
