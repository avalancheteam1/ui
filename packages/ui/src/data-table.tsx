'use client'

import { ChevronDown, ChevronRight, ChevronsUpDown, ChevronUp, Columns3 } from 'lucide-react'
import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Checkbox } from './checkbox'
import { IconButton } from './icon-button'
import { CollapseToggle } from './collapse-toggle'
import { numberFormat } from './internal/number-format'
import { useControlled } from './internal/use-controlled'
import { useLabels, useLocale, type Team1Labels } from './labels'
import { AppLink } from './link-provider'
import { SelectionBar } from './list-state'
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from './menu'
import { Button } from './button'
import { Pagination, type PaginationLabels } from './pagination'
import { SearchInput } from './search-input'
import { Select } from './select'
import { Skeleton } from './skeleton'
import { Tooltip } from './tooltip'
import { cn, isRtl } from './utils'

export interface Column<T> {
  key: string
  label: ReactNode
  sortable?: boolean
  /** Direction of the first click on this header (default `'asc'`), e.g. `'desc'` for counts. */
  firstSortDir?: 'asc' | 'desc'
  /** Value to sort by when `item[key]` is not it (derived values, codes shown as names). */
  sortValue?: (item: T) => string | number | null | undefined
  /** Text the search box matches against when `item[key]` is not it. */
  searchValue?: (item: T) => string
  render?: (item: T) => ReactNode
  className?: string
  /** `false` keeps the column out of the columns menu. Columns without a plain-text label are never hideable. */
  hideable?: boolean
  /** Start hidden; viewers can switch it on from the columns menu. */
  defaultHidden?: boolean
  /** `false` removes the drag handle on this column's right edge. */
  resizable?: boolean
  /** Hides the column below this breakpoint (`sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px). Keep what it shows reachable on small screens, e.g. in `renderExpanded`. */
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
  /** Smallest width in px. Text columns keep it in a `fixed` table (the table scrolls sideways instead of squeezing them to "t…"). */
  minWidth?: number
}

export interface Sort {
  key: string
  dir: 'asc' | 'desc'
}

/** Strings of the table; `count` is the row count above the table, e.g. `(n) => \`${n} members\``. */
export type DataTableLabels = Team1Labels['dataTable']

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  /** Stable row key; defaults to the index in `data`. Needed for `selectable` across re-sorts. */
  rowKey?: (item: T) => string
  /** Sort state. Pass it (with `onSortChange`) to control it; `null` means unsorted. */
  sort?: Sort | null
  defaultSort?: Sort | null
  onSortChange?: (sort: Sort) => void
  /** Search text. Pass it (with `onSearchChange`) to control it. */
  search?: string
  defaultSearch?: string
  onSearchChange?: (search: string) => void
  /** Show the search box (default true). */
  searchable?: boolean
  /** Current page, 1-based. Pass it (with `onPageChange`) to control it. */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Rows per page. Without it every row is shown and there is no pagination. Pass it (with `onPageSizeChange`) to control it. */
  pageSize?: number
  defaultPageSize?: number
  onPageSizeChange?: (pageSize: number) => void
  /** Choices for a "Rows per page" select next to the pagination. Changing it goes back to page 1. */
  pageSizeOptions?: number[]
  /** Pause in ms before `onSearchChange` fires while typing in `manual` mode (default 300). */
  searchDelay?: number
  /** Show only the first N rows plus a "Show N more" toggle (no pagination). Sorting and search still cover every row. */
  collapseAfter?: number
  /**
   * Server-side mode: `data` is already sorted, filtered and sliced by the caller, so the table
   * only renders it. Pair with `totalRows` for the page count.
   */
  manual?: boolean
  /** Total rows across all pages (manual mode). */
  totalRows?: number
  /** Row checkboxes plus a select-all-on-this-page header checkbox. Shift-click selects a range. */
  selectable?: boolean
  /** Selected row keys. Pass it (with `onSelectedChange`) to control it. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** Accessible name of a row checkbox (default `Select <first text or number cell>`, else `Select row N`). */
  rowLabel?: (item: T, index: number) => string
  /** Actions for the selected rows, shown in a SelectionBar ("N selected", actions, Clear) while rows are selected. */
  selectionActions?: (selected: string[], clear: () => void) => ReactNode
  /** Where the selection bar goes: floating (default) sits below the table and sticks to the viewport bottom while the table runs past it; inline never sticks. */
  selectionBar?: 'floating' | 'inline'
  /** Show the row count above the table (default true). Counts `totalRows` in manual mode, else matching rows; word it with `labels.count`. */
  showCount?: boolean
  /**
   * Remembers column widths and shown/hidden columns per viewer in localStorage under this key.
   * Without it the layout lasts until unmount. `"auto"` derives the key from the page path plus
   * a short hash of the column keys (resolved after mount, so SSR renders the default layout).
   */
  layoutKey?: string
  onRowClick?: (item: T) => void
  /** Makes rows real links (open in new tab works): the first visible cell's content links to this URL, stretched over the row. Replaces `onRowClick` for those rows. */
  rowHref?: (item: T) => string | undefined
  /** Render the row link with your router's Link; default a plain `<a>`. */
  renderRowLink?: (item: T, props: { href: string; className: string; 'aria-label': string; 'data-row-link': ''; children: ReactNode }) => ReactElement
  rowClassName?: (item: T) => string | undefined
  /** Classes for the header row, e.g. a background for `stickyHeader`. */
  headerClassName?: string
  /** Tighter cell padding and smaller text, for dense tables and tables in dialogs. */
  compact?: boolean
  /**
   * Sticky header for a table inside a scrolling container you provide. Drops the built-in
   * horizontal scroll wrapper, which would trap the sticky positioning.
   */
  stickyHeader?: boolean
  /**
   * A detail row under a row: the content shown when it is expanded. Adds a chevron button column (`aria-expanded`,
   * `aria-controls`). Return `null` for a row that has no details (it gets no button).
   */
  renderExpanded?: (item: T) => ReactNode
  /** Keys of the expanded rows (see `rowKey`). */
  expandedRows?: string[]
  defaultExpandedRows?: string[]
  onExpandedRowsChange?: (keys: string[]) => void
  /** `table-fixed` layout: widths come from the column classNames (and `Column.minWidth`). Use when stacked tables must align. */
  fixed?: boolean
  /** Shown when there are no rows and no search is active. */
  empty?: ReactNode
  /** Replaces the built-in "No results for …" message when a search matches nothing; the "Clear search" button stays. */
  noResults?: ReactNode | ((query: string) => ReactNode)
  /** Shows a spinner instead of the empty state and marks the table busy. */
  loading?: boolean
  /** Override the English strings. */
  labels?: Partial<DataTableLabels>
  paginationLabels?: Partial<PaginationLabels>
  className?: string
}

/** Per-viewer column layout: widths in px and shown/hidden deviations from each column's default. */
interface Layout {
  widths?: Record<string, number>
  visibility?: Record<string, boolean>
}
const MIN_WIDTH = 48
const DEFAULT_WIDTH = 120
const layoutListeners = new Set<() => void>()
const subscribeLayout = (cb: () => void) => {
  layoutListeners.add(cb)
  return () => void layoutListeners.delete(cb)
}
function readLayout(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeLayout(key: string, layout: Layout) {
  try {
    if (!layout.widths && !layout.visibility) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(layout))
  } catch {
    // Storage blocked: the layout just won't persist.
  }
  layoutListeners.forEach((cb) => cb())
}
function parseLayout(raw: string | null): Layout {
  try {
    const layout: unknown = raw ? JSON.parse(raw) : null
    return layout && typeof layout === 'object' ? layout : {}
  } catch {
    return {}
  }
}

/** Layout in localStorage when `layoutKey` is set (synced across tables sharing it), else in component state. */
/** `pathname` + short stable hash of the column keys: two column sets on one path get different keys. */
export function autoLayoutKey(pathname: string, columnKeys: string[]) {
  let h = 5381
  for (const ch of columnKeys.join('|')) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0
  return `${pathname}:${h.toString(36)}`
}

function useLayout(layoutKey: string | undefined, columnKeys: string[]) {
  // Client only: the server snapshot is null, so window is never read during server render.
  const path = useSyncExternalStore(() => () => {}, () => (layoutKey === 'auto' ? window.location.pathname : null), () => null)
  const autoKey = path === null ? undefined : autoLayoutKey(path, columnKeys)
  const key = layoutKey === 'auto' ? autoKey : layoutKey
  const storageKey = key && `t1-table-layout:${key}`
  const [local, setLocal] = useState<Layout>({})
  const raw = useSyncExternalStore(subscribeLayout, () => (storageKey ? readLayout(storageKey) : null), () => null)
  const stored = useMemo(() => parseLayout(raw), [raw])
  return storageKey ? ([stored, (l: Layout) => writeLayout(storageKey, l)] as const) : ([local, setLocal] as const)
}

/**
 * Toggle one key in a selection. With `range` (shift-click) every key between the anchor and the
 * clicked one, in display order, takes the clicked key's new state, like a file manager.
 */
export function toggleSelection(order: string[], selected: string[], key: string, anchor: string | null, range: boolean) {
  const on = !selected.includes(key)
  const a = anchor === null ? -1 : order.indexOf(anchor)
  const b = order.indexOf(key)
  const keys = range && a !== -1 && b !== -1 ? order.slice(Math.min(a, b), Math.max(a, b) + 1) : [key]
  return on ? [...new Set([...selected, ...keys])] : selected.filter((k) => !keys.includes(k))
}

// One shared collator: localeCompare with options builds a new one per comparison.
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })

const cellValue = <T,>(item: T, key: string) => (item as Record<string, unknown>)[key]
const isHideable = <T,>(c: Column<T>) => c.hideable !== false && typeof c.label === 'string' && c.label.trim() !== ''

// Pads the 20px checkbox to a ~44px touch target without moving the layout.
// Keeps interactive content above a row link's stretched ::after.
const HIDE_BELOW = { sm: 'max-sm:hidden', md: 'max-md:hidden', lg: 'max-lg:hidden', xl: 'max-xl:hidden' }
// z-[1]: the checkbox and expand cells come before the row link in the DOM, so `relative` alone leaves them under its ::after.
// The row link itself is excluded: made relative, its ::after would be the size of the empty link, not the row.
const RAISE = '[&_:is(a,button,input,select,[role=checkbox]):not([data-row-link])]:relative [&_:is(a,button,input,select,[role=checkbox]):not([data-row-link])]:z-[1]'
const ROW_LINK = "after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
const HIT = "relative after:absolute after:-inset-3 after:content-['']"

const urlListeners = new Set<() => void>()
const subscribeUrl = (cb: () => void) => {
  urlListeners.add(cb)
  window.addEventListener('popstate', cb)
  return () => {
    urlListeners.delete(cb)
    window.removeEventListener('popstate', cb)
  }
}

/**
 * Sort, search and page kept in the URL query string (`?sort=name:asc&q=vienna&page=2`), with no router.
 * Spread the result into `<DataTable>`. Defaults (no sort, empty search, page 1) are left out of the URL.
 * `prefix` namespaces the params when a page has several tables.
 */
export function useTableUrlState({ prefix = '' }: { prefix?: string } = {}) {
  const query = useSyncExternalStore(subscribeUrl, () => window.location.search, () => '')
  const params = new URLSearchParams(query)
  const write = (name: string, value: string | undefined) => {
    const next = new URLSearchParams(window.location.search)
    if (value) next.set(prefix + name, value)
    else next.delete(prefix + name)
    const qs = next.toString()
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
    urlListeners.forEach((cb) => cb())
  }
  const rawSort = params.get(prefix + 'sort') ?? ''
  const at = rawSort.lastIndexOf(':')
  const dir = rawSort.slice(at + 1)
  const sort: Sort | null = at > 0 && (dir === 'asc' || dir === 'desc') ? { key: rawSort.slice(0, at), dir } : null
  const page = Math.max(1, Math.floor(Number(params.get(prefix + 'page'))) || 1)
  return {
    sort,
    onSortChange: (s: Sort) => write('sort', `${s.key}:${s.dir}`),
    search: params.get(prefix + 'q') ?? '',
    onSearchChange: (v: string) => write('q', v || undefined),
    page,
    onPageChange: (p: number) => write('page', p > 1 ? String(p) : undefined),
  }
}

/** Sortable, searchable, paginated table with resizable, hideable columns. Every piece of state works controlled or uncontrolled. */
export function DataTable<T extends object>({
  columns,
  data,
  rowKey,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  search: searchProp,
  defaultSearch = '',
  onSearchChange,
  searchable = true,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  pageSize: pageSizeProp,
  defaultPageSize,
  onPageSizeChange,
  pageSizeOptions,
  searchDelay = 300,
  collapseAfter,
  manual = false,
  totalRows,
  selectable,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  rowLabel,
  selectionActions,
  selectionBar = 'floating',
  showCount = true,
  layoutKey,
  onRowClick,
  rowHref,
  renderRowLink,
  rowClassName,
  headerClassName,
  compact,
  stickyHeader,
  fixed,
  renderExpanded,
  expandedRows: expandedRowsProp,
  defaultExpandedRows = [],
  onExpandedRowsChange,
  empty,
  noResults,
  loading,
  labels,
  paginationLabels,
  className,
}: DataTableProps<T>) {
  const t = useLabels('dataTable', labels)
  const headId = useId()
  const locale = useLocale()
  const [sort, setSort] = useControlled(sortProp, defaultSort, (s) => s && onSortChange?.(s))
  const [search, setSearch] = useControlled(searchProp, defaultSearch, onSearchChange)
  const [page, setPage] = useControlled(pageProp, defaultPage, onPageChange)
  const [pageSize, setPageSize] = useControlled<number | undefined>(pageSizeProp, defaultPageSize, (n) => n !== undefined && onPageSizeChange?.(n))
  // Manual mode: what is typed shows at once, `onSearchChange` follows after `searchDelay`.
  const [draft, setDraft] = useState<string | null>(null)
  const [focusWidth, setFocusWidth] = useState<{ key: string; width: number } | null>(null)
  const [rawSelected, setSelected] = useControlled(selectedProp, defaultSelected, onSelectedChange)
  const [openRows, setOpenRows] = useControlled(expandedRowsProp, defaultExpandedRows, onExpandedRowsChange)
  const [anchor, setAnchor] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [layout, setLayout] = useLayout(layoutKey, columns.map((c) => c.key))
  // Widths while a column is being dragged; committed to the layout on release.
  const [dragWidths, setDragWidths] = useState<Record<string, number> | null>(null)
  const widths = dragWidths ?? layout.widths
  const thRefs = useRef(new Map<string, HTMLTableCellElement>())

  const isShown = (c: Column<T>) => !isHideable(c) || (layout.visibility?.[c.key] ?? !c.defaultHidden)
  const visible = columns.filter(isShown)
  const hideable = columns.filter(isHideable)
  const sortCol = sort ? columns.find((c) => c.key === sort.key) : undefined

  const keyed = useMemo(() => data.map((item, i) => ({ item, key: rowKey ? rowKey(item) : String(i) })), [data, rowKey])

  // Rows that disappeared (deleted, refetched) drop out of the selection. Manual mode only has one page, so keep everything.
  const selected = useMemo(() => {
    if (manual) return rawSelected
    const keys = new Set(keyed.map((r) => r.key))
    return rawSelected.filter((k) => keys.has(k))
  }, [rawSelected, keyed, manual])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (manual || !needle) return keyed
    return keyed.filter(({ item }) =>
      columns.some((c) => (c.searchValue ? c.searchValue(item) : String(cellValue(item, c.key) ?? '')).toLowerCase().includes(needle)),
    )
  }, [keyed, columns, search, manual])

  const sorted = useMemo(() => {
    if (manual || !sort) return filtered
    const withValue = filtered.map((row) => ({ row, v: sortCol?.sortValue ? sortCol.sortValue(row.item) : cellValue(row.item, sort.key) }))
    withValue.sort((a, b) => {
      // Empty values last in both directions.
      const aEmpty = a.v === null || a.v === undefined || a.v === ''
      const bEmpty = b.v === null || b.v === undefined || b.v === ''
      if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1
      // Numbers compare numerically: a string compare would put 9 after 10.
      const cmp = typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : collator.compare(String(a.v), String(b.v))
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return withValue.map((x) => x.row)
  }, [filtered, sort, sortCol, manual])

  const total = manual ? (totalRows ?? data.length) : sorted.length
  const pageCount = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1
  const current = Math.min(Math.max(page, 1), pageCount)
  const paged = manual || !pageSize ? sorted : sorted.slice((current - 1) * pageSize, current * pageSize)
  // Rows were deleted or a link points past the end: go to the last page instead of showing "No data" on it.
  const pastEnd = manual && !loading && data.length === 0 && total > 0 && page > pageCount
  useEffect(() => {
    if (pastEnd) setPage(pageCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per page that turns out to be past the end
  }, [pastEnd, page, pageCount])
  const collapsible = collapseAfter !== undefined && paged.length > collapseAfter
  const rows = collapsible && !expanded ? paged.slice(0, collapseAfter) : paged

  function toggleSort(c: Column<T>) {
    const dir = sort?.key === c.key ? (sort.dir === 'asc' ? 'desc' : 'asc') : (c.firstSortDir ?? 'asc')
    setSort({ key: c.key, dir })
  }

  function changeSearch(value: string) {
    setSearch(value)
    if (current !== 1) setPage(1)
  }

  const pageKeys = rows.map((r) => r.key)
  const selectedOnPage = pageKeys.filter((k) => selected.includes(k)).length
  const allSelected = pageKeys.length > 0 && selectedOnPage === pageKeys.length
  const clearSelection = () => {
    setSelected([])
    setAnchor(null)
  }

  function toggleAll() {
    setSelected(allSelected ? selected.filter((k) => !pageKeys.includes(k)) : [...selected, ...pageKeys.filter((k) => !selected.includes(k))])
  }

  function clickRowCheckbox(event: MouseEvent, key: string) {
    event.stopPropagation()
    setSelected(toggleSelection(pageKeys, selected, key, anchor, event.shiftKey))
    setAnchor(key)
  }

  /** A click inside a cell's own button, link, input or menu belongs to that control, not to the row. */
  function clickStartedInControl(event: MouseEvent<HTMLTableRowElement>) {
    // Events bubble through portals along the React tree: anything outside this row belongs to a popup opened from a cell.
    if (!event.currentTarget.contains(event.target as Node)) return true
    const hit = (event.target as Element).closest?.('a, button, input, select, textarea, label, summary, [contenteditable], [role=button], [role=menuitem], [role=checkbox], [role=switch], [role=link], [role=tab], [role=option], [role=radio], [data-no-row-click]')
    return !!hit && event.currentTarget.contains(hit) && hit !== event.currentTarget
  }

  function onRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, item: T) {
    // Only the row itself: Enter on a link or button inside the row keeps its own action.
    if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onRowClick?.(item)
    }
  }

  // The first resize freezes every visible column at its rendered width (the table switches to fixed layout).
  // Columns hidden by a responsive class measure 0: leave those unset so they size themselves.
  function measure() {
    const base: Record<string, number> = {}
    for (const c of visible) {
      const w = widths?.[c.key] ?? thRefs.current.get(c.key)?.offsetWidth
      if (w) base[c.key] = w
    }
    return base
  }

  function resizeByKey(event: KeyboardEvent<HTMLSpanElement>, key: string) {
    const grow = isRtl(event.currentTarget) ? 'ArrowLeft' : 'ArrowRight'
    const step = event.key === grow ? 16 : (event.key === 'ArrowLeft' || event.key === 'ArrowRight') ? -16 : 0
    if (!step) return
    event.preventDefault()
    const base = measure()
    setLayout({ ...layout, widths: { ...base, [key]: Math.max(MIN_WIDTH, (base[key] ?? MIN_WIDTH) + step) } })
  }

  function startResize(event: ReactPointerEvent<HTMLSpanElement>, key: string) {
    event.preventDefault()
    const el = event.currentTarget
    el.setPointerCapture(event.pointerId)
    const base = measure()
    const startX = event.clientX
    const sign = isRtl(el) ? -1 : 1
    const startW = base[key] ?? MIN_WIDTH
    // Set on the first move: a plain click on the edge must not freeze the widths.
    let latest: Record<string, number> | null = null
    const onMove = (ev: PointerEvent) => {
      latest = { ...base, [key]: Math.max(MIN_WIDTH, Math.round(startW + sign * (ev.clientX - startX))) }
      setDragWidths(latest)
    }
    // lostpointercapture fires after pointerup and pointercancel (a touch turning into a scroll).
    const onEnd = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('lostpointercapture', onEnd)
      if (latest) setLayout({ ...layout, widths: latest })
      setDragWidths(null)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('lostpointercapture', onEnd)
  }

  function toggleShown(c: Column<T>) {
    // Store only deviations from the column's default, so a later default change still applies.
    const { [c.key]: _previous, ...rest } = layout.visibility ?? {}
    const visibility = isShown(c) === !c.defaultHidden ? { ...rest, [c.key]: !isShown(c) } : rest
    setLayout({ ...layout, visibility: Object.keys(visibility).length ? visibility : undefined })
  }

  const fmt = numberFormat(locale)
  const from = (current - 1) * (pageSize ?? 0) + 1
  const rangeShown = pageSize !== undefined && total > 0
  const countShown = showCount && total > 0
  const searching = search.trim() !== ''
  const skeletonRows = loading && rows.length === 0
  const defaultRowLabel = (item: T, index: number) => {
    const v = visible.map((c) => cellValue(item, c.key)).find((x) => (typeof x === 'string' && x.trim() !== '') || typeof x === 'number')
    return v === undefined ? t.selectRowN(index + 1) : t.selectRow(String(v))
  }
  // The row's own name (first text cell), for the expand button.
  function rowName(item: T, index: number) {
    const v = visible.map((c) => cellValue(item, c.key)).find((x) => (typeof x === 'string' && x.trim() !== '') || typeof x === 'number')
    return v === undefined ? t.rowN(index + 1) : String(v)
  }
  const labelRow = rowLabel ?? defaultRowLabel
  const showToolbar = searchable || countShown
  // Trailing column: holds the columns menu and, once widths are fixed, soaks up the slack so dragging tracks the pointer.
  const trailing = hideable.length > 0 || !!widths
  const visibleHideable = hideable.filter(isShown).length
  const cellPad = compact ? 'px-3 py-2' : 'px-4 py-3'
  const expandable = !!renderExpanded
  const columnCount = (selectable ? 1 : 0) + (expandable ? 1 : 0) + visible.length + (trailing ? 1 : 0)
  // Columns with a `minWidth` keep it: the cell asks for it and the table never gets narrower than all of them together.
  const minTotal = visible.reduce((sum, c) => sum + (c.minWidth ?? 0), 0) + (selectable ? 40 : 0) + (expandable ? 40 : 0)
  const tableWidth = widths ? visible.reduce((sum, c) => sum + (widths[c.key] ?? DEFAULT_WIDTH), 0) + (selectable ? 40 : 0) + 44 : undefined

  return (
    <div aria-busy={loading || undefined} className={cn('flex w-full min-w-0 flex-col gap-3', className)}>
      {skeletonRows && (
        <span role="status" className="sr-only">
          {t.loading}
        </span>
      )}
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <SearchInput
              aria-label={t.search}
              placeholder={`${t.search}…`}
              labels={{ clear: t.clearSearch }}
              value={manual ? (draft ?? search) : search}
              onValueChange={manual ? setDraft : changeSearch}
              onSearch={
                manual
                  ? (v) => {
                      changeSearch(v)
                      setDraft(null)
                    }
                  : undefined
              }
              searchDelay={searchDelay}
              className="max-w-xs"
            />
          )}
          {(rangeShown || countShown) && (
            <p className="ms-auto text-sm text-fg-muted tabular-nums">
              {rangeShown ? t.range(fmt.format(from), fmt.format(Math.min(current * (pageSize ?? 0), total)), fmt.format(total)) : t.count(total)}
            </p>
          )}
        </div>
      )}
      <div
        className={cn(
          'relative rounded-card border border-border bg-surface',
          !stickyHeader && 'overflow-x-auto',
          loading && rows.length > 0 && 'opacity-60',
        )}
      >
        <table
          className={cn('w-full border-collapse', (fixed || widths) && 'table-fixed')}
          style={tableWidth ? { width: tableWidth, minWidth: '100%' } : minTotal > (selectable ? 40 : 0) + (expandable ? 40 : 0) ? { minWidth: `max(100%, ${minTotal}px)` } : undefined}
        >
          <thead className={stickyHeader ? 'sticky top-0 z-(--t1-z-sticky)' : undefined}>
            <tr className={cn('border-b border-border', stickyHeader && 'bg-surface', headerClassName)}>
              {selectable && (
                <th scope="col" className={cn('w-10', cellPad)}>
                  <Checkbox
                    aria-label={t.selectAll}
                    className={HIT}
                    checked={allSelected}
                    indeterminate={selectedOnPage > 0 && !allSelected}
                    onCheckedChange={toggleAll}
                  />
                </th>
              )}
              {expandable && (
                <th scope="col" className={cn('w-10', cellPad)}>
                  <span className="sr-only">{t.details}</span>
                </th>
              )}
              {visible.map((c, i) => (
                <th
                  key={c.key}
                  scope="col"
                  // The name is the label alone, not the resize handle inside the cell.
                  aria-labelledby={`${headId}-${i}`}
                  ref={(el) => {
                    if (el) thRefs.current.set(c.key, el)
                    else thRefs.current.delete(c.key)
                  }}
                  style={widths?.[c.key] ? { width: widths[c.key] } : c.minWidth ? { minWidth: c.minWidth, ...(fixed ? { width: c.minWidth } : null) } : undefined}
                  aria-sort={c.sortable && sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn(
                    'group/th relative text-start text-xs font-medium tracking-wider text-fg-muted uppercase',
                    cellPad,
                    c.hideBelow && HIDE_BELOW[c.hideBelow],
                    c.className,
                    // A dragged width beats any max-w-* cap from the column's own classes.
                    widths && 'max-w-none',
                  )}
                >
                  <span id={`${headId}-${i}`}>
                  {c.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-chip font-medium tracking-wider uppercase transition-colors select-none hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      {c.label}
                      {sort?.key !== c.key ? (
                        <ChevronsUpDown aria-hidden="true" className="size-3.5 opacity-50" />
                      ) : sort.dir === 'asc' ? (
                        <ChevronUp aria-hidden="true" className="size-3.5" />
                      ) : (
                        <ChevronDown aria-hidden="true" className="size-3.5" />
                      )}
                    </button>
                  ) : (
                    c.label
                  )}
                  </span>
                  {c.resizable !== false && (
                    // Wide hit area straddling the column edge; the divider lights up on hover.
                    <span
                      role="separator"
                      tabIndex={0}
                      aria-orientation="vertical"
                      aria-label={t.resizeColumn(typeof c.label === 'string' ? c.label : c.key)}
                      // A focusable separator must always expose a value (axe aria-required-attr). Until it is
                      // focused or resized the real width is unknown at render; onFocus swaps in the measured one.
                      aria-valuenow={widths?.[c.key] ?? (focusWidth?.key === c.key ? focusWidth.width : DEFAULT_WIDTH)}
                      aria-valuemin={MIN_WIDTH}
                      data-resize-handle=""
                      onFocus={() => setFocusWidth({ key: c.key, width: thRefs.current.get(c.key)?.offsetWidth ?? DEFAULT_WIDTH })}
                      onKeyDown={(e) => resizeByKey(e, c.key)}
                      onPointerDown={(e) => startResize(e, c.key)}
                      // The last column has no neighbour to straddle into: the overhang would add a scrollbar.
                      className={cn(
                        'group/grip absolute top-0 z-[2] flex h-full w-3 cursor-col-resize touch-none justify-center select-none pointer-coarse:w-5',
                        i === visible.length - 1 && !trailing ? 'end-0' : '-end-1.5 pointer-coarse:-end-2.5',
                      )}
                    >
                      <span className="my-auto h-1/2 w-px bg-border transition-[height,width,background-color] group-hover/th:bg-border-strong group-hover/grip:h-full group-hover/grip:w-0.5 group-hover/grip:bg-accent group-active/grip:h-full group-active/grip:w-0.5 group-active/grip:bg-accent" />
                    </span>
                  )}
                </th>
              ))}
              {trailing && (
                // Pinned to the right edge so the menu stays reachable on horizontally scrolled (mobile) tables.
                <th scope="col" className={cn('sticky end-0 z-[1] w-11 bg-surface px-1 text-end normal-case tracking-normal', compact ? 'py-1' : 'py-2')}>
                  {hideable.length > 0 && (
                    <Menu>
                      <Tooltip content={t.columns}>
                        <MenuTrigger
                          aria-label={t.columns}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-control text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-focus"
                        >
                          <Columns3 aria-hidden="true" className="size-4" />
                        </MenuTrigger>
                      </Tooltip>
                      <MenuContent align="end">
                        {hideable.map((c) => {
                          const shown = isShown(c)
                          return (
                            <MenuCheckboxItem
                              key={c.key}
                              checked={shown}
                              // Keep at least one column visible.
                              disabled={shown && visibleHideable <= 1}
                              onCheckedChange={() => toggleShown(c)}
                            >
                              {c.label}
                            </MenuCheckboxItem>
                          )
                        })}
                        <MenuSeparator />
                        <MenuItem disabled={!layout.widths && !layout.visibility} onClick={() => setLayout({})}>
                          {t.resetColumns}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  )}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {skeletonRows &&
              Array.from({ length: pageSize ?? 5 }, (_, r) => (
                <tr key={r} className="border-b border-border last:border-b-0">
                  {selectable && <td className={cn('w-10', cellPad)} />}
                  {expandable && <td className={cn('w-10', cellPad)} />}
                  {visible.map((c) => (
                    <td key={c.key} className={cn(cellPad, c.hideBelow && HIDE_BELOW[c.hideBelow])}>
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                  {trailing && <td />}
                </tr>
              ))}
            {rows.map(({ item, key }, i) => {
              const href = rowHref?.(item)
              const clickable = !!onRowClick && !href
              const details = renderExpanded?.(item)
              const hasDetails = details !== null && details !== undefined && details !== false
              const open = hasDetails && openRows.includes(key)
              const detailsId = `${headId}-details-${i}`
              return (
                <Fragment key={key}>
                <tr
                  onClick={clickable ? (e) => !clickStartedInControl(e) && onRowClick(item) : undefined}
                  // Clickable rows are keyboard-reachable: Enter and Space activate.
                  tabIndex={clickable ? 0 : undefined}
                  onKeyDown={clickable ? (e) => onRowKeyDown(e, item) : undefined}
                  className={cn(
                    'border-b border-border last:border-b-0',
                    href && 'relative',
                    (clickable || href) && 'transition-colors hover:bg-surface-hover',
                    clickable && 'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    // Selected rows are tinted; the checked checkbox is the cue that does not depend on colour.
                    selected.includes(key) && 'bg-accent-soft forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight]',
                    rowClassName?.(item),
                  )}
                >
                  {selectable && (
                    <td className={cn('w-10', cellPad, href && RAISE)}>
                      <Checkbox
                        aria-label={labelRow(item, i)}
                        className={HIT}
                        checked={selected.includes(key)}
                        // onClick (not onCheckedChange) to see shiftKey; preventDefault on mousedown stops shift from selecting text.
                        onMouseDown={(e) => e.shiftKey && e.preventDefault()}
                        onClick={(e) => clickRowCheckbox(e, key)}
                      />
                    </td>
                  )}
                  {expandable && (
                    <td className={cn('w-10', cellPad, href && RAISE)}>
                      {hasDetails && (
                        <IconButton
                          variant="ghost"
                          size="sm"
                          aria-label={open ? t.collapseRow(rowName(item, i)) : t.expandRow(rowName(item, i))}
                          aria-expanded={open}
                          aria-controls={detailsId}
                          onClick={(e) => {
                            e.stopPropagation()
                            setOpenRows(open ? openRows.filter((k) => k !== key) : [...openRows, key])
                          }}
                        >
                          <ChevronRight aria-hidden="true" className={cn('transition-transform duration-(--t1-duration) ease-t1 motion-reduce:transition-none rtl:-scale-x-100', open && 'rotate-90 rtl:-rotate-90')} />
                        </IconButton>
                      )}
                    </td>
                  )}
                  {visible.map((c, ci) => {
                    const content = c.render ? c.render(item) : (cellValue(item, c.key) as ReactNode)
                    const linkProps = { href: href ?? '', className: ROW_LINK, 'aria-label': rowName(item, i), 'data-row-link': '' as const, children: null as ReactNode }
                    return (
                      <td
                        key={c.key}
                        style={c.minWidth && !widths ? { minWidth: c.minWidth } : undefined}
                        className={cn(cellPad, compact ? 'text-xs' : 'text-sm', 'text-fg', c.hideBelow && HIDE_BELOW[c.hideBelow], c.className, widths && 'max-w-none overflow-hidden text-ellipsis', href && RAISE)}
                      >
                        {/* The row link is its own empty element (named after the row), so links, buttons and copy buttons in this cell are not nested inside it. */}
                        {href && ci === 0 ? (renderRowLink ? renderRowLink(item, linkProps) : <AppLink {...linkProps} />) : null}
                        {content}
                      </td>
                    )
                  })}
                  {trailing && <td />}
                </tr>
                {open && (
                  <tr id={detailsId} className="border-b border-border bg-surface-subtle last:border-b-0">
                    <td colSpan={columnCount} className={cn(cellPad, compact ? 'text-xs' : 'text-sm', 'text-fg')}>
                      {details}
                    </td>
                  </tr>
                )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && !skeletonRows && (
          <div className="flex flex-col items-center gap-3 py-12 text-sm text-fg-muted">
            {searching ? (
              <>
                {typeof noResults === 'function' ? noResults(search.trim()) : (noResults ?? <p>{t.noResults(search.trim())}</p>)}
                <Button variant="secondary" size="sm" onClick={() => changeSearch('')}>
                  {t.clearSearch}
                </Button>
              </>
            ) : (
              (empty ?? <p>{t.empty}</p>)
            )}
          </div>
        )}
      </div>
      {collapsible && (
        <CollapseToggle
          expanded={expanded}
          hiddenCount={paged.length - collapseAfter}
          onToggle={() => setExpanded((v) => !v)}
          labels={{ more: t.showMore, less: t.showLess }}
          className="self-center"
        />
      )}
      {selectable && selectionActions && (
        <SelectionBar
          count={selected.length}
          onClear={clearSelection}
          floating={selectionBar === 'floating'}
          labels={{ selected: t.selectedCount, clear: t.clearSelection }}
        >
          {selectionActions(selected, clearSelection)}
        </SelectionBar>
      )}
      {pageSize !== undefined && (pageCount > 1 || pageSizeOptions) && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {pageSizeOptions && (
            <label className="flex items-center gap-2 text-sm text-fg-muted">
              {t.rowsPerPage}
              <Select
                size="sm"
                value={String(pageSize)}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(1)
                }}
                options={[...new Set([...pageSizeOptions, pageSize])].sort((a, b) => a - b).map((n) => ({ value: String(n), label: String(n) }))}
                className="w-20"
              />
            </label>
          )}
          {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} labels={paginationLabels} />}
        </div>
      )}
    </div>
  )
}
