'use client'

import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ComponentProps, type DragEvent, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { IconButton } from './icon-button'
import { useFormEdit } from './field'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface SortableListProps<T extends { id: string }> extends Omit<ComponentProps<'ol'>, 'children' | 'defaultValue'> {
  /** Items in display order (controlled). */
  value?: readonly T[]
  /** Initial order when uncontrolled. */
  defaultValue?: readonly T[]
  /** Called with the new order after every move. */
  onValueChange?: (items: T[]) => void
  renderItem: (item: T, index: number) => ReactNode
  /** Plain-text name of an item, for announcements and the move buttons. */
  itemLabel: (item: T) => string
  /** Move up / down buttons on every row: the single-pointer alternative to dragging (WCAG 2.5.7). Default true. */
  moveButtons?: boolean
  labels?: LabelsOf<'sortableList'>
}

function move<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice()
  next.splice(to, 0, next.splice(from, 1)[0]!)
  return next
}

type Grab = { id: string; to: number; mode: 'keyboard' | 'pointer' }

/** Reorderable list. Drag by the handle, use the move buttons, or the keyboard: Space picks up, arrows move, Space drops, Escape cancels. */
export function SortableList<T extends { id: string }>({
  value,
  defaultValue,
  onValueChange,
  renderItem,
  itemLabel,
  moveButtons = true,
  labels,
  className,
  ...props
}: SortableListProps<T>) {
  const l = useLabels('sortableList', labels)
  const uid = useId()
  const [items, setItems] = useControlled<readonly T[]>(value, defaultValue ?? [], useFormEdit(undefined, onValueChange as ((next: readonly T[]) => void) | undefined))
  const [grab, setGrab] = useState<Grab | null>(null)
  const [announce, setAnnounce] = useState('')
  // Element to focus after the next render: a moved node loses focus when React re-inserts it.
  const refocus = useRef<{ id: string; target: 'item' | 'up' | 'down' } | null>(null)

  const from = grab ? items.findIndex((i) => i.id === grab.id) : -1
  // While an item is held, the list shows where it would land; nothing is committed until the drop.
  const shown = grab && from >= 0 ? move(items, from, grab.to) : items
  const total = items.length
  const itemId = (id: string) => `${uid}-item-${id}`
  const position = (index: number) => l.position(index + 1, total)

  useEffect(() => {
    const r = refocus.current
    if (!r) return
    refocus.current = null
    const li = document.getElementById(itemId(r.id))
    const button = r.target === 'item' ? null : li?.querySelector<HTMLButtonElement>(`[data-move="${r.target}"]:not(:disabled)`)
    ;(button ?? li)?.focus()
  })

  const commit = (id: string, to: number) => {
    setGrab(null)
    const f = items.findIndex((i) => i.id === id)
    if (f < 0 || f === to) return
    setItems(move(items, f, to))
  }

  const onKey = (e: KeyboardEvent<HTMLLIElement>, item: T, index: number) => {
    if (e.target !== e.currentTarget) return
    const name = itemLabel(item)
    if (grab?.mode !== 'keyboard') {
      if (e.key !== ' ') return
      e.preventDefault()
      setGrab({ id: item.id, to: index, mode: 'keyboard' })
      setAnnounce(l.pickedUp(name, position(index)))
      return
    }
    if (e.key === ' ') {
      e.preventDefault()
      refocus.current = { id: item.id, target: 'item' }
      commit(item.id, grab.to)
      setAnnounce(l.dropped(name, position(grab.to)))
    } else if (e.key === 'Escape') {
      e.preventDefault()
      // A surrounding dialog must not close with it.
      e.stopPropagation()
      refocus.current = { id: item.id, target: 'item' }
      setGrab(null)
      setAnnounce(l.cancelled(name))
    } else if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault()
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : Math.min(Math.max(0, grab.to + (e.key === 'ArrowUp' ? -1 : 1)), total - 1)
      refocus.current = { id: item.id, target: 'item' }
      setGrab({ ...grab, to })
      setAnnounce(l.moved(name, position(to)))
    }
  }

  const step = (item: T, index: number, dir: -1 | 1) => {
    const to = index + dir
    refocus.current = { id: item.id, target: dir < 0 ? 'up' : 'down' }
    commit(item.id, to)
    setAnnounce(l.moved(itemLabel(item), position(to)))
  }

  const dragging = grab?.mode === 'pointer'

  // Browsers start no native drag from a touch or pen, so follow the pointer. The listeners sit on the document because the
  // row moves in the DOM while it is held, which ends its pointer capture.
  // shortcut: no scrolling at the edge of the screen, add it when lists longer than the screen are reordered by touch.
  const touch = useRef<AbortController | null>(null)
  useEffect(() => () => touch.current?.abort(), [])
  const startTouch = (e: ReactPointerEvent<HTMLElement>, item: T, index: number) => {
    if (e.pointerType === 'mouse' || touch.current) return
    const { pointerId } = e
    const list = e.currentTarget.closest('ol')
    const controller = new AbortController()
    touch.current = controller
    let to = index
    setGrab({ id: item.id, to, mode: 'pointer' })
    const end = () => {
      controller.abort()
      touch.current = null
    }
    const on = (type: 'pointermove' | 'pointerup' | 'pointercancel', run: (ev: PointerEvent) => void) =>
      document.addEventListener(type, (ev) => ev.pointerId === pointerId && run(ev), { signal: controller.signal })
    on('pointermove', (ev) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY)
      // Not `closest('li')`: a row may hold a list of its own.
      const over = [...(list?.children ?? [])].findIndex((row) => row.contains(el))
      if (over < 0 || over === to) return
      to = over
      setGrab({ id: item.id, to, mode: 'pointer' })
    })
    on('pointerup', () => {
      end()
      commit(item.id, to)
      setAnnounce(l.dropped(itemLabel(item), position(to)))
    })
    on('pointercancel', () => {
      end()
      setGrab(null)
    })
  }

  return (
    <>
      <p className="sr-only" id={`${uid}-hint`}>
        {l.hint}
      </p>
      <div role="status" aria-live="assertive" className="sr-only">
        {announce}
      </div>
      {total === 0 ? (
        <p {...(props as ComponentProps<'p'>)} className={cn('py-2 text-center text-sm text-fg-muted', className)}>{l.empty}</p>
      ) : (
        <ol
          {...props}
          onDragOver={(e) => {
            if (dragging) e.preventDefault()
          }}
          onDrop={(e) => {
            if (!grab || !dragging) return
            e.preventDefault()
            const held = items[from]
            commit(grab.id, grab.to)
            if (held) setAnnounce(l.dropped(itemLabel(held), position(grab.to)))
          }}
          className={cn('flex flex-col gap-2', className)}
        >
          {shown.map((item, index) => {
            const held = grab?.id === item.id
            return (
              <li
                key={item.id}
                id={itemId(item.id)}
                tabIndex={0}
                aria-roledescription={l.roleDescription}
                aria-describedby={`${uid}-hint`}
                onKeyDown={(e) => onKey(e, item, index)}
                onBlur={(e) => {
                  // Keyboard pick-up ends when focus leaves the row; a re-insert during a move is not leaving.
                  if (held && grab.mode === 'keyboard' && !refocus.current && !e.currentTarget.contains(e.relatedTarget as Node)) {
                    setGrab(null)
                    setAnnounce(l.cancelled(itemLabel(item)))
                  }
                }}
                onDragEnter={() => {
                  // ponytail: swap on enter; items of very different heights can flicker, add a midpoint check if that shows up.
                  if (dragging && grab.to !== index) setGrab({ ...grab, to: index })
                }}
                className={cn(
                  'group/item flex items-center gap-2 rounded-control border border-border bg-surface p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  held && 'border-accent opacity-80 shadow-overlay forced-colors:border-[Highlight] forced-colors:outline-2 forced-colors:outline-[Highlight]',
                )}
              >
                {/* Only the handle drags (the browser picks the drag source on mousedown), so text and inputs in the row stay selectable. */}
                <span
                  aria-hidden="true"
                  draggable
                  onPointerDown={(e) => startTouch(e, item, index)}
                  onDragStart={(e: DragEvent<HTMLSpanElement>) => {
                    // Android can start a native drag on a long press: the pointer handlers have it already.
                    if (touch.current) return e.preventDefault()
                    e.dataTransfer.setData('text/plain', item.id)
                    e.dataTransfer.effectAllowed = 'move'
                    const row = e.currentTarget.closest('li')
                    if (row) e.dataTransfer.setDragImage(row, e.nativeEvent.offsetX, e.nativeEvent.offsetY)
                    setGrab({ id: item.id, to: index, mode: 'pointer' })
                  }}
                  onDragEnd={() => {
                    // No drop on the list (Escape, dropped outside): put it back.
                    setGrab((g) => (g?.mode === 'pointer' ? null : g))
                  }}
                  className="flex shrink-0 cursor-grab touch-none self-stretch items-center text-fg-faint hover:text-fg-strong"
                >
                  <GripVertical className="size-4" />
                </span>
                <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
                {moveButtons && total > 1 && (
                  <span className="flex shrink-0 gap-1 opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 pointer-coarse:opacity-100 max-sm:opacity-100">
                    <IconButton data-move="up" size="xs" variant="ghost" aria-label={l.moveUp(itemLabel(item))} disabled={index === 0} onClick={() => step(item, index, -1)}>
                      <ArrowUp aria-hidden="true" />
                    </IconButton>
                    <IconButton data-move="down" size="xs" variant="ghost" aria-label={l.moveDown(itemLabel(item))} disabled={index === total - 1} onClick={() => step(item, index, 1)}>
                      <ArrowDown aria-hidden="true" />
                    </IconButton>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
