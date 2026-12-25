'use client'

import { Search } from 'lucide-react'
import { useEffect, useId, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'
import { Dialog } from './dialog'
import { isComposing } from './internal/is-composing'
import { useControlled } from './internal/use-controlled'
import { cn } from './utils'
import { useLabels } from './labels'

interface CommandItemBase {
  id: string
  label: string
  /** Heading the item is listed under. Items without a group come first. */
  group?: string
  icon?: ReactNode
  /** Extra search terms that are not in the label. */
  keywords?: string[]
  /** Display-only hint, e.g. "G D". */
  shortcut?: string
}

/**
 * With `href` the item is a real link: Cmd/Ctrl-click, middle-click and Cmd/Ctrl+Enter open it in a new tab.
 * A plain click or Enter runs `onSelect` (your router's navigate) or, without one, follows the link.
 */
export type CommandItem = CommandItemBase & ({ onSelect: () => void; href?: string } | { href: string; onSelect?: () => void })

export interface CommandPaletteLabels {
  title: string
  placeholder: string
  empty: string
  /** Text of `CommandPaletteTrigger`. */
  trigger: string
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

export interface CommandPaletteTriggerProps extends Omit<ButtonProps, 'children' | 'type'> {
  /** Key of the shortcut shown in the hint; match `CommandPalette`'s `shortcut`. Default `K`. */
  shortcutKey?: string
  labels?: Partial<CommandPaletteLabels>
}

/**
 * Search-box looking button that opens the palette (`onClick={() => setOpen(true)}`), with the Cmd/Ctrl+K hint.
 * The hint is hidden below `sm`, where there is no keyboard to press it.
 */
export function CommandPaletteTrigger({ shortcutKey = 'K', labels, className, ...props }: CommandPaletteTriggerProps) {
  const l = useLabels('commandPalette', labels)
  const hint = useShortcutLabel(shortcutKey.toUpperCase())
  return (
    <Button
      variant="secondary"
      size="sm"
      {...props}
      type="button"
      aria-keyshortcuts={`Control+${shortcutKey.toUpperCase()} Meta+${shortcutKey.toUpperCase()}`}
      className={cn('justify-start gap-2 font-normal text-fg-muted', className)}
    >
      <Search aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-start">{l.trigger}</span>
      <kbd translate="no" className="hidden shrink-0 rounded-chip border border-border px-1.5 text-xs sm:inline">
        {hint}
      </kbd>
    </Button>
  )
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
      // Handled already, e.g. Cmd+K for a link in a rich-text editor.
      if (e.defaultPrevented) return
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
  // Every word must match somewhere in label, group or keywords: "add org" finds "Add a new organisation".
  const words = q.split(/\s+/).filter(Boolean)
  const shown = items.filter((i) => {
    const hay = [i.label, i.group, ...(i.keywords ?? [])].join(' ').toLowerCase()
    return words.every((w) => hay.includes(w))
  })
  // Ungrouped first, then groups in first-seen order; arrow keys follow this visual order.
  const groups = [...new Set(shown.map((i) => i.group ?? ''))].sort((a, b) => Number(!!a) - Number(!!b))
  const flat = groups.flatMap((g) => shown.filter((i) => (i.group ?? '') === g))
  const current = flat[Math.min(active, flat.length - 1)]

  function run(item: CommandItem) {
    onClose()
    if (item.onSelect) item.onSelect()
    else if (item.href) window.location.assign(item.href)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!flat.length) return
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (move) {
      e.preventDefault()
      const next = (flat.indexOf(current!) + move + flat.length) % flat.length
      setActive(next)
      // The focus stays in the search field, so the browser does not scroll the list by itself. (jsdom has no scrollIntoView.)
      document.getElementById(`${id}-${flat[next]!.id}`)?.scrollIntoView?.({ block: 'nearest' })
    } else if (e.key === 'Enter' && current && !isComposing(e)) {
      e.preventDefault()
      // Cmd/Ctrl+Enter: new tab, like Cmd/Ctrl-click; the palette stays open for the next one.
      if (current.href && (e.metaKey || e.ctrlKey)) window.open(current.href, '_blank', 'noopener')
      else run(current)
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
              .map((i) => {
                const Tag = i.href ? 'a' : 'div'
                return (
                  <Tag
                    key={i.id}
                    id={`${id}-${i.id}`}
                    role="option"
                    aria-selected={i === current}
                    href={i.href}
                    // Focus stays in the search field (aria-activedescendant), also after a Ctrl-click that keeps the palette open.
                    tabIndex={-1}
                    onMouseDown={(e: MouseEvent) => e.preventDefault()}
                    onClick={(e: MouseEvent) => {
                      // Modified clicks on a link are the browser's (new tab, new window); middle-click never reaches onClick.
                      if (i.href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
                      e.preventDefault()
                      run(i)
                    }}
                    onMouseMove={() => setActive(flat.indexOf(i))}
                    className={cn(
                      'flex min-h-control-md cursor-pointer items-center gap-3 rounded-control px-2 text-sm text-fg',
                      i === current && 'bg-surface-2 text-fg-strong',
                    )}
                  >
                    {i.icon && <span aria-hidden="true" className="shrink-0 text-fg-muted [&_svg]:size-4">{i.icon}</span>}
                    <span className="min-w-0 flex-1 truncate">{i.label}</span>
                    {i.shortcut && <kbd translate="no" className="shrink-0 rounded-chip border border-border px-1.5 text-xs text-fg-muted">{i.shortcut}</kbd>}
                  </Tag>
                )
              })}
          </div>
        ))}
        <p role="status" className={cn('px-2 py-6 text-center text-sm text-fg-muted', flat.length && 'hidden')}>
          {flat.length ? '' : empty}
        </p>
      </div>
    </div>
  )
}
