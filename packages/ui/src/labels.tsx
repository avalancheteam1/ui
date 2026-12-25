'use client'

/*
 * Every default UI string of the library lives in `defaultLabels`, one camelCase namespace per component file.
 * One way to override strings per instance: every component that reads a namespace takes `labels?: LabelsOf<'<ns>'>`.
 * Components call `useLabels('<ns>', labels, { key: flatProp })`: precedence is defaultLabels < LabelsProvider <
 * `labels` prop < a deprecated flat prop (`closeLabel`, `*Text`; kept as aliases; undefined values ignored). Apps localise once with
 * <LabelsProvider labels={...} locale="de-DE">. Agents may add keys here when a component needs a new string;
 * keep the English wording, end placeholders and in-progress texts with `…`, keep function labels as functions.
 */
import { DirectionProvider } from '@base-ui/react/direction-provider'
import { canonicalLocale } from './internal/locale'
import { createContext, use, useMemo, useSyncExternalStore, type ReactNode } from 'react'

export const defaultLabels = {
  accessDenied: { title: 'Access denied', description: 'You do not have permission to view this page.', back: 'Go back' },
  backLink: { back: 'Back' },
  appShell: {
    menu: 'Menu',
    collapse: 'Collapse sidebar',
    expand: 'Expand sidebar',
    mainNav: 'Main',
    /** Toggle of a nav group that is closed / open; the item's label comes in. */
    expandItem: (label: string): string => `Expand ${label}`,
    collapseItem: (label: string): string => `Collapse ${label}`,
  },
  avatarGroup: { label: (names: string[], more: number): string => more > 0 ? `${names.join(', ')} and ${more} more` : new Intl.ListFormat('en').format(names) },
  avatarUpload: {
    change: 'Change photo',
    remove: 'Remove',
    error: 'Could not update the photo. Try again.',
    notAnImage: 'Choose an image file.',
    tooLarge: (maxMb: number) => `That image is larger than ${maxMb} MB.`,
  },
  banner: { dismiss: 'Dismiss' },
  barList: { empty: 'No data', noValue: '–', noValueText: 'No value' },
  breadcrumbs: { label: 'Breadcrumb' },
  bulkActionModal: {
    noun: 'item',
    summary: (count: number, noun: string): ReactNode => (
      <>
        <span>Applies to</span> <span className="font-medium text-fg-strong tabular-nums">{count}</span>{' '}
        <span>{`selected ${noun}${count === 1 ? '' : 's'}.`}</span>
      </>
    ),
    apply: 'Apply',
    cancel: 'Cancel',
    error: 'Could not apply the change. Try again.',
    // No default: only forwarded to Dialog, so a provider's `dialog.close` still applies when unset.
    close: undefined as string | undefined,
  },
  checkboxList: { empty: 'No options', search: 'Search', selected: (n: number) => `${n} selected` },
  clampText: { more: 'Read more', less: 'Show less' },
  codeBlock: { copy: 'Copy code' },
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
  commandPalette: { title: 'Command palette', placeholder: 'Type a command or search…', empty: 'No results found.', trigger: 'Search' },
  commentThread: {
    placeholder: 'Write a comment…',
    replyPlaceholder: 'Write a reply…',
    edit: 'Edit',
    save: 'Save',
    edited: 'edited',
    internal: 'Internal note',
    internalHint: 'Only your team can see this.',
    post: 'Post',
    reply: 'Reply',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteTitle: 'Delete this comment?',
    error: 'Could not post your comment. Try again.',
    deleteError: 'Could not delete the comment. Try again.',
    closed: 'Discussion is closed',
  },
  // `close` has no default: only forwarded to the dialog, so a provider's `dialog.close` still applies when unset.
  confirmDialog: { confirm: 'Confirm', cancel: 'Cancel', error: 'Something went wrong. Try again.', close: undefined as string | undefined },
  copyButton: { copy: 'Copy', copied: 'Copied', failed: 'Copy failed' },
  // `copied` / `failed` have no default: only forwarded to CopyButton, so a provider's `copyButton` strings still apply.
  copyField: { value: 'Value', copy: 'Copy', copied: undefined as string | undefined, failed: undefined as string | undefined },
  countrySelect: { empty: 'No countries match', placeholder: 'Select a country…', placeholderMultiple: 'Add countries…' },
  dataTable: {
    search: 'Search',
    columns: 'Table columns',
    resetColumns: 'Reset columns',
    selectAll: 'Select all on this page',
    details: 'Details',
    rowN: (n: number) => `row ${n}`,
    expandRow: (name: string) => `Expand ${name}`,
    collapseRow: (name: string) => `Collapse ${name}`,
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
    /** Spoken trigger text while a preset is active: its label and the dates it covers. */
    preset: (name: string, dates: string) => `${name}, ${dates}`,
  },
  dateRangePresets: { thisMonth: 'This month', lastMonth: 'Last month', thisQuarter: 'This quarter', lastQuarter: 'Last quarter', thisYear: 'This year', lastYear: 'Last year' },
  datePicker: { placeholder: 'Select a date…', previousMonth: 'Previous month', nextMonth: 'Next month', clear: 'Clear', date: 'Date' },
  dateTimeInput: { date: 'Date', time: 'Time', timeZone: 'Time zone' },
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
  form: { error: 'Could not submit. Try again.' },
  // `close` and `discard*` have no default: only forwarded to Dialog, so a provider's `dialog` strings still apply.
  formDialog: {
    submit: 'Save',
    cancel: 'Cancel',
    error: 'Could not save. Try again.',
    close: undefined as string | undefined,
    discardTitle: undefined as string | undefined,
    discardDescription: undefined as string | undefined,
    discardConfirm: undefined as string | undefined,
    discardCancel: undefined as string | undefined,
  },
  filterBar: { filters: (active: number): string => (active > 0 ? `Filters (${active})` : 'Filters') },
  fileUpload: {
    prompt: 'Choose a file or drop it here',
    hint: 'Drag and drop, or click to browse',
    remove: (name: string) => `Remove ${name}`,
    uploading: (name: string) => `Uploading ${name}`,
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
  imageExportButtons: {
    downloadPng: 'Download PNG',
    downloadSvg: 'Download SVG',
    copy: 'Copy image',
    copied: 'Image copied',
    pngFailed: 'Could not create the PNG. Try the SVG download instead.',
    copyFailed: 'Could not copy the image. Your browser may have blocked it; download it instead.',
    copyUnsupported: 'This browser cannot copy images. Download the image instead.',
  },
  imageTile: { upload: 'Upload image' },
  inlineEdit: { placeholder: 'Empty', edit: 'Edit', save: 'Save', cancel: 'Cancel', error: 'Could not save', saveHint: 'Ctrl/Cmd+Enter to save' },
  lightbox: {
    title: 'Image viewer',
    close: 'Close',
    previous: 'Previous image',
    next: 'Next image',
    /** Shown above the image. Numbers arrive formatted for the locale. */
    position: (current: string, total: string) => `${current} of ${total}`,
    /** Announced on every change: the position and the image's `alt`. */
    announcement: (current: string, total: string, alt: string) => `${current} of ${total}: ${alt}`,
    /** Toggle button; `aria-pressed` tells whether it is zoomed. */
    zoom: 'Zoom',
    error: 'Could not load the image',
  },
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
  progressRing: { empty: '–' },
  timeline: { active: 'Current', upcoming: 'Upcoming' },
  listState: {
    emptyTitle: 'Nothing here yet',
    loading: 'Loading',
    selected: (n: number): ReactNode => `${n} selected`,
    clear: 'Clear',
    filteredEmptyTitle: 'No results match these filters',
    clearFilters: 'Clear filters',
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
  monthPicker: { month: 'Month', year: 'Year' },
  poll: { votes: (n: number) => (n === 1 ? '1 vote' : `${n} votes`), total: (n: number) => (n === 1 ? '1 vote in total' : `${n} votes in total`) },
  modalFooter: { cancel: 'Cancel' },
  monthCalendar: { previousMonth: 'Previous month', nextMonth: 'Next month', today: 'Today', more: (n: number) => `+${n} more`, less: 'Show less', dayWithEvents: (date: string, count: number) => `${date}, ${count === 1 ? '1 event' : `${count} events`}` },
  multiSelectFilter: { search: 'Search…', empty: 'No options' as ReactNode, clear: 'Clear' },
  newsletterSignup: {
    email: 'Email address',
    subscribe: 'Subscribe',
    invalid: 'Enter a valid email address.',
    error: 'Could not subscribe. Try again.',
    success: 'You are subscribed. Thank you!',
    confirm: 'Almost done: check your inbox and confirm your subscription.',
  },
  notFound: { title: 'Page not found', description: 'The page you are looking for does not exist or has moved.', back: 'Go back' },
  notificationBell: { bell: 'Notifications', title: 'Notifications', markAllRead: 'Mark all as read', empty: 'You are all caught up', unread: 'Unread' },
  numberInput: { decrease: 'Decrease', increase: 'Increase' },
  pageLoader: { loading: 'Loading' },
  pagination: {
    navigation: 'Pagination',
    previous: 'Previous page',
    next: 'Next page',
    page: (page: number) => `Page ${page}`,
    summary: (page: number, pageCount?: number): ReactNode => (pageCount === undefined ? `Page ${page}` : `Page ${page} of ${pageCount}`),
    /** Item range when `totalItems` and `pageSize` are set; the numbers come formatted with the locale. */
    range: (from: string, to: string, total: string) => `Showing ${from}–${to} of ${total}`,
    /** Shown instead of the range when `totalItems` is 0. */
    noItems: 'No items',
  },
  passwordInput: { show: 'Show password', hide: 'Hide password' },
  qrCodeDialog: {
    title: 'QR code',
    light: 'Light',
    dark: 'Dark',
    transparent: 'Transparent background',
    loading: 'Generating QR code…',
    tooLong: 'This content is too long for a QR code.',
    alt: 'QR code for {value}',
    // No default: forwarded to ImageExportButtons as `pngFailed`, so a provider's `imageExportButtons` strings still apply.
    downloadError: undefined as string | undefined,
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
    startDay: 'Start day',
    ends: 'Ends',
    endsNever: 'Ends: Never',
    endsAfter: 'Ends: After',
    endsOnDate: 'Ends: On date',
    occurrences: 'Number of occurrences',
    endDate: 'End date',
    /** Unit next to the interval input, e.g. "week(s)". */
    unit: (freq: 'daily' | 'weekly' | 'monthly' | 'yearly', _interval: number) => `${{ daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }[freq]}(s)`,
    /** The summary sentence. `days` are localised weekday names, `until` is `YYYY-MM-DD`. */
    summary: (r: { freq: 'daily' | 'weekly' | 'monthly' | 'yearly'; interval: number; days: string[]; monthDay?: number; count?: number; until?: string }): string => {
      const unit = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }[r.freq]
      let text = r.interval === 1 ? `Every ${unit}` : `Every ${r.interval} ${unit}s`
      if (r.days.length) text += ` on ${r.days.join(', ')}`
      if (r.freq === 'monthly' && r.monthDay) text += ` on day ${r.monthDay}`
      if (r.count) text += `, ${r.count} ${r.count === 1 ? 'time' : 'times'}`
      else if (r.until) text += `, until ${r.until}`
      return text
    },
  },
  // `rank` gets the position already formatted with Intl for the locale ("1", "١").
  rating: {
    star: (n: number) => (n === 1 ? '1 star' : `${n} stars`),
    rated: (value: string, max: number) => `Rated ${value} out of ${max}`,
  },
  rankedList: { rankColumn: 'Rank', nameColumn: 'Name', rank: (n: string) => `${n}.`, empty: 'No entries' },
  removableChip: { remove: 'Remove', removeItem: (name: string) => `Remove ${name}` },
  rowActions: {
    edit: (name: string) => `Edit ${name}`,
    delete: (name: string) => `Delete ${name}`,
    confirmTitle: (name: string) => `Delete ${name}?`,
    confirmDescription: (_name: string) => 'This cannot be undone.',
    confirm: 'Delete',
    deleteError: (name: string) => `Could not delete ${name}. Try again.`,
  },
  searchInput: {
    search: 'Search…',
    name: 'Search',
    noun: (noun: string) => `Search ${noun}…`,
    nounName: (noun: string) => `Search ${noun}`,
    clear: 'Clear search',
    loading: 'Searching',
  },
  asyncSearchSelect: { error: 'Could not load results. Try again.' },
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
  // `social` names an icon link without its own `label`; `platform` is the English platform name ("X", "Website").
  siteFooter: { nav: 'Footer', socials: 'Social media', social: (platform: string) => platform },
  // `closeMenu` is only forwarded to Drawer's `close`, so without an override the dialog/drawer translation applies.
  siteHeader: { nav: 'Main', menu: 'Menu', openMenu: 'Open menu', closeMenu: undefined as string | undefined },
  slider: { minimum: 'Minimum', maximum: 'Maximum' },
  skipLink: { label: 'Skip to main content' },
  socialLink: { copy: 'Copy link' },
  // `platform` and `found` are English platform names ("Telegram", "X").
  socialHandleInput: {
    required: 'This field is required.',
    wrongPlatform: (found: string, platform: string) => `This link is for ${found}, not ${platform}.`,
    invalid: (platform: string) => `Enter a handle or profile link for ${platform}.`,
  },
  // `group` is the component's `label` (inside a Field without one, the `group` default); `n` the 1-based row number. `newRow` also accepts a plain string (older API).
  socialLinksInput: {
    platform: (n: number, platform: string, group: string) => `${group} ${n}: ${platform}. Change platform`,
    draftPlatform: (platform: string) => `Platform: ${platform}`,
    auto: 'auto',
    row: (n: number, group: string) => `${group} ${n}`,
    newRow: ((group: string) => `Add to ${group}`) as string | ((group: string) => string),
    group: 'Links',
    open: (n: number) => `Open link ${n}`,
    remove: (n: number) => `Remove link ${n}`,
    choose: 'Platform',
    addPlaceholder: 'Paste a link, e.g. x.com/team1 or t.me/team1',
    custom: 'Custom link',
    customName: (n: number) => `Name of link ${n}`,
    customPlaceholder: 'Name, e.g. Blog',
    duplicate: (platform: string) => `${platform} is already in the list. Each platform can be added once.`,
  },
  scrollRow: { previous: 'Previous', next: 'Next' },
  sortableList: {
    hint: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
    roleDescription: 'sortable item',
    pickedUp: (item: string, position: string) => `${item} picked up. ${position}`,
    moved: (item: string, position: string) => `${item}, ${position}`,
    dropped: (item: string, position: string) => `${item} dropped. ${position}`,
    cancelled: (item: string) => `Move cancelled. ${item} is back in place.`,
    position: (index: number, total: number) => `Position ${index} of ${total}`,
    moveUp: (item: string) => `Move ${item} up`,
    moveDown: (item: string) => `Move ${item} down`,
    empty: 'No items',
  },
  splitView: { editor: 'Editor', preview: 'Preview', show: 'Show preview', hide: 'Hide preview' },
  spinner: { loading: 'Loading' },
  statCard: { up: 'Up', down: 'Down', period: 'from last month', empty: '—' },
  team1Logo: { title: 'team1' },
  stepper: { completed: 'Completed', current: 'Current', upcoming: 'Upcoming' },
  textLink: { newTab: '(opens in a new tab)' },
  themeToggle: { theme: 'Theme', darkMode: 'Dark mode', light: 'Light', dark: 'Dark', system: 'System' },
  translateButton: {
    translate: 'Translate',
    original: 'Show original',
    translating: 'Translating…',
    translated: (language: string) => `Translated to ${language}`,
    failed: 'Failed',
    error: 'Could not translate. Try again or pick another language.',
    unavailable: (language: string) => `This browser cannot translate to ${language}. Pick another language.`,
    unsupported: 'This browser has no built-in translation. Use a current Chrome or Edge on a computer.',
  },
  turnstile: { loadError: "Couldn't load the captcha. Disable any ad or script blockers for this site, then reload the page." },
  timezoneSelect: { placeholder: 'Select a timezone…', empty: 'No timezones match', searchPlaceholder: 'Search timezones…' },
  userMenu: { trigger: (name: string) => `Account menu for ${name}`, signOut: 'Sign out', signingOut: 'Signing out…', signOutError: 'Could not sign out. Try again.' },
  voteButton: { upvote: 'Upvote' },
  worldMap: {
    label: 'World map',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    close: 'Close',
    selectCountry: 'Select country',
    /** Tooltip line of a country without a value. */
    noData: 'No data',
    loadingData: 'Loading map data…',
    emptyData: 'No data to show yet.',
    wheelHintMac: 'Hold ⌘ and scroll to zoom',
    wheelHintOther: 'Hold Ctrl and scroll to zoom',
  },
}

export type Team1Labels = typeof defaultLabels

/** Type of a component's `labels` prop: the strings of one namespace, all optional. */
export type LabelsOf<K extends keyof Team1Labels> = Partial<Team1Labels[K]>
type DeepPartial<T> = { [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] }
export type Team1LabelsOverride = DeepPartial<Team1Labels>

interface LabelsState {
  labels: Team1LabelsOverride
  locale?: string
  dir?: 'ltr' | 'rtl'
}

const LabelsContext = createContext<LabelsState>({ labels: {} })

// The page direction is only known in the browser; the server snapshot is `ltr`, so markup agrees and the client re-renders after hydration.
const noopSubscribe = () => () => {}
const pageDir = (): 'ltr' | 'rtl' => (document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr')

/** Localise every component below once. Nested providers merge over their parent. Base UI primitives get the direction from `dir`, else the parent provider, else `<html dir>` (read once on the client). */
export function LabelsProvider({ labels, locale, dir, children }: { labels?: Team1LabelsOverride; locale?: string; /** Reading direction for Base UI primitives (keyboard handling, slider); defaults to the parent provider, else `<html dir>` read on the client. Still set `dir` on `<html>` for the CSS. */ dir?: 'ltr' | 'rtl'; children: ReactNode }) {
  const parent = use(LabelsContext)
  const value = useMemo<LabelsState>(() => {
    const merged: Record<string, Record<string, unknown>> = { ...(parent.labels as Record<string, Record<string, unknown>>) }
    for (const [ns, strings] of Object.entries(labels ?? {})) merged[ns] = { ...merged[ns], ...strings }
    return { labels: merged as Team1LabelsOverride, locale: canonicalLocale(locale) ?? parent.locale, dir: dir ?? parent.dir }
  }, [parent, labels, locale, dir])
  const documentDir = useSyncExternalStore(noopSubscribe, pageDir, () => 'ltr' as const)
  return (
    <DirectionProvider direction={value.dir ?? documentDir}>
      <LabelsContext value={value}>{children}</LabelsContext>
    </DirectionProvider>
  )
}

/** Strings of one namespace: defaults < provider < `overrides` (the `labels` prop) < `legacy` (deprecated flat props). Undefined values are ignored. */
export function useLabels<K extends keyof Team1Labels>(namespace: K, overrides?: LabelsOf<K>, legacy?: LabelsOf<K>): Team1Labels[K] {
  const { labels } = use(LabelsContext)
  const result = { ...defaultLabels[namespace], ...labels[namespace] } as Record<string, unknown>
  for (const source of [overrides, legacy]) for (const [key, value] of Object.entries(source ?? {})) if (value !== undefined) result[key] = value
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
