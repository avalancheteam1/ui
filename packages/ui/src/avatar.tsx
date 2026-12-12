'use client'

import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from './utils'

const sizes = {
  xs: 'size-5 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-20 text-xl',
}

// Rounded square: the corner radius grows with the size and comes from the theme, so the sharp and round presets reach it.
const squareRadius = {
  xs: 'rounded-chip',
  sm: 'rounded-chip',
  md: 'rounded-control',
  lg: 'rounded-control',
  xl: 'rounded-card',
}

/** Up to two initials from a name: "Ada Lovelace" -> "AL". */
function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()
}

export interface AvatarProps extends Omit<BaseAvatar.Root.Props, 'children' | 'render'> {
  /** Image URL. When missing or failing to load, initials of `name` are shown. */
  src?: string | null
  /** Full name: source of the initials and the accessible name. */
  name: string
  /** Alt text for the image; defaults to `name`. */
  alt?: string
  size?: keyof typeof sizes
  /** `circle` for a person, `square` (rounded corners) for an organisation or any other profile image. Default `circle`. */
  shape?: 'circle' | 'square'
  /** Render a custom `<img>` (e.g. a framework image component): `render={<img loading="lazy" />}`. */
  render?: BaseAvatar.Image.Props['render']
  imageProps?: Omit<ComponentProps<'img'>, 'src' | 'alt'>
  /** Shown instead of the initials when there is no image (an emoji, an icon). Decorative: `name` is still the accessible name. */
  fallback?: ReactNode
}

/** Avatar with an image and an initials fallback: round for people, rounded square for organisations. */
export function Avatar({ src, name, alt, size = 'md', shape = 'circle', render, imageProps, fallback, className, ...props }: AvatarProps) {
  return (
    <BaseAvatar.Root
      {...props}
      role="img"
      aria-label={alt ?? name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden bg-surface-hover align-middle font-medium text-fg-strong select-none',
        shape === 'square' ? squareRadius[size] : 'rounded-full',
        sizes[size],
        className,
      )}
    >
      {src && <BaseAvatar.Image {...imageProps} src={src} alt="" render={render} className="size-full object-cover" />}
      <BaseAvatar.Fallback aria-hidden="true" translate="no">{fallback ?? initials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
