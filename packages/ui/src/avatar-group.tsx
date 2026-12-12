'use client'

import type { ComponentProps } from 'react'
import { Avatar, type AvatarProps } from './avatar'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface AvatarGroupProps extends ComponentProps<'div'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'avatarGroup'>
  people: { name: string; src?: string | null }[]
  /** Avatars shown before the rest collapse into "+N". Defaults to 4. */
  max?: number
  size?: AvatarProps['size']
  /** Accessible name of the group: shown names and the number left out. */
  label?: (names: string[], more: number) => string
}

/** Overlapping row of avatars with a "+N" bubble. One accessible name for the whole group. */
export function AvatarGroup({ people, max = 4, size = 'md', label, labels: labelOverrides, className, ...props }: AvatarGroupProps) {
  const labels = useLabels('avatarGroup', labelOverrides, label ? { label } : undefined)
  const shown = people.slice(0, max)
  const more = people.length - shown.length
  const ring = 'ring-2 ring-surface'
  return (
    <div role="group" aria-label={labels.label(shown.map((p) => p.name), more)} {...props} className={cn('flex -space-x-2', className)}>
      {shown.map((p, i) => (
        <Avatar key={i} {...p} size={size} aria-hidden="true" className={ring} />
      ))}
      {more > 0 && (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-fg-strong tabular-nums',
            size === 'xs' ? 'size-5 text-[10px]' : size === 'sm' ? 'size-8' : size === 'lg' ? 'size-14 text-base' : size === 'xl' ? 'size-20 text-xl' : 'size-10 text-sm',
            ring,
          )}
        >
          <span key={more}>+{more}</span>
        </span>
      )}
    </div>
  )
}
