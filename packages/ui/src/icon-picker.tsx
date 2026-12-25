'use client'

import { icons as lucideIcons, type LucideIcon, type LucideProps } from 'lucide-react'
import { forwardRef, useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { Dialog } from './dialog'
import { useControlled } from './internal/use-controlled'
import { useFormEdit } from './field'
import { useLabels, type LabelsOf } from './labels'
import { SearchInput } from './search-input'
import { LINKEDIN_PATH } from './social/linkedin'
import { cn } from './utils'

/** A custom catalogue entry: any icon element (logos, images), not just lucide. */
export interface IconPickerOption {
  value: string
  label: string
  icon: ReactNode
  /** Other texts the search matches, e.g. `"twitter"` for X. */
  keywords?: string[]
}

export interface IconPickerProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'iconPicker'>
  /** Selected icon name (a key of `icons`, e.g. `"Camera"`, or an `options` value). */
  value?: string | null
  onValueChange?: (name: string) => void
  /** Icon catalogue to search; default all lucide icons plus simple-icons brands (keys `siGithub`, `siLinkedin`, …). */
  icons?: Record<string, LucideIcon>
  /** Custom catalogue with labels, keywords and any icon element; replaces `icons`. */
  options?: IconPickerOption[]
  /** Show each icon's label under it (default `false`). */
  showLabels?: boolean
  /** Element that opens the picker. Default: a secondary Button with the current icon. `null`: no trigger (drive `open` yourself). */
  trigger?: ReactElement | null
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
  /**
   * @deprecated Use `labels.trigger`.
   */
  triggerLabel?: string
  /**
   * @deprecated Use `labels.search`.
   */
  searchLabel?: string
  /**
   * @deprecated Use `labels.placeholder`.
   */
  searchPlaceholder?: string
  emptyText?: ReactNode
  /** Max icons rendered at once; search narrows the rest. */
  limit?: number
  /** Hint shown when more icons match than `limit`. */
  moreText?: (shown: number, total: number) => ReactNode
  /** Extra actions below the grid, e.g. "No icon". */
  children?: ReactNode
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** A filled 24x24 brand glyph shaped like a lucide icon, so both fit one catalogue. */
function brandIcon(path: string, title: string): LucideIcon {
  const Icon = forwardRef<SVGSVGElement, LucideProps>(
    ({ size = 24, color = 'currentColor', strokeWidth: _s, absoluteStrokeWidth: _a, ...props }, ref) => (
      <svg ref={ref} viewBox="0 0 24 24" width={size} height={size} fill={color} {...props}>
        <path d={path} />
      </svg>
    ),
  )
  Icon.displayName = title
  return Icon
}

interface Brands {
  icons: Record<string, LucideIcon>
  titles: Record<string, string>
}

// simple-icons is ~5 MB, so it is fetched once, on first need, as its own chunk.
let brands: Promise<Brands> | undefined
const loadBrands = () =>
  (brands ??= import('simple-icons').then((si) => {
    // The namespace also holds `default`; only the `si*` exports are icons.
    const all = Object.entries(si as unknown as Record<string, { title: string; path: string }>).filter(([name]) => name.startsWith('si'))
    all.push(['siLinkedin', { title: 'LinkedIn', path: LINKEDIN_PATH }]) // removed from simple-icons at LinkedIn's request
    const out: Brands = { icons: {}, titles: {} }
    for (const [name, { title, path }] of all) {
      out.icons[name] = brandIcon(path, title)
      out.titles[name] = title
    }
    return out
  }))

/** Dialog with a searchable grid of lucide icons and brand logos. Picking an icon calls `onValueChange` and closes. */
export function IconPicker({
  value = null,
  onValueChange: onValueChangeProp,
  icons: iconsProp,
  options,
  showLabels = false,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  triggerLabel,
  searchLabel,
  searchPlaceholder,
  labels: labelOverrides,
  emptyText,
  limit = 96,
  moreText,
  children,
}: IconPickerProps) {
  const onValueChange = useFormEdit(undefined, onValueChangeProp)
  const l = useLabels('iconPicker', labelOverrides, { trigger: triggerLabel, search: searchLabel, placeholder: searchPlaceholder })
  const [isOpen, setOpenRaw] = useControlled(open, defaultOpen, onOpenChange)
  const [query, setQuery] = useState('')
  const setOpen = (next: boolean) => {
    if (next) setQuery('')
    setOpenRaw(next)
  }

  // Brands join only the default catalogue; load them when the dialog opens or a brand is selected.
  const [brandSet, setBrandSet] = useState<Brands>()
  const wantBrands = !iconsProp && !options && (isOpen || !!value?.startsWith('si'))
  useEffect(() => {
    if (wantBrands) void loadBrands().then(setBrandSet)
  }, [wantBrands])
  const icons = useMemo<Record<string, LucideIcon>>(
    () => iconsProp ?? (brandSet ? { ...lucideIcons, ...brandSet.icons } : lucideIcons),
    [iconsProp, brandSet],
  )
  const label = (name: string) => brandSet?.titles[name] ?? name

  const q = normalize(query)
  // ponytail: substring scan over ~5700 names per keystroke, fine; add an index if it ever lags.
  const catalogue: IconPickerOption[] =
    options ??
    Object.entries(icons).map(([name, Icon]) => ({ value: name, label: label(name), icon: <Icon aria-hidden="true" className="size-5" /> }))
  const matches = catalogue.filter((o) => [o.value, o.label, ...(o.keywords ?? [])].some((t) => normalize(t).includes(q)))
  const shown = matches.slice(0, limit)
  const Current = !options && value ? icons[value] : undefined
  const current = Current ? <Current aria-hidden="true" className="size-4" /> : options?.find((o) => o.value === value)?.icon

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setOpen}
      title={title ?? l.title}
      trigger={
        trigger === undefined ? (
          <Button variant="secondary">
            {current && (
              <span aria-hidden="true" className="flex size-4 items-center justify-center">
                {current}
              </span>
            )}
            {l.trigger}
          </Button>
        ) : (
          (trigger ?? undefined)
        )
      }
    >
      <SearchInput aria-label={l.search} placeholder={l.placeholder} value={query} onValueChange={setQuery} />
      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-fg-muted">{emptyText ?? l.empty}</p>
      ) : (
        <div className="grid max-h-[50vh] grid-cols-4 gap-2 overflow-y-auto p-0.5 sm:grid-cols-6">
          {shown.map((o) => {
            const selected = o.value === value
            return (
              <button
                key={o.value}
                type="button"
                aria-label={o.label}
                aria-pressed={selected}
                title={o.label}
                onClick={() => {
                  onValueChange(o.value)
                  setOpen(false)
                }}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-control border transition-colors duration-(--t1-duration) ease-t1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  showLabels ? 'px-1 py-2.5' : 'aspect-square',
                  selected
                    ? 'border-accent bg-accent-soft text-fg-accent'
                    : 'border-border text-fg hover:border-border-strong hover:bg-surface-hover hover:text-fg-strong',
                )}
              >
                {o.icon}
                {showLabels && (
                  <span aria-hidden="true" className="w-full truncate text-xs leading-none">
                    {o.label}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
      {matches.length > shown.length && (
        <p className="text-xs text-fg-muted" aria-live="polite">
          {(moreText ?? l.more)(shown.length, matches.length)}
        </p>
      )}
      {children}
    </Dialog>
  )
}
