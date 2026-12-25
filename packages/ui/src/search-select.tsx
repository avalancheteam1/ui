'use client'

import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { ChevronDown, X } from 'lucide-react'
import { useRef } from 'react'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { ComboboxPopup, emptyToNull, useComboboxItems, type ComboboxBaseProps } from './combobox'
import { controlClasses, useFieldControlProps, useFormEdit, useInField } from './field'
import { cn } from './utils'

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }

export interface SearchSelectProps extends ComboboxBaseProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'searchSelect'>
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /**
   * Placeholder of the search box inside the popup.
   * @deprecated Use `labels.searchPlaceholder`.
   */
  searchPlaceholder?: string
  /**
   * Accessible name of the search box inside the popup.
   * @deprecated Use `labels.search`.
   */
  searchLabel?: string
  /** Show a clear button next to the trigger while a value is selected (default `false`). */
  clearable?: boolean
  /**
   * Accessible name of the clear button.
   * @deprecated Use `labels.clear`.
   */
  clearLabel?: string
}

/**
 * Select-like button that opens a popup with a search box and the option list (Base UI Combobox,
 * input inside the popup). Use it instead of Select when the list is long.
 */
export function SearchSelect({
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  searchPlaceholder,
  searchLabel,
  clearable = false,
  clearLabel,
  labels: labelOverrides,
  emptyText,
  renderOption,
  size = 'md',
  disabled,
  required,
  name,
  className,
  defaultOptions,
  onSearchChange,
  searchDelay,
  filter,
  loading,
  loadingText,
  onCreate,
  createLabel,
  invalid,
  ...aria
}: SearchSelectProps) {
  const [current, set] = useControlled<string | null>(emptyToNull(value, options), emptyToNull(defaultValue, options), useFormEdit(name, onValueChange))
  const l = useLabels('searchSelect', labelOverrides, { placeholder, searchPlaceholder, search: searchLabel, clear: clearLabel })
  const fieldProps = useFieldControlProps({ ...aria, 'aria-label': useInField() ? undefined : aria['aria-label'], name, 'aria-invalid': aria['aria-invalid'] ?? (invalid || undefined), disabled, required })
  const selected = options.find((o) => o.value === current)
  const model = useComboboxItems({ options, defaultOptions, onSearchChange, searchDelay, filter, onCreate, loading })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const showClear = clearable && current != null && current !== ''

  const trigger = (
    <BaseCombobox.Trigger
      ref={triggerRef}
      id={fieldProps.id}
      aria-label={fieldProps['aria-label']}
      aria-describedby={fieldProps['aria-describedby']}
      aria-invalid={fieldProps['aria-invalid']}
      className={cn(
        controlClasses,
        'flex cursor-pointer items-center justify-between gap-2 px-3 text-start text-sm',
        sizes[size],
      )}
    >
      <span className="flex min-w-0 items-center gap-2 truncate">
        {selected ? (
          renderOption ? (
            renderOption(selected)
          ) : (
            selected.label
          )
        ) : (
          // An unknown value is shown raw rather than hidden.
          <span className={current ? undefined : 'text-fg-muted'}>{current || l.placeholder}</span>
        )}
      </span>
      {/* The left margin keeps the label clear of the absolutely positioned clear button. */}
      <ChevronDown aria-hidden="true" className={cn('size-4 shrink-0 text-fg-muted', clearable && 'ms-7')} />
    </BaseCombobox.Trigger>
  )

  return (
    <BaseCombobox.Root
      {...model.rootProps}
      value={current}
      onValueChange={(next: string | null) => model.created(next) || set(next)}
      disabled={fieldProps.disabled}
      required={fieldProps.required}
      name={fieldProps.name}
    >
      <div className={cn('relative w-full', className)}>
        {trigger}
        {showClear && (
          <button
            type="button"
            aria-label={l.clear}
            disabled={fieldProps.disabled}
            onClick={() => {
              set(null)
              triggerRef.current?.focus()
            }}
            className="absolute top-1/2 end-8 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-chip text-fg-muted hover:bg-surface-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      <ComboboxPopup
        options={options}
        emptyText={emptyText}
        renderOption={renderOption}
        loading={loading}
        loadingText={loadingText}
        query={model.query}
        createLabel={createLabel}
        header={
          <div className="border-b border-border p-2">
            <BaseCombobox.Input
              aria-label={l.search}
              onKeyDown={model.ignoreStaleEnter}
              placeholder={l.searchPlaceholder}
              className={cn(controlClasses, 'h-control-sm px-3 text-sm')}
            />
          </div>
        }
      />
    </BaseCombobox.Root>
  )
}
