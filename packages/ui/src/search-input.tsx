'use client'

import { Search, X } from 'lucide-react'
import { useRef, type ChangeEvent } from 'react'
import { useInField } from './field'
import { IconButton } from './icon-button'
import { Input, type InputProps } from './input'
import { isComposing } from './internal/is-composing'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { useDebounce } from './search-input/debounce'
import { Spinner } from './spinner'
import { cn } from './utils'

export interface SearchInputProps extends Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'labels'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'searchInput'>
  value?: string
  defaultValue?: string
  /** Called with the new text on typing and with `''` when cleared. */
  onValueChange?: (value: string) => void
  /**
   * Debounced search: called `searchDelay` ms after typing stops, and at once on Enter and on
   * clear. Use it to run a query or update the URL while `onValueChange` tracks every keystroke.
   */
  onSearch?: (value: string) => void
  /** Pause in ms before `onSearch` fires while typing (default 300). */
  searchDelay?: number
  /** What is searched, e.g. `members`: placeholder `Search members…` and accessible name `Search members`. */
  noun?: string
  /** Shows a spinner in place of the clear button. */
  loading?: boolean
  /**
   * Accessible name of the clear button.
   * @deprecated Use `labels.clear`.
   */
  clearLabel?: string
  /**
   * Accessible name of the spinner.
   * @deprecated Use `labels.loading`.
   */
  loadingLabel?: string
}

/**
 * Search box: `type="search"` input with a leading search icon and a clear button. Labelled
 * "Search" by default; inside a Field it takes the Field label instead.
 */
export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  onSearch,
  searchDelay = 300,
  onKeyDown,
  loading = false,
  clearLabel,
  loadingLabel,
  labels: labelOverrides,
  noun,
  className,
  ref,
  ...props
}: SearchInputProps) {
  const inField = useInField()
  const l = useLabels('searchInput', labelOverrides, {
    clear: clearLabel,
    loading: loadingLabel,
  })
  const [current, setCurrent] = useControlled(value, defaultValue, onValueChange)
  const localRef = useRef<HTMLInputElement>(null)
  const debounce = useDebounce(searchDelay)

  const set = (next: string, now = false) => {
    setCurrent(next)
    if (onSearch) debounce(() => onSearch(next), now)
  }

  return (
    <div className={cn('relative w-full', className)}>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-fg-muted" />
      <Input
        aria-label={inField ? undefined : (props.placeholder ?? (noun ? l.nounName(noun) : l.name))}
        placeholder={noun ? l.noun(noun) : l.search}
        {...props}
        ref={(el) => {
          localRef.current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) ref.current = el
        }}
        type="search"
        value={current}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          set(e.target.value)
          onChange?.(e)
        }}
        onKeyDown={(e) => {
          if (onSearch && e.key === 'Enter' && !isComposing(e)) debounce(() => onSearch(e.currentTarget.value), true)
          onKeyDown?.(e)
        }}
        className="pe-11 ps-9 [&::-webkit-search-cancel-button]:appearance-none"
      />
      <span className="absolute inset-y-0 end-1.5 flex items-center">
        {loading ? (
          <Spinner size="sm" label={l.loading} className="me-1.5 text-fg-muted" />
        ) : (
          current && (
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={l.clear}
              disabled={props.disabled}
              className="size-8"
              onClick={() => {
                set('', true)
                localRef.current?.focus()
              }}
            >
              <X aria-hidden="true" className="size-4" />
            </IconButton>
          )
        )}
      </span>
    </div>
  )
}
