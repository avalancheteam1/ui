'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Star } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { useFieldGroupProps, useNameCheck } from './field'
import { numberFormat } from './internal/number-format'
import { useControlled } from './internal/use-controlled'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn } from './utils'

const sizes = { sm: 'size-4', md: 'size-6', lg: 'size-8' }

/** Other props and `ref` go to the group (`<div>`), or to the image (`<span>`) when `readOnly`. */
export interface RatingProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** Controlled value; `null` is no rating. Read-only displays accept fractions (4.3). */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number) => void
  /** Number of stars. Default 5. */
  max?: number
  /** Display only: one image named "Rated 4.3 out of 5", with partially filled stars. */
  readOnly?: boolean
  size?: keyof typeof sizes
  name?: string
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  /** Names the group. Optional inside a Field, which names it. */
  'aria-label'?: string
  labels?: LabelsOf<'rating'>
  className?: string
}

const clamp = (n: number, max: number) => Math.min(Math.max(Number.isFinite(n) ? n : 0, 0), max)

/** Star rating. Interactive: a radio group (arrow keys move and select). `readOnly`: a display with partial stars. */
export function Rating({
  value,
  defaultValue = null,
  onValueChange,
  max: maxProp = 5,
  readOnly = false,
  size = 'md',
  invalid,
  labels,
  className,
  name,
  disabled,
  required,
  ...rest
}: RatingProps) {
  const l = useLabels('rating', labels)
  const locale = useLocale()
  const max = Math.max(1, Math.floor(Number.isFinite(maxProp) ? maxProp : 5))
  const stars = Array.from({ length: max }, (_, i) => i + 1)
  const [rating, setRating] = useControlled<number | null>(value, defaultValue, (n) => n != null && onValueChange?.(n))
  const [hover, setHover] = useState(0)
  const [wired] = useFieldGroupProps({ ...rest, name, disabled, required, 'aria-invalid': invalid || undefined })
  useNameCheck('Rating', readOnly || !!wired['aria-label'] || !!wired['aria-labelledby'])

  if (readOnly) {
    const v = clamp(rating ?? 0, max)
    return (
      <span {...(rest as ComponentProps<'span'>)} role="img" aria-label={l.rated(numberFormat(locale, { maximumFractionDigits: 1 }).format(v), max)} className={cn('inline-flex gap-0.5', className)}>
        {stars.map((n) => (
          <span key={n} className="relative inline-flex">
            <Star aria-hidden="true" className={cn(sizes[size], 'text-fg-faint')} />
            <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${clamp(v - n + 1, 1) * 100}%` }}>
              <Star aria-hidden="true" className={cn(sizes[size], 'max-w-none fill-accent text-accent forced-colors:fill-[CanvasText] forced-colors:text-[CanvasText]')} />
            </span>
          </span>
        ))}
      </span>
    )
  }

  const shown = hover || Math.round(clamp(rating ?? 0, max))
  return (
    <RadioGroup
      {...wired}
      value={rating == null ? null : String(Math.round(rating))}
      onValueChange={(v) => {
        const n = Number(v)
        // A choice (often by keyboard while the mouse rests on a star) ends the hover preview.
        setHover(0)
        setRating(n)
      }}
      onPointerLeave={() => setHover(0)}
      // Forced colours drop the danger colour of the empty stars: a dashed outline marks the invalid group.
      className={cn('group inline-flex forced-colors:aria-invalid:outline forced-colors:aria-invalid:outline-dashed', className)}
    >
      {stars.map((n) => (
        <Radio.Root
          key={n}
          value={String(n)}
          aria-label={l.star(n)}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && !wired.disabled) setHover(n)
          }}
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-control focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus data-disabled:cursor-not-allowed data-disabled:opacity-50"
        >
          <Star
            aria-hidden="true"
            className={cn(
              sizes[size],
              'transition-colors duration-(--t1-duration-fast) ease-t1 motion-reduce:transition-none',
              n <= shown
                ? 'fill-accent text-accent forced-colors:fill-[Highlight] forced-colors:text-[Highlight]'
                : 'text-fg-faint group-aria-invalid:text-tone-danger',
            )}
          />
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
