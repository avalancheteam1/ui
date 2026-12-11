'use client'

import { Search } from 'lucide-react'
import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Dialog } from './dialog'
import { isComposing } from './internal/is-composing'
import { useControlled } from './internal/use-controlled'
import { cn } from './utils'
import { useLabels } from './labels'

export interface CommandItem {
  id: string
  label: string
  /** Heading the item is listed under. Items without a group come first. */
  group?: string
  icon?: ReactNode
  /** Extra search terms that are not in the label. */
  keywords?: string[]
  /** Display-only hint, e.g. "G D". */
  shortcut?: string
  onSelect: () => void
}

export interface CommandPaletteLabels {
  title: string
  placeholder: string
  empty: string
}


const subscribe = () => () => {}

/** "⌘K" on Apple platforms, "Ctrl K" elsewhere. Renders "Ctrl K" on the server and first paint, so hydration matches. */
export function useShortcutLabel(key = 'K') {
  const apple = useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  )
  return apple ? `⌘${key}` : `Ctrl ${key}`
}

export interface CommandPaletteProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  items: CommandItem[]
  /** Key that opens the palette together with Cmd/Ctrl. Default `k`; `false` disables the global shortcut. */
  shortcut?: string | false
  placeholder?: string
  labels?: Partial<CommandPaletteLabels>
}

/** Cmd/Ctrl+K dialog to search and run commands. Arrow keys move, Enter runs, Escape closes. */
export function CommandPalette({ open: openProp, onOpenChange, items, shortcut = 'k', placeholder, labels }: CommandPaletteProps) {
  const [open, setOpen] = useControlled(openProp, false, onOpenChange)
  const l = useLabels('commandPalette', labels)

  useEffect(() => {
    if (shortcut === false) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === shortcut.toLowerCase()) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return (
    <Dialog open={open} onOpenChange={setOpen} title={l.title} hideCloseButton className="top-[20%] -translate-y-0 p-4">
      <Palette items={items} placeholder={placeholder ?? l.placeholder} empty={l.empty} onClose={() => setOpen(false)} />
    </Dialog>
  )
}

function Palette({ items, placeholder, empty, onClose }: { items: CommandItem[]; placeholder: string; empty: string; onClose: () => void }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const q = query.trim().toLowerCase()
  const shown = items.filter((i) => !q || [i.label, i.group, ...(i.keywords ?? [])].join(' ').toLowerCase().includes(q))
  // Ungrouped first, then groups in first-seen order; arrow keys follow this visual order.
  const groups = [...new Set(shown.map((i) => i.group ?? ''))].sort((a, b) => Number(!!a) - Number(!!b))
  const flat = groups.flatMap((g) => shown.filter((i) => (i.group ?? '') === g))
  const current = flat[Math.min(active, flat.length - 1)]

  function run(item: CommandItem) {
    onClose()
    item.onSelect()
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!flat.length) return
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (move) {
      e.preventDefault()
      setActive((flat.indexOf(current!) + move + flat.length) % flat.length)
    } else if (e.key === 'Enter' && current && !isComposing(e)) {
      e.preventDefault()
      run(current)
    }
  }

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <Search aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={current ? `${id}-${current.id}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="h-control-md min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-muted"
        />
      </div>
      <div id={`${id}-list`} role="listbox" aria-label={placeholder} className="max-h-80 overflow-y-auto">
        {groups.map((g) => (
          <div key={g} role="group" aria-label={g || undefined}>
            {g && <div className="px-2 py-1.5 text-xs font-medium tracking-wide text-fg-muted uppercase">{g}</div>}
            {shown
              .filter((i) => (i.group ?? '') === g)
              .map((i) => (
                <div
                  key={i.id}
                  id={`${id}-${i.id}`}
                  role="option"
                  aria-selected={i === current}
                  onClick={() => run(i)}
                  onMouseMove={() => setActive(flat.indexOf(i))}
                  className={cn(
                    'flex min-h-control-md cursor-pointer items-center gap-3 rounded-control px-2 text-sm text-fg',
                    i === current && 'bg-surface-2 text-fg-strong',
                  )}
                >
                  {i.icon && <span aria-hidden="true" className="shrink-0 text-fg-muted [&_svg]:size-4">{i.icon}</span>}
                  <span className="min-w-0 flex-1 truncate">{i.label}</span>
                  {i.shortcut && <kbd className="shrink-0 rounded-chip border border-border px-1.5 text-xs text-fg-muted">{i.shortcut}</kbd>}
                </div>
              ))}
          </div>
        ))}
        <p role="status" className={cn('px-2 py-6 text-center text-sm text-fg-muted', flat.length && 'hidden')}>
          {flat.length ? '' : empty}
        </p>
      </div>
    </div>
  )
}
