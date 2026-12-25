'use client'

import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import type { ReactNode } from 'react'
import { HiddenInput } from './internal/hidden-input'
import { useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { useControlled } from './internal/use-controlled'
import { Tooltip } from './tooltip'
import { cn } from './utils'


export type SegmentedOption<T extends string = string> = {
  value: T
  /** Leading icon (decorative). */
  icon?: ReactNode
  disabled?: boolean
} & (
  | { label: ReactNode; 'aria-label'?: string }
  /** Icon-only segment: `aria-label` names it (also shown as a tooltip). */
  | { label?: undefined; icon: ReactNode; 'aria-label': string }
)

const sizes = { sm: 'h-control-sm', md: 'h-control-md' }

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[]
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  /** Names the group. Optional inside a Field, which names it. */
  'aria-label'?: string
  size?: keyof typeof sizes
  disabled?: boolean
  /** Form field name (or from the surrounding `<Field name>`); the selected value is submitted. */
  name?: string
  className?: string
}

/** Single-choice switch between a few views or modes. One segment is always selected. */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  disabled,
  name,
  className,
  ...rest
}: SegmentedControlProps<T>) {
  const [current, setCurrent] = useControlled<T>(value, defaultValue ?? (options[0]?.value as T), useFormEdit(name, onValueChange))
  const [wired] = useFieldGroupProps({
    'aria-label': rest['aria-label'],
    disabled,
    name,
  })
  useNameCheck('SegmentedControl', !!rest['aria-label'])
  return (
    <ToggleGroup
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      aria-invalid={wired['aria-invalid']}
      value={[current]}
      disabled={wired.disabled}
      // A pressed segment cannot be un-pressed: ignore the empty result.
      onValueChange={(next) => {
        const picked = next[0]
        if (picked !== undefined) setCurrent(picked as T)
      }}
      className={cn('inline-flex gap-1 rounded-button border border-border bg-surface-2 p-1', className)}
    >
      {options.map((option) => {
        const toggle = (
          <Toggle
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-label={option['aria-label']}
            className={cn(
              'inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill px-4 text-sm font-medium whitespace-nowrap text-fg transition-colors duration-(--t1-duration) ease-t1 select-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 data-pressed:bg-accent data-pressed:text-accent-fg forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]',
              sizes[size],
            )}
          >
            {option.icon && (
              <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-4">
                {option.icon}
              </span>
            )}
            {option.label !== undefined && <span>{option.label}</span>}
          </Toggle>
        )
        return option.label === undefined ? (
          <Tooltip key={option.value} content={option['aria-label']}>
            {toggle}
          </Tooltip>
        ) : (
          toggle
        )
      })}
      <HiddenInput name={wired.name} value={current} disabled={wired.disabled} />
    </ToggleGroup>
  )
}
