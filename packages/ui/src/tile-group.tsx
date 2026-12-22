'use client'

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup } from '@base-ui/react/checkbox-group'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useId, type ReactNode } from 'react'
import { useFieldGroupProps, useNameCheck } from './field'
import { cn } from './utils'


export interface TileOption {
  value: string
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

/** Single choice (radio) by default; `multiple` turns the tiles into checkboxes and the value into a list. */
type TileSelection =
  | { multiple?: false; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
  | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }

export type TileGroupProps = TileSelection & {
  options: readonly TileOption[]
  /** Names the radio group. Optional inside a Field, which names it. */
  'aria-label'?: string
  name?: string
  disabled?: boolean
  /** Error message below the group, announced and linked via aria-describedby. */
  error?: ReactNode
  /** `compact`: small tiles with the icon above a one-line title (style pickers); set the grid via `className`, e.g. `grid-cols-4`. */
  variant?: 'default' | 'compact'
  className?: string
}

/** Radio group shown as large selectable tiles (or, with `multiple`, a checkbox group). Radio: arrow keys move and select; checkboxes: Tab and Space. */
export function TileGroup({
  options,
  multiple,
  onValueChange,
  error,
  variant = 'default',
  className,
  'aria-label': ariaLabel,
  ...rest
}: TileGroupProps) {
  const id = useId()
  const [wired] = useFieldGroupProps({
    ...rest,
    'aria-label': ariaLabel,
    'aria-describedby': error ? `${id}-error` : undefined,
    'aria-invalid': error ? true : undefined,
  })
  useNameCheck('TileGroup', !!ariaLabel)
  const compact = variant === 'compact'
  const gridClass = cn('grid', compact ? 'grid-cols-4 gap-2' : 'gap-3 sm:grid-cols-2', className)
  const Tile = multiple ? BaseCheckbox.Root : Radio.Root
  const tiles = (
    <>
      {options.map((option, i) => {
        const titleId = `${id}-${i}-title`
        const descId = `${id}-${i}-desc`
        return (
          <Tile
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            {...(multiple && { name: wired.name })}
            aria-labelledby={titleId}
            // Compact titles truncate: show the full one on hover.
            title={compact && typeof option.title === 'string' ? option.title : undefined}
            aria-describedby={option.description ? descId : undefined}
            className={cn(
              'flex cursor-pointer border border-border bg-surface transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-checked:border-accent data-checked:bg-accent-soft forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:outline-2 forced-colors:data-checked:-outline-offset-2 forced-colors:data-checked:outline-[Highlight] data-disabled:cursor-not-allowed data-disabled:opacity-50',
              compact
                ? 'min-w-0 flex-col items-center gap-1 rounded-control px-1 py-2 text-center'
                : 'items-start gap-3 rounded-card p-4 text-start',
            )}
          >
            {option.icon && (
              <span aria-hidden="true" className={cn('shrink-0', compact ? 'text-fg-strong' : 'mt-0.5 text-accent')}>
                {option.icon}
              </span>
            )}
            <span className={cn('flex min-w-0 flex-col gap-1', compact && 'w-full')}>
              <span id={titleId} className={cn('font-medium text-fg-strong', compact ? 'truncate text-xs' : 'text-sm')}>
                {option.title}
              </span>
              {option.description && (
                <span id={descId} className="text-sm text-fg-muted">
                  {option.description}
                </span>
              )}
            </span>
          </Tile>
        )
      })}
    </>
  )
  const group = multiple ? (
    <CheckboxGroup
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      aria-invalid={wired['aria-invalid']}
      value={rest.value as string[] | undefined}
      defaultValue={rest.defaultValue as string[] | undefined}
      onValueChange={(next) => (onValueChange as ((v: string[]) => void) | undefined)?.(next)}
      disabled={wired.disabled}
      className={gridClass}
    >
      {tiles}
    </CheckboxGroup>
  ) : (
    <RadioGroup
      {...wired}
      value={rest.value as string | undefined}
      defaultValue={rest.defaultValue as string | undefined}
      onValueChange={(next) => (onValueChange as ((v: string) => void) | undefined)?.(next as string)} className={gridClass}>
      {tiles}
    </RadioGroup>
  )
  if (!error) return group
  return (
    <div>
      {group}
      <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-tone-danger">
        {error}
      </p>
    </div>
  )
}
