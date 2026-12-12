'use client'

import { Slider as BaseSlider } from '@base-ui/react/slider'
import { useFieldGroupProps, useNameCheck } from './field'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface SliderProps<V extends number | readonly number[] = number> {
  /** A number gives one thumb, an array gives one thumb per entry (range). */
  value?: V
  defaultValue?: V
  /** Receives a `number` for a number `value`/`defaultValue` (or neither), a `number[]` for an array. */
  onValueChange?: (value: V extends number ? number : number[]) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  /** Names the slider (and the single thumb). Optional inside a Field, which names it. */
  'aria-label'?: string
  id?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  /** Names for range thumbs, in order. */
  thumbLabels?: readonly string[]
  /** Formats a value for screen readers (`aria-valuetext`) and the readout, e.g. `(v) => `${v}%``. */
  formatValue?: (value: number) => string
  /** Shows the current value (formatted with `formatValue`) next to the track. */
  showValue?: boolean
  className?: string
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'slider'>
}

/** Slider with a labelled thumb per value. */
export function Slider<V extends number | readonly number[] = number>({
  thumbLabels,
  min = 0,
  max = 100,
  className,
  onValueChange,
  formatValue,
  showValue = false,
  labels,
  ...own
}: SliderProps<V>) {
  const l = useLabels('slider', labels)
  const [{ 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, id, ...props }] = useFieldGroupProps(own)
  useNameCheck('Slider', !!ariaLabel || !!labelledBy)
  const names = thumbLabels ?? [l.minimum, l.maximum]
  const current = props.value ?? props.defaultValue ?? min
  const count = typeof current === 'number' ? 1 : current.length
  return (
    <BaseSlider.Root
      {...(props as object)}
      id={id}
      min={min}
      max={max}
      aria-labelledby={labelledBy}
      onValueChange={(next) =>
        (onValueChange as ((v: number | number[]) => void) | undefined)?.(typeof next === 'number' ? next : [...next])
      }
      className={cn('flex w-full items-center gap-3 data-disabled:opacity-50', className)}
    >
      <BaseSlider.Control className="flex h-control-sm w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed">
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-surface-hover">
          <BaseSlider.Indicator className="rounded-full bg-accent forced-colors:bg-[Highlight]" />
          {Array.from({ length: count }, (_, i) => (
            <BaseSlider.Thumb
              key={i}
              index={i}
              aria-labelledby={count === 1 && !ariaLabel ? labelledBy : undefined}
              getAriaLabel={() => (count === 1 ? ariaLabel : ariaLabel ? (names[i] ?? `${ariaLabel} ${i + 1}`) : names[i]) as string}
              getAriaValueText={formatValue ? (_, value) => formatValue(value) : undefined}
              className="size-5 rounded-full border-2 border-accent bg-fg-strong shadow-card forced-colors:border-[Highlight] forced-colors:bg-[ButtonFace] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
      {showValue && (
        // The thumbs already expose the value to assistive tech; this is the visual readout.
        <BaseSlider.Value aria-hidden="true" className="shrink-0 font-mono text-xs text-fg-muted tabular-nums">
          {(formatted, values) => (formatValue ? values.map(formatValue) : formatted).join(' – ')}
        </BaseSlider.Value>
      )}
    </BaseSlider.Root>
  )
}
