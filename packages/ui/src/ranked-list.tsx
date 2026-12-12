'use client'

import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { warnOnce } from './internal/dev'
import { numberFormat } from './internal/number-format'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn } from './utils'

export interface RankedListProps<T> extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: readonly T[]
  rowKey: (item: T) => string
  /** Name of the row: text, or a node with an avatar before the text. Long text wraps, so it stays readable on touch screens. */
  label: (item: T) => ReactNode
  /** Value cells in column order; the last one is emphasised. Format numbers yourself. */
  values: (item: T) => ReactNode[]
  /** Headers of the value columns. Given: a table with visible headers. Omitted: a list. */
  columns?: string[]
  /** A second line under the name (a chapter, a role). */
  sublabel?: (item: T) => ReactNode
  /** Before the name: a `ColorDot`, a flag, an avatar. Decorative or named by itself. */
  leading?: (item: T) => ReactNode
  /** Show the position (1., 2., ...) before each row. Default true. */
  ranked?: boolean
  labels?: LabelsOf<'rankedList'>
  ref?: Ref<HTMLElement>
}

type Row = { key: string; label: ReactNode; sublabel?: ReactNode; leading?: ReactNode; values: ReactNode[]; position: number }

/** A string or number label wraps instead of truncating: a `title` cannot be reached by touch or keyboard. */
function Name({ label, sublabel, leading }: { label: ReactNode; sublabel?: ReactNode; leading?: ReactNode }) {
  const text =
    typeof label !== 'string' && typeof label !== 'number' ? (
      <span className="flex min-w-0 items-center gap-2">{label}</span>
    ) : (
      <span key={label} className="block break-words">
        {label}
      </span>
    )
  if (!sublabel && !leading) return text
  return (
    <span className="flex min-w-0 items-center gap-2">
      {leading && <span className="flex shrink-0 items-center">{leading}</span>}
      <span className="flex min-w-0 flex-col">
        {text}
        {sublabel && <span className="block text-xs break-words text-fg-muted">{sublabel}</span>}
      </span>
    </span>
  )
}

/** Wraps a string or number in a span keyed by its text, so a translated page swaps the element instead of writing into a detached node. */
const cell = (v: ReactNode) => (typeof v === 'string' || typeof v === 'number' ? <span key={v}>{v}</span> : v)

/** Compact leaderboard: rank, label and value columns, last column emphasised. */
export function RankedList<T>({ items, rowKey, label, sublabel, leading, values, columns, ranked = true, labels, className, ref, ...props }: RankedListProps<T>) {
  const t = useLabels('rankedList', labels)
  const fmt = numberFormat(useLocale())
  // One bad item must not take down the list: a row whose accessors throw is left out.
  // `position` is the item's place in `items`, so a skipped item does not move everyone below it up a rank.
  const rows = (Array.isArray(items) ? items : []).flatMap((item, position): Row[] => {
    try {
      const v = values(item)
      return [{ key: rowKey(item), label: label(item), sublabel: sublabel?.(item), leading: leading?.(item), values: Array.isArray(v) ? v : [], position }]
    } catch (error) {
      warnOnce('ranked-list-row', `RankedList: skipped an item whose rowKey, label or values threw: ${String(error)}`)
      return []
    }
  })

  if (rows.length === 0)
    return (
      <p {...props} ref={ref as Ref<HTMLParagraphElement>} className={cn('text-sm text-fg-muted', className)}>
        {t.empty}
      </p>
    )

  const rank = (i: number) => cell(t.rank(fmt.format(i + 1)))
  const emphasis = (j: number, n: number) => (j === n - 1 ? 'font-semibold text-fg-strong' : 'text-fg-muted')

  if (columns)
    return (
      <table {...props} ref={ref as Ref<HTMLTableElement>} className={cn('w-full border-collapse text-sm tabular-nums', className)}>
        <thead>
          <tr className="border-b border-border text-xs text-fg-muted">
            {ranked && (
              <th scope="col" className="w-px py-1.5 pe-3 text-start font-medium">
                <span className="sr-only">{t.rankColumn}</span>
              </th>
            )}
            <th scope="col" className="py-1.5 pe-3 text-start font-medium">
              {t.nameColumn}
            </th>
            {columns.map((c, j) => (
              <th key={j} scope="col" className="py-1.5 ps-3 text-end font-medium whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-border last:border-b-0">
              {ranked && <td className="py-2 pe-3 text-fg-muted whitespace-nowrap">{rank(r.position)}</td>}
              {/* max-w-0 + w-full lets the name cell take the free width and wrap instead of widening the table. */}
              <th scope="row" className="w-full max-w-0 py-2 pe-3 text-start font-normal text-fg">
                <Name label={r.label} sublabel={r.sublabel} leading={r.leading} />
              </th>
              {columns.map((_, j) => (
                <td key={j} className={cn('py-2 ps-3 text-end whitespace-nowrap', emphasis(j, columns.length))}>
                  {cell(r.values[j])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )

  const List = ranked ? 'ol' : 'ul'
  return (
    <List {...props} ref={ref as Ref<HTMLOListElement>} className={cn('grid text-sm tabular-nums', className)}>
      {rows.map((r) => (
        <li key={r.key} className="flex items-center gap-3 border-b border-border py-2 last:border-b-0">
          {ranked && <span className="shrink-0 text-fg-muted">{rank(r.position)}</span>}
          <span className="min-w-0 flex-1 text-fg">
            <Name label={r.label} sublabel={r.sublabel} leading={r.leading} />
          </span>
          {r.values.map((v, j) => (
            <span key={j} className={cn('shrink-0 text-end', emphasis(j, r.values.length))}>
              {cell(v)}
            </span>
          ))}
        </li>
      ))}
    </List>
  )
}
