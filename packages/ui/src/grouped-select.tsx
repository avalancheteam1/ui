'use client'

import type { ReactNode } from 'react'
import type { ComboboxOption } from './combobox'
import { SearchSelect, type SearchSelectProps } from './search-select'

export interface GroupedSelectOption extends ComboboxOption {
  group: string
  /** Second line under the label. */
  description?: ReactNode
}

export interface GroupedSelectProps extends Omit<SearchSelectProps, 'options' | 'clearable'> {
  options: GroupedSelectOption[]
  /** Show a clear action while a value is selected (default `true`). */
  clearable?: boolean
}

/** Searchable single select with grouped options and optional descriptions. Thin wrapper over SearchSelect. */
export function GroupedSelect({ options, clearable = true, renderOption, ...props }: GroupedSelectProps) {
  const byValue = new Map(options.map((o) => [o.value, o]))
  return (
    <SearchSelect
      {...props}
      options={options}
      clearable={clearable}
      renderOption={
        renderOption ??
        ((o) => {
          const description = byValue.get(o.value)?.description
          return description ? (
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{o.label}</span>
              <span className="truncate text-xs text-fg-muted">{description}</span>
            </span>
          ) : (
            o.label
          )
        })
      }
    />
  )
}
