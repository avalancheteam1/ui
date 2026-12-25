'use client'

import { Check, ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from './button'
import { CheckboxList } from './checkbox-list'
import type { ComboboxOption } from './combobox'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { SearchInput } from './search-input'
import { SectionLabel } from './section-label'
import { controlClasses, triggerSurface, useFieldGroupProps, useFormEdit } from './field'
import { HiddenInput } from './internal/hidden-input'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'


export interface MultiSelectFilterOption extends ComboboxOption {
  /** Leading visual, e.g. an Avatar. */
  icon?: ReactNode
}

/** Shortcut row that replaces the whole selection, e.g. "My chapters". */
export interface MultiSelectFilterPreset {
  label: string
  value: string[]
}

export interface MultiSelectFilterProps {
  /** Filter name on the trigger ("Status" → "Status (2)" while two are selected); also the list's accessible name. */
  label: string
  options: MultiSelectFilterOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Search box above the list (matches label and keywords). */
  searchable?: boolean
  /** Rows above the options that set the whole selection; shown while the search is empty. */
  presets?: MultiSelectFilterPreset[]
  /** Overrides the trigger text (otherwise a matching preset's label, or `label (count)`). */
  display?: ReactNode
  /** Trigger height. Default `sm` (`md` inside a Field). */
  size?: 'sm' | 'md'
  disabled?: boolean
  /** Form field name (or from the surrounding `<Field name>`); one entry per selected value is submitted. */
  name?: string
  labels?: LabelsOf<'multiSelectFilter'>
  className?: string
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v))

/** Options matching the query (label or keywords), grouped by `group` in first-appearance order. */
function groupFilterOptions<T extends ComboboxOption>(options: readonly T[], query: string) {
  const q = query.trim().toLowerCase()
  const groups = new Map<string | undefined, T[]>()
  for (const o of options) {
    if (q && ![o.label, ...(o.keywords ?? [])].some((t) => t.toLowerCase().includes(q))) continue
    const list = groups.get(o.group)
    if (list) list.push(o)
    else groups.set(o.group, [o])
  }
  return [...groups]
}

/** Filter pill that opens a popover with a checkbox list (optional search, presets and a clear footer). Inside a Field the trigger takes the field look and the Field label. */
export function MultiSelectFilter({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  searchable = false,
  presets = [],
  display,
  size,
  disabled,
  name,
  labels,
  className,
}: MultiSelectFilterProps) {
  const l = useLabels('multiSelectFilter', labels)
  const [current, setCurrent] = useControlled(value, defaultValue, useFormEdit(name, onValueChange))
  const [wired, inField] = useFieldGroupProps({ disabled, name })
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const set = (next: string[], close = false) => {
    setCurrent(next)
    if (close) setOpen(false)
  }
  const groups = groupFilterOptions(options, searchable ? query : '')
  const preset = presets.find((p) => sameSet(current, p.value))
  const active = current.length > 0

  return (
    <>
    <HiddenInput name={wired.name} value={current} disabled={wired.disabled} />
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setQuery('')
      }}
    >
      <PopoverTrigger
        disabled={wired.disabled}
        {...(inField && {
          id: wired.id,
          'aria-labelledby': `${wired['aria-labelledby']} ${wired.id}`,
          'aria-describedby': wired['aria-describedby'],
          'aria-invalid': wired['aria-invalid'],
        })}
        render={inField ? <button type="button" /> : <Button variant="secondary" size={size ?? 'sm'} />}
        className={
          inField
            ? cn(
                controlClasses,
                'flex cursor-pointer items-center justify-between gap-2 px-3 text-start text-sm',
                size === 'sm' ? 'h-control-sm' : 'h-control-md',
                className,
              )
            : cn('font-normal', triggerSurface, active && 'border-accent bg-accent-soft', className)
        }
      >
        <span className={cn(inField && 'truncate')}>{display ?? preset?.label ?? (active ? `${label} (${current.length})` : label)}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </PopoverTrigger>
      <PopoverContent align="start" className="flex max-h-[min(var(--available-height),24rem)] w-auto min-w-56 flex-col p-0">
        {searchable && (
          <div className="border-b border-border p-2">
            <SearchInput size="sm" value={query} onValueChange={setQuery} placeholder={l.search} />
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {!query && presets.length > 0 && (
            <div className="mb-3 flex flex-col border-b border-border pb-2">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={p === preset}
                  onClick={() => set(p.value, true)}
                  className="-mx-2 flex cursor-pointer items-center justify-between gap-2 rounded-chip px-2 py-1.5 text-start hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {p.label}
                  {p === preset && <Check aria-hidden="true" className="size-4 text-accent" />}
                </button>
              ))}
            </div>
          )}
          {groups.length === 0 && <p className="text-fg-muted">{l.empty}</p>}
          {groups.map(([group, items]) => (
            <div key={group ?? ''} className="mb-3 last:mb-0">
              {group && (
                <SectionLabel as="p" className="mb-2">
                  {group}
                </SectionLabel>
              )}
              <CheckboxList
                aria-label={group ?? label}
                // This filter has its own search box above; the list's automatic one (8+ options) would be a second.
                searchable={false}
                // The group keeps values it does not render, so each list can take the whole selection.
                value={current}
                onValueChange={(next) => set(next)}
                options={items.map((o) => ({
                  value: o.value,
                  disabled: o.disabled,
                  label: o.icon ? (
                    <span className="inline-flex items-center gap-2">
                      {o.icon}
                      {o.label}
                    </span>
                  ) : (
                    o.label
                  ),
                }))}
              />
            </div>
          ))}
        </div>
        {active && (
          <div className="border-t border-border p-1">
            <Button variant="ghost" size="sm" className="w-full" onClick={() => set([], true)}>
              {l.clear}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
    </>
  )
}
