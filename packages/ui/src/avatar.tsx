'use client'

import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import type { ComponentProps } from 'react'
import { cn } from './utils'

const sizes = {
  xs: 'size-5 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-20 text-xl',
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
  /** Render a custom `<img>` (e.g. a framework image component): `render={<img loading="lazy" />}`. */
  render?: BaseAvatar.Image.Props['render']
  imageProps?: Omit<ComponentProps<'img'>, 'src' | 'alt'>
}

/** Round avatar with an image and an initials fallback. */
export function Avatar({ src, name, alt, size = 'md', render, imageProps, className, ...props }: AvatarProps) {
  return (
    <BaseAvatar.Root
      {...props}
      role="img"
      aria-label={alt ?? name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-hover align-middle font-medium text-fg-strong select-none',
        sizes[size],
        className,
      )}
    >
      {src && <BaseAvatar.Image {...imageProps} src={src} alt="" render={render} className="size-full object-cover" />}
      <BaseAvatar.Fallback aria-hidden="true" translate="no">{initials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
