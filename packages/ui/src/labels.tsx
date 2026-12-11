'use client'

/*
 * Every default UI string of the library lives in `defaultLabels`, one camelCase namespace per component file.
 * Components read theirs with `useLabels('<namespace>', { ...legacy flat props })`: precedence is
 * defaultLabels < LabelsProvider < the overrides argument (undefined values ignored). Apps localise once with
 * <LabelsProvider labels={...} locale="de-DE">. Agents may add keys here when a component needs a new string;
 * keep the English wording, end placeholders and in-progress texts with `…`, keep function labels as functions.
 */
import { createContext, use, useMemo, type ReactNode } from 'react'

export const defaultLabels = {
  accessDenied: { title: 'Access denied', description: 'You do not have permission to view this page.', back: 'Go back' },
  backLink: { back: 'Back' },
  appShell: { menu: 'Menu', collapse: 'Collapse sidebar', expand: 'Expand sidebar', mainNav: 'Main' },
  avatarGroup: { label: (names: string[], more: number): string => more > 0 ? `${names.join(', ')} and ${more} more` : new Intl.ListFormat('en').format(names) },
  avatarUpload: { change: 'Change', remove: 'Remove', error: 'Could not update the photo. Try again.' },
  banner: { dismiss: 'Dismiss' },
  breadcrumbs: { label: 'Breadcrumb' },
  bulkActionModal: {
    noun: 'item',
    summary: (count: number, noun: string): ReactNode => (
      <>
        Applies to <span className="font-medium text-fg-strong tabular-nums">{count}</span> selected {noun}
        {count === 1 ? '' : 's'}.
      </>
    ),
    apply: 'Apply',
    cancel: 'Cancel',
    error: 'Could not apply the change. Try again.',
  },
  checkboxList: { empty: 'No options', search: 'Search', selected: (n: number) => `${n} selected` },
  collapseToggle: { more: (n: number) => `Show ${n} more`, less: 'Show less' },
  colorPicker: { hex: 'Hex colour', pick: 'Pick a colour', swatches: 'Colours' },
  combobox: {
    empty: 'No matches',
    loading: 'Searching…',
    create: (text: string) => `Add “${text}”`,
    remove: 'Remove',
    clear: 'Clear',
    open: 'Show options',
  },
  commandPalette: { title: 'Command palette', placeholder: 'Type a command or search…', empty: 'No results found.' },
  commentThread: {
    placeholder: 'Write a comment…',
    replyPlaceholder: 'Write a reply…',
    post: 'Post',
    reply: 'Reply',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteTitle: 'Delete this comment?',
    error: 'Could not post your comment. Try again.',
  },
  confirmDialog: { confirm: 'Confirm', cancel: 'Cancel' },
  copyButton: { copy: 'Copy', copied: 'Copied', failed: 'Copy failed' },
  copyField: { value: 'Value', copy: 'Copy' },
  countrySelect: { empty: 'No countries match', placeholder: 'Select a country…', placeholderMultiple: 'Add countries…' },
  dataTable: {
    search: 'Search',
    columns: 'Table columns',
    resetColumns: 'Reset columns',
    selectAll: 'Select all on this page',
    empty: 'No data found',
    loading: 'Loading',
    clearSelection: 'Clear',
    selectedCount: (n: number) => `${n} selected`,
    showMore: (n: number) => `Show ${n} more`,
    showLess: 'Show less',
    count: (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`,
    noResults: (query: string) => `No results for “${query}”`,
    clearSearch: 'Clear search',
    resizeColumn: (label: string) => `Resize column ${label}`,
    rowsPerPage: 'Rows per page',
    range: (from: string, to: string, total: string) => `${from}–${to} of ${total}`,
    selectRowN: (n: number) => `Select row ${n}`,
    selectRow: (value: string) => `Select ${value}`,
  },
  dateRangePicker: {
    placeholder: 'Select dates…',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    clear: 'Clear',
    from: 'Start date',
    to: 'End date',
  },
  datePicker: { placeholder: 'Select a date…', previousMonth: 'Previous month', nextMonth: 'Next month', clear: 'Clear', date: 'Date' },
  dialog: {
    close: 'Close',
    discardTitle: 'Discard changes?',
    discardDescription: 'Your changes have not been saved. Close anyway?',
    discardConfirm: 'Discard',
    discardCancel: 'Keep editing',
  },
  errorBanner: { retry: 'Retry' },
  evmAddressInput: {
    label: 'EVM address',
    placeholder: '0x…',
    invalid: 'Enter a valid EVM address: 0x followed by 40 hexadecimal characters.',
    required: 'EVM address is required.',
  },
  input: { emailPlaceholder: 'name@example.com', urlPlaceholder: 'https://…' },
  field: { hint: 'More information', optional: 'optional' },
  fileUpload: {
    prompt: 'Choose a file or drop it here',
    hint: 'Drag and drop, or click to browse',
    remove: (name: string) => `Remove ${name}`,
    rejected: (file: string, reason: 'type' | 'size' | 'count') =>
      reason === 'type' ? `${file} is not an accepted file type.` : reason === 'size' ? `${file} is too large.` : `${file} was not added: too many files.`,
  },
  iconPicker: {
    title: 'Choose an icon',
    trigger: 'Choose icon',
    search: 'Search icons',
    placeholder: 'Search icons…',
    empty: 'No icons match.',
    more: (shown: number, total: number) => `Showing ${shown} of ${total}. Type to narrow the list.`,
  },
  imageCropDialog: {
    title: 'Crop your photo',
    confirm: 'Save',
    cancel: 'Cancel',
    zoom: 'Zoom',
    loadError: 'Could not load image',
    readError: 'Could not read that image',
    canvasError: 'Canvas is not supported in this browser',
    processError: 'Could not process image',
    sizeError: 'Image is too large after processing. Try a less detailed image',
    hint: 'Drag to reposition and zoom to frame.',
  },
  imageTile: { upload: 'Upload image' },
  inlineEdit: { placeholder: 'Empty', edit: 'Edit', save: 'Save', cancel: 'Cancel', error: 'Could not save' },
  kanbanBoard: {
    hint: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
    pickedUp: (p: string) => `Picked up. ${p}`,
    moved: (p: string) => p,
    dropped: (p: string) => `Dropped. ${p}`,
    cancelled: 'Move cancelled.',
    position: (column: string, index: number, count: number) => `${column}, position ${index} of ${count}`,
    empty: 'No items',
    moveTo: 'Move to…',
  },
  listState: {
    emptyTitle: 'Nothing here yet',
    loading: 'Loading',
    selected: (n: number): ReactNode => `${n} selected`,
    clear: 'Clear',
  },
  loadError: { title: 'Something went wrong', message: 'We could not load this content. Please try again.', retry: 'Try again' },
  markdownField: {
    tabs: 'Editor mode',
    write: 'Write',
    preview: 'Preview',
    empty: 'Nothing to preview yet.',
    help: 'Markdown: **bold**, *italic*, [link](https://…), - lists, ## headings.',
    tooLong: 'too long',
  },
  modalFooter: { cancel: 'Cancel' },
  monthCalendar: { previousMonth: 'Previous month', nextMonth: 'Next month', today: 'Today', more: (n: number) => `+${n} more`, less: 'Show less' },
  multiSelectFilter: { search: 'Search…', empty: 'No options', clear: 'Clear' },
  notFound: { title: 'Page not found', description: 'The page you are looking for does not exist or has moved.', back: 'Go back' },
  notificationBell: { bell: 'Notifications', title: 'Notifications', markAllRead: 'Mark all as read', empty: 'You are all caught up' },
  numberInput: { decrease: 'Decrease', increase: 'Increase' },
  pagination: {
    navigation: 'Pagination',
    previous: 'Previous page',
    next: 'Next page',
    page: (page: number) => `Page ${page}`,
    summary: (page: number, pageCount?: number): ReactNode => (pageCount === undefined ? `Page ${page}` : `Page ${page} of ${pageCount}`),
  },
  passwordInput: { show: 'Show password', hide: 'Hide password' },
  qrCodeDialog: {
    title: 'QR code',
    light: 'Light',
    dark: 'Dark',
    transparent: 'Transparent background',
    loading: 'Generating QR code…',
    alt: 'QR code for {value}',
    downloadError: 'Could not create the PNG. Try the SVG download instead.',
  },
  recurrenceField: {
    frequency: 'Repeat',
    none: 'Does not repeat',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly',
    every: 'Repeat every',
    onDay: 'On day',
    ends: 'Ends',
    never: 'Never',
    after: 'After',
    onDate: 'On date',
    occurrences: 'Number of occurrences',
    endDate: 'End date',
  },
  removableChip: { remove: 'Remove', removeItem: (name: string) => `Remove ${name}` },
  searchInput: {
    search: 'Search…',
    name: 'Search',
    noun: (noun: string) => `Search ${noun}…`,
    nounName: (noun: string) => `Search ${noun}`,
    clear: 'Clear search',
    loading: 'Searching',
  },
  searchSelect: { placeholder: 'Select…', search: 'Search', searchPlaceholder: 'Search…', clear: 'Clear' },
  secretLinkField: {
    link: 'Secret link',
    copy: 'Copy link',
    create: 'Create link',
    regenerate: 'Regenerate',
    regenerateTitle: 'Regenerate this link?',
    regenerateDescription: 'The current link stops working immediately.',
    disable: 'Disable',
    disableTitle: 'Disable this link?',
    disableDescription: 'Anyone with the link loses access.',
    cancel: 'Cancel',
    error: 'Something went wrong. Try again.',
  },
  shareDialog: {
    title: 'Share',
    link: 'Link',
    copy: 'Copy link',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    share: 'Share…',
    qr: 'QR code',
    loadingQr: 'Loading QR code…',
  },
  slider: { minimum: 'Minimum', maximum: 'Maximum' },
  skipLink: { label: 'Skip to main content' },
  socialLink: { copy: 'Copy link' },
  scrollRow: { previous: 'Previous', next: 'Next' },
  spinner: { loading: 'Loading' },
  statCard: { up: 'Up', down: 'Down', period: 'from last month', empty: '—' },
  team1Logo: { title: 'team1' },
  stepper: { completed: 'Completed', current: 'Current', upcoming: 'Upcoming' },
  textLink: { newTab: '(opens in a new tab)' },
  themeToggle: { theme: 'Theme', light: 'Light', dark: 'Dark', system: 'System' },
  turnstile: { loadError: "Couldn't load the captcha. Disable any ad or script blockers for this site, then reload the page." },
  timezoneSelect: { placeholder: 'Select a timezone…', empty: 'No timezones match', searchPlaceholder: 'Search timezones…' },
  voteButton: { upvote: 'Upvote' },
  worldMap: {
    label: 'World map',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    close: 'Close',
    selectCountry: 'Select country',
    wheelHintMac: 'Hold ⌘ and scroll to zoom',
    wheelHintOther: 'Hold Ctrl and scroll to zoom',
  },
}

export type Team1Labels = typeof defaultLabels
type DeepPartial<T> = { [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] }
export type Team1LabelsOverride = DeepPartial<Team1Labels>

interface LabelsState {
  labels: Team1LabelsOverride
  locale?: string
}

const LabelsContext = createContext<LabelsState>({ labels: {} })

/** Localise every component below once. Nested providers merge over their parent. */
export function LabelsProvider({ labels, locale, children }: { labels?: Team1LabelsOverride; locale?: string; children: ReactNode }) {
  const parent = use(LabelsContext)
  const value = useMemo<LabelsState>(() => {
    const merged: Record<string, Record<string, unknown>> = { ...(parent.labels as Record<string, Record<string, unknown>>) }
    for (const [ns, strings] of Object.entries(labels ?? {})) merged[ns] = { ...merged[ns], ...strings }
    return { labels: merged as Team1LabelsOverride, locale: locale ?? parent.locale }
  }, [parent, labels, locale])
  return <LabelsContext value={value}>{children}</LabelsContext>
}

/** Strings of one namespace: defaults < provider < `overrides` (undefined values ignored, pass legacy flat props here). */
export function useLabels<K extends keyof Team1Labels>(namespace: K, overrides?: Partial<Team1Labels[K]>): Team1Labels[K] {
  const { labels } = use(LabelsContext)
  const result = { ...defaultLabels[namespace], ...labels[namespace] } as Record<string, unknown>
  for (const [key, value] of Object.entries(overrides ?? {})) if (value !== undefined) result[key] = value
  return result as Team1Labels[K]
}

/** The provider's locale, `undefined` without one: for choices that must only follow an explicit locale (week start). */
export function useExplicitLocale(): string | undefined {
  return use(LabelsContext).locale
}

/** The provider's BCP 47 locale; a fixed `en-US` otherwise so server and client markup agree. */
export function useLocale(): string {
  return use(LabelsContext).locale ?? 'en-US'
}
