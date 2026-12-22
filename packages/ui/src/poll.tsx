'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { useFieldGroupProps } from './field'
import { useControlled } from './internal/use-controlled'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn } from './utils'

export interface PollOption {
  id: string
  label: ReactNode
  /** Votes so far. Missing or invalid counts as 0. */
  votes?: number
  disabled?: boolean
}

interface PollBase extends Omit<ComponentProps<'fieldset'>, 'children' | 'defaultValue' | 'onChange' | 'value'> {
  options: readonly PollOption[]
  /** The question. Names the group. */
  legend: ReactNode
  /** Show vote counts, percentages and bars. Turn it off while the poll is open and results are hidden. Default true. */
  showResults?: boolean
  /** Form field name; the chosen option id(s) are submitted. */
  name?: string
  labels?: LabelsOf<'poll'>
}

export type PollProps =
  | (PollBase & { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (id: string | null) => void })
  | (PollBase & { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (ids: string[]) => void })

const count = (n: number | undefined) => (Number.isFinite(n) && n! > 0 ? Math.floor(n!) : 0)

/**
 * Poll: options with a vote count, a share and a bar, for one choice or several. It shows and collects the choice;
 * counting and storing votes stay with the app. Inside a Field it is named by it.
 */
export function Poll(props: PollProps) {
  const { options, legend, showResults = true, name, labels, className, multiple, value: _v, defaultValue: _d, onValueChange: _c, ...rest } = props as PollBase & {
    multiple?: boolean
    value?: unknown
    defaultValue?: unknown
    onValueChange?: unknown
  }
  const l = useLabels('poll', labels)
  const locale = useLocale()
  const group = useId()
  const legendId = useId()
  const [wired, inField] = useFieldGroupProps({
    id: rest.id,
    name,
    disabled: rest.disabled,
    'aria-describedby': rest['aria-describedby'],
    'aria-invalid': rest['aria-invalid'],
  })
  const [selected, setSelected] = useControlled<string[]>(
    props.multiple ? props.value : props.value === undefined ? undefined : props.value === null ? [] : [props.value],
    props.multiple ? (props.defaultValue ?? []) : props.defaultValue ? [props.defaultValue] : [],
    (ids) => (props.multiple ? props.onValueChange?.(ids) : (props.onValueChange as ((id: string | null) => void) | undefined)?.(ids[0] ?? null)),
  )
  const total = options.reduce((sum, o) => sum + count(o.votes), 0)
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 })

  return (
    <fieldset
      {...rest}
      id={wired.id}
      // In a Field: its label, then the question.
      aria-labelledby={inField ? `${wired['aria-labelledby']} ${legendId}` : rest['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      aria-invalid={wired['aria-invalid']}
      disabled={wired.disabled}
      className={cn('group flex min-w-0 flex-col gap-2 border-0 p-0', className)}
    >
      <legend id={legendId} className="mb-1 text-sm font-medium text-fg-strong">{legend}</legend>
      {options.map((o) => {
        const votes = count(o.votes)
        const share = total ? votes / total : 0
        const checked = selected.includes(o.id)
        return (
          <label
            key={o.id}
            className={cn(
              'relative flex cursor-pointer flex-col gap-1 overflow-hidden rounded-control border px-3 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60',
              checked ? 'border-accent bg-accent-soft' : 'border-input bg-surface-2 group-aria-invalid:border-tone-danger',
            )}
          >
            <span className="flex items-center gap-2">
              <input
                type={multiple ? 'checkbox' : 'radio'}
                // Radios need a shared name for the arrow keys. Without a form name it must not be submitted:
                // `form` pointing at no form detaches them from the surrounding one.
                name={wired.name ?? (multiple ? undefined : group)}
                form={wired.name || multiple ? undefined : group}
                value={o.id}
                checked={checked}
                disabled={o.disabled}
                onChange={() => setSelected(multiple ? (checked ? selected.filter((id) => id !== o.id) : [...selected, o.id]) : [o.id])}
                className="size-4 shrink-0 accent-[var(--t1-accent)]"
              />
              <span className="min-w-0 flex-1 break-words text-fg-strong">{o.label}</span>
              {showResults && (
                <span className="shrink-0 text-fg-muted tabular-nums">
                  <span translate="no">{percent.format(share)}</span>
                  <span className="sr-only">{`, ${l.votes(votes)}`}</span>
                </span>
              )}
            </span>
            {showResults && (
              <span aria-hidden="true" className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-hover forced-colors:border forced-colors:border-[CanvasText]">
                  <span className="block h-full rounded-pill bg-accent forced-colors:bg-[Highlight]" style={{ width: `${share * 100}%` }} />
                </span>
                <span className="text-xs text-fg-muted tabular-nums">{l.votes(votes)}</span>
              </span>
            )}
          </label>
        )
      })}
      {showResults && <p className="text-xs text-fg-muted">{l.total(total)}</p>}
    </fieldset>
  )
}
