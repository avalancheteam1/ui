'use client'

import { useEffect, useId, useRef, useState, type ComponentProps, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowRightLeft } from 'lucide-react'
import { ColorDot } from './color-dot'
import { IconButton } from './icon-button'
import { Menu, MenuContent, MenuItem, MenuTrigger } from './menu'
import { cn, isRtl } from './utils'
import { useLabels } from './labels'

const dots = { neutral: 'bg-tone-neutral', info: 'bg-tone-info', success: 'bg-tone-success', warning: 'bg-tone-warning', danger: 'bg-tone-danger' }

export interface KanbanColumn {
  id: string
  title: ReactNode
  /** Plain-text title for announcements; defaults to `title` when that is a string. */
  label?: string
  tone?: keyof typeof dots
  /** Any CSS colour from your data for the header dot, instead of `tone`. */
  color?: string
  /** Shown in the header under the title, e.g. totals. */
  meta?: ReactNode
  /** Shown at the end of the header, e.g. an add button. */
  action?: ReactNode
}

export interface KanbanLabels {
  /** Hint read with each card. */
  hint: string
  pickedUp: (position: string) => string
  moved: (position: string) => string
  dropped: (position: string) => string
  cancelled: string
  /** "Column, position n of m". */
  position: (column: string, index: number, total: number) => string
  empty: string
  /** Label of the per-card move menu button. */
  moveTo: string
}


export interface KanbanBoardProps<T extends { id: string; columnId: string }> extends Omit<ComponentProps<'div'>, 'children'> {
  columns: readonly KanbanColumn[]
  /** Items in display order; the board is controlled, reorder them in `onMove`. */
  items: readonly T[]
  renderCard: (item: T) => ReactNode
  /** `toIndex` is the position within the target column once the item is removed from its old place. */
  onMove: (itemId: string, toColumnId: string, toIndex: number) => void
  labels?: Partial<KanbanLabels>
  /** Per-card "Move to…" menu, a pointer- and touch-friendly alternative to dragging. Default true. */
  moveMenu?: boolean
  /** More destinations for the "Move to…" menu that are not on the board, e.g. closed stages in hidden columns. `onMove` gets their `id`. */
  moveTargets?: readonly Pick<KanbanColumn, 'id' | 'title' | 'label'>[]
}

/** Columns of draggable cards. Mouse drag and drop, or keyboard: Space picks up, arrows move, Space drops, Escape cancels. */
export function KanbanBoard<T extends { id: string; columnId: string }>({
  columns,
  items,
  renderCard,
  onMove,
  labels,
  moveMenu = true,
  moveTargets = [],
  className,
  ...props
}: KanbanBoardProps<T>) {
  const l = useLabels('kanbanBoard', labels)
  const hint = useId()
  const root = useRef<HTMLDivElement>(null)
  const refocus = useRef<string | null>(null)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<string | null>(null)
  // Keyboard pick-up: the grabbed id and where it would land.
  const [kb, setKb] = useState<{ id: string; col: number; index: number } | null>(null)
  const [announce, setAnnounce] = useState('')

  useEffect(() => {
    if (!refocus.current) return
    root.current?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(refocus.current)}"]`)?.focus()
    refocus.current = null
  })

  const others = (colId: string, id: string) => items.filter((i) => i.columnId === colId && i.id !== id)
  const name = (c: Pick<KanbanColumn, 'id' | 'title' | 'label'>) => c.label ?? (typeof c.title === 'string' ? c.title : c.id)
  const position = (c: Pick<KanbanColumn, 'id' | 'title' | 'label'>, index: number, id: string) => l.position(name(c), index + 1, others(c.id, id).length + 1)
  const where = (col: number, index: number, id: string) => position(columns[col]!, index, id)
  const destinations = [...columns, ...moveTargets.filter((t) => !columns.some((c) => c.id === t.id))]

  const drop = (id: string, colId: string, index: number) => {
    setDrag(null)
    setOver(null)
    refocus.current = id
    onMove(id, colId, index)
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>, item: T) => {
    if (e.target !== e.currentTarget) return
    const col = columns.findIndex((c) => c.id === item.columnId)
    if (!kb) {
      if (e.key !== ' ') return
      e.preventDefault()
      const index = items.filter((i) => i.columnId === item.columnId).findIndex((i) => i.id === item.id)
      setKb({ id: item.id, col, index })
      setAnnounce(l.pickedUp(where(col, index, item.id)))
      return
    }
    if (e.key === ' ') {
      e.preventDefault()
      drop(kb.id, columns[kb.col]!.id, kb.index)
      setAnnounce(l.dropped(where(kb.col, kb.index, kb.id)))
      setKb(null)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      // A surrounding dialog must not close with it.
      e.stopPropagation()
      setKb(null)
      setAnnounce(l.cancelled)
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      let { col: c, index: i } = kb
      const back = isRtl(e.currentTarget) ? 'ArrowRight' : 'ArrowLeft'
      if (e.key === back) c = Math.max(0, c - 1)
      if (e.key === (back === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft')) c = Math.min(columns.length - 1, c + 1)
      if (e.key === 'ArrowUp') i -= 1
      if (e.key === 'ArrowDown') i += 1
      i = Math.min(Math.max(0, i), others(columns[c]!.id, kb.id).length)
      setKb({ id: kb.id, col: c, index: i })
      setAnnounce(l.moved(where(c, i, kb.id)))
    }
  }

  const dragProps = (item: T) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData('text/plain', item.id)
      e.dataTransfer.effectAllowed = 'move'
      setDrag(item.id)
    },
    onDragEnd: () => {
      setDrag(null)
      setOver(null)
    },
    onDragOver: (e: DragEvent) => {
      if (drag) e.preventDefault()
    },
    onDrop: (e: DragEvent) => {
      // Dropped on itself: nothing moves, and the column's onDrop must not send it to the end.
      if (drag === item.id) {
        e.preventDefault()
        return e.stopPropagation()
      }
      if (!drag) return
      e.preventDefault()
      e.stopPropagation()
      drop(drag, item.columnId, others(item.columnId, drag).findIndex((i) => i.id === item.id))
    },
  })

  return (
    <div {...props} ref={root} className={cn('flex snap-x gap-4 overflow-x-auto pb-2', className)}>
      <p className="sr-only" id={hint}>
        {l.hint}
      </p>
      <div role="status" aria-live="assertive" className="sr-only">
        {announce}
      </div>
      {columns.map((col, ci) => {
        const colItems = items.filter((i) => i.columnId === col.id)
        const target = kb?.col === ci || over === col.id
        return (
          <section
            key={col.id}
            aria-label={name(col)}
            onDragOver={(e) => {
              if (!drag) return
              e.preventDefault()
              setOver(col.id)
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null)
            }}
            onDrop={(e) => {
              if (!drag) return
              e.preventDefault()
              drop(drag, col.id, others(col.id, drag).length)
            }}
            className={cn(
              'flex w-72 shrink-0 snap-start flex-col gap-3 rounded-card border border-border bg-surface-subtle p-3',
              target && 'border-accent',
            )}
          >
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="flex items-center gap-2 text-sm font-medium text-fg-strong">
                  {col.color ? <ColorDot size="sm" color={col.color} /> : <span aria-hidden="true" className={cn('size-2 rounded-pill', dots[col.tone ?? 'neutral'])} />}
                  <span>{col.title}</span>
                  <span className="ms-auto rounded-chip bg-surface-2 px-2 text-xs text-fg-muted">{colItems.length}</span>
                </h3>
                {col.meta != null && <div className="mt-1 text-xs text-fg-muted">{col.meta}</div>}
              </div>
              {col.action}
            </div>
            <div className="flex min-h-12 flex-col gap-2">
              {colItems.length === 0 && <p className="py-2 text-center text-sm text-fg-muted">{l.empty}</p>}
              {colItems.map((item) => (
                <div
                  key={item.id}
                  data-card-id={item.id}
                  role="group"
                  tabIndex={0}
                  aria-roledescription="draggable item"
                  aria-describedby={hint}
                  onKeyDown={(e) => onKey(e, item)}
                  onBlur={(e) => {
                    // The pick-up ends when the focus leaves the card, or Space on another card would move this one.
                    if (kb?.id !== item.id || e.currentTarget.contains(e.relatedTarget as Node)) return
                    setKb(null)
                    setAnnounce(l.cancelled)
                  }}
                  {...dragProps(item)}
                  className={cn(
                    'group/card relative cursor-grab rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                    (kb?.id === item.id || drag === item.id) && 'opacity-60 ring-2 ring-accent',
                  )}
                >
                  {renderCard(item)}
                  {moveMenu && destinations.length > 1 && (
                    // Keep pointer and keys on the menu from starting a drag or the keyboard pick-up.
                    <span role="presentation"
                      className="absolute top-1 end-1 opacity-0 group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-coarse:opacity-100 max-sm:opacity-100"
                      onKeyDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <Menu>
                        <MenuTrigger render={<IconButton size="xs" variant="ghost" aria-label={l.moveTo} draggable={false} />}>
                          <ArrowRightLeft aria-hidden="true" />
                        </MenuTrigger>
                        <MenuContent align="end">
                          {destinations
                            .filter((c) => c.id !== item.columnId)
                            .map((c) => (
                              <MenuItem
                                key={c.id}
                                onClick={() => {
                                  const index = others(c.id, item.id).length
                                  drop(item.id, c.id, index)
                                  setAnnounce(l.dropped(position(c, index, item.id)))
                                }}
                              >
                                {c.title}
                              </MenuItem>
                            ))}
                        </MenuContent>
                      </Menu>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
