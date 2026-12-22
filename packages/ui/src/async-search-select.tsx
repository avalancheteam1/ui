'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComboboxOption } from './combobox'
import { useLabels, type LabelsOf } from './labels'
import { SearchSelect, type SearchSelectProps } from './search-select'

export interface AsyncSearchSelectProps extends Omit<SearchSelectProps, 'options' | 'labels' | 'filter' | 'onSearchChange' | 'loading' | 'onCreate'> {
  /** Per-instance strings (`error`), plus those of `SearchSelect`; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'asyncSearchSelect'> & LabelsOf<'searchSelect'>
  /**
   * Loads the options for a search text (`''` when the popup opens). Called after `searchDelay` ms without typing.
   * `signal` aborts when a newer search starts or the component unmounts; a result that arrives late is dropped.
   */
  loadOptions: (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>
  /** The option of the current `value`, so its label shows before it has been loaded (e.g. an existing member). */
  selectedOption?: ComboboxOption | null
  /** Pause in ms before a search starts while typing. Default 250. */
  searchDelay?: number
}

/**
 * Searchable select whose options come from a callback: debounced, with a loading state, an error state and
 * no stale results (a late response never replaces a newer one). The selected option stays listed while you search.
 */
export function AsyncSearchSelect({
  loadOptions,
  selectedOption,
  searchDelay = 250,
  labels: labelOverrides,
  value,
  defaultValue,
  onValueChange,
  emptyText,
  ...props
}: AsyncSearchSelectProps) {
  const l = useLabels('asyncSearchSelect', labelOverrides)
  const [results, setResults] = useState<ComboboxOption[]>([])
  const [loading, setLoading] = useState(true) // the first list is requested on mount
  const [failed, setFailed] = useState(false)
  const [picked, setSelected] = useState<ComboboxOption | null>(selectedOption ?? null)
  // `selectedOption` may arrive (or change) after mount, together with `value`: an edit form that loads its record.
  const selected = selectedOption && selectedOption.value === value ? selectedOption : picked
  const controller = useRef<AbortController | null>(null)
  const load = useRef(loadOptions)
  const seen = useRef(new Map<string, ComboboxOption>())
  useEffect(() => {
    load.current = loadOptions
  })

  // Starts a request and drops its answer once a newer request (or unmount) has aborted it.
  const run = useCallback((query: string) => {
    controller.current?.abort()
    const mine = new AbortController()
    controller.current = mine
    load.current(query, mine.signal).then(
      (list) => {
        if (mine.signal.aborted) return
        list.forEach((o) => seen.current.set(o.value, o))
        setResults(list)
        setFailed(false)
        setLoading(false)
      },
      () => {
        if (mine.signal.aborted) return
        setResults([])
        setFailed(true)
        setLoading(false)
      },
    )
  }, [])
  const search = (query: string) => {
    setLoading(true)
    run(query)
  }

  // First list, so the popup is not empty when it opens; and no request outlives the component.
  useEffect(() => {
    run('')
    return () => controller.current?.abort()
  }, [run])

  // Keep the chosen option in the list: a search that does not return it must not blank the trigger.
  const current = value !== undefined ? value : undefined
  const keep = selected && (current === undefined || current === selected.value) && !results.some((o) => o.value === selected.value) ? [selected] : []
  const options = [...keep, ...results]

  return (
    <SearchSelect
      {...props}
      labels={labelOverrides}
      options={options}
      filter={false}
      loading={loading}
      searchDelay={searchDelay}
      onSearchChange={search}
      emptyText={failed ? l.error : emptyText}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        const option = next === null ? null : (seen.current.get(next) ?? (selected?.value === next ? selected : null))
        setSelected(option)
        onValueChange?.(next)
      }}
    />
  )
}
