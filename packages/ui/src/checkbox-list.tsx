'use client'

import { CheckboxGroup } from '@base-ui/react/checkbox-group'
import { useId, useState, type ReactNode } from 'react'
import { Checkbox } from './checkbox'
import { FieldReset, useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { HiddenInput } from './internal/hidden-input'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { SearchInput } from './search-input'
import { cn } from './utils'


export interface CheckboxListOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

export interface CheckboxListProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'checkboxList'>
  options: CheckboxListOption[]
  /** Selected option values (controlled). */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Accessible name of the group, e.g. "Notifications". Optional inside a Field, which names it. */
  'aria-label'?: string
  disabled?: boolean
  /** Form field name (or from the surrounding `<Field name>`); each checked value is submitted under it. */
  name?: string
  invalid?: boolean
  /** Error message below the group; also marks every checkbox invalid and is announced. */
  error?: ReactNode
  /** Shows a search box that filters (`'auto'`, the default: only with 8+ options) the options by label (or by value when the label is not a string). */
  searchable?: boolean | 'auto'
  /** Shows a polite "N selected" line below the list. */
  showCount?: boolean
  /**
   * Placeholder and accessible name of the search box. Default `Search`.
   * @deprecated Use `labels.search`.
   */
  searchPlaceholder?: string
  /** Shown when the search matches nothing. Default `No options`. */
  emptyText?: ReactNode
  /** Caps the list height (any CSS length; a number is px) and scrolls the rest. */
  maxHeight?: number | string
  className?: string
}

/** Options whose label (or value, for non-string labels) contains the query, case-insensitively. */
function filterOptions<T extends CheckboxListOption>(options: readonly T[], query: string): T[] {
  const q = query.trim().toLowerCase()
  if (!q) return [...options]
  return options.filter((o) => (typeof o.label === 'string' ? o.label : o.value).toLowerCase().includes(q))
}

/** List of labelled checkboxes, controlled via `value` or uncontrolled via `defaultValue`. */
export function CheckboxList({
  options,
  value,
  defaultValue = [],
  onValueChange,
  disabled,
  name,
  invalid,
  error,
  searchable: searchableProp = 'auto',
  showCount = false,
  searchPlaceholder,
  emptyText,
  labels: labelOverrides,
  maxHeight,
  className,
  'aria-label': ariaLabel,
}: CheckboxListProps) {
  const errorId = useId()
  const l = useLabels('checkboxList', labelOverrides, { search: searchPlaceholder })
  const emptyNode = emptyText ?? l.empty
  const [current, setCurrent] = useControlled(value, defaultValue, useFormEdit(name, onValueChange))
  const [wired] = useFieldGroupProps({
    'aria-label': ariaLabel,
    'aria-describedby': error ? errorId : undefined,
    'aria-invalid': error ? true : undefined,
    disabled,
    name,
  })
  useNameCheck('CheckboxList', !!ariaLabel)
  const searchable = searchableProp === 'auto' ? options.length >= 8 : searchableProp
  const [query, setQuery] = useState('')
  const visible = searchable ? filterOptions(options, query) : options
  const list = (
    <CheckboxGroup
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      aria-invalid={wired['aria-invalid']}
      value={current}
      onValueChange={setCurrent}
      disabled={wired.disabled}
      style={maxHeight === undefined ? undefined : { maxHeight }}
      className={cn('flex flex-col gap-3', maxHeight !== undefined && 'overflow-y-auto p-1', !searchable && className)}
    >
      {/* Not the checkboxes' own names: options hidden by the search are unmounted but stay selected. */}
      <HiddenInput name={wired.name} value={options.filter((o) => !o.disabled && current.includes(o.value)).map((o) => o.value)} disabled={wired.disabled} />
      {visible.length === 0 && <p className="text-sm text-fg-muted">{emptyNode}</p>}
      {visible.map((option) => (
        <FieldReset key={option.value}>
        <Checkbox
          value={option.value}
          label={option.label}
          disabled={option.disabled}
          invalid={invalid || !!error || !!wired['aria-invalid']}
        />
        </FieldReset>
      ))}
    </CheckboxGroup>
  )
  if (!error && !searchable && !showCount) return list
  return (
    <div className={cn(searchable && 'flex flex-col gap-3', searchable && className)}>
      {searchable && (
        <FieldReset>
          <SearchInput size="sm" value={query} onValueChange={setQuery} placeholder={l.search} disabled={wired.disabled} />
        </FieldReset>
      )}
      {list}
      {showCount && (
        <p aria-live="polite" className="text-sm text-fg-muted tabular-nums">
          {l.selected(current.length)}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className={cn('text-sm text-tone-danger', !searchable && 'mt-2')}>
          {error}
        </p>
      )}
    </div>
  )
}
