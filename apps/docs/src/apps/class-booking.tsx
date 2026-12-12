import { Avatar } from '@avalancheteam1/ui/avatar'
import { BackLink } from '@avalancheteam1/ui/back-link'
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { Card } from '@avalancheteam1/ui/card'
import { CheckboxList } from '@avalancheteam1/ui/checkbox-list'
import { ConfirmDialog } from '@avalancheteam1/ui/confirm-dialog'
import { CopyButton } from '@avalancheteam1/ui/copy-button'
import { CountrySelect } from '@avalancheteam1/ui/country-select'
import { DateRangePicker, type DateRange } from '@avalancheteam1/ui/date-range-picker'
import { DetailList } from '@avalancheteam1/ui/detail-list'
import { Dialog } from '@avalancheteam1/ui/dialog'
import { EmptyState } from '@avalancheteam1/ui/empty-state'
import { EvmAddressInput } from '@avalancheteam1/ui/evm-address-input'
import { Field } from '@avalancheteam1/ui/field'
import { Heading } from '@avalancheteam1/ui/heading'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { Input } from '@avalancheteam1/ui/input'
import { LoadError } from '@avalancheteam1/ui/load-error'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'
import { NavTab, NavTabs } from '@avalancheteam1/ui/nav-tabs'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@avalancheteam1/ui/popover'
import { ProgressBar } from '@avalancheteam1/ui/progress-bar'
import { QrCodeDialog } from '@avalancheteam1/ui/qr-code-dialog'
import { SearchInput } from '@avalancheteam1/ui/search-input'
import { SearchSelect } from '@avalancheteam1/ui/search-select'
import { SectionLabel } from '@avalancheteam1/ui/section-label'
import { SegmentedControl } from '@avalancheteam1/ui/segmented-control'
import { Select } from '@avalancheteam1/ui/select'
import { Separator } from '@avalancheteam1/ui/separator'
import { Skeleton } from '@avalancheteam1/ui/skeleton'
import { Slider } from '@avalancheteam1/ui/slider'
import { Switch } from '@avalancheteam1/ui/switch'
import { Textarea } from '@avalancheteam1/ui/textarea'
import { TileGroup } from '@avalancheteam1/ui/tile-group'
import { Toaster, toast } from '@avalancheteam1/ui/toast'
import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'
import { Tooltip } from '@avalancheteam1/ui/tooltip'
import { WorldMap, type WorldMapSelection } from '@avalancheteam1/ui/world-map'
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  Globe,
  GraduationCap,
  Info,
  LayoutList,
  Map as MapIcon,
  MapPin,
  MonitorPlay,
  Palette,
  SearchX,
  Sparkles,
  Ticket as PassIcon,
  Users,
  Wrench,
} from 'lucide-react'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useHashParam } from '../hash-param'

export const meta = { name: 'Class booking', description: 'A fictional studio network where people find classes, book a spot and show their pass.', order: 3 }

// ---------------------------------------------------------------- data

type Kind = 'Workshop' | 'Course' | 'Open studio' | 'Masterclass'
type Discipline = 'Ceramics' | 'Photography' | 'Print' | 'Film' | 'Painting' | 'Wood'

interface StudioClass {
  id: string
  title: string
  kind: Kind
  disciplines: Discipline[]
  studio: string
  city: string
  /** ISO 3166-1 alpha-2; null for online classes. */
  country: string | null
  venue: string
  lat?: number
  lng?: number
  /** UTC instants plus the class's IANA zone; all display goes through Intl. */
  start: string
  end: string
  tz: string
  capacity: number
  booked: number
  teachers: string[]
}

const CLASSES: StudioClass[] = [
  { id: 'vie-wheel', title: 'Wheel throwing for beginners', kind: 'Workshop', disciplines: ['Ceramics'], studio: 'Atelier Nine Vienna', city: 'Vienna', country: 'AT', venue: 'Clay room, Gumpendorfer Straße 81', lat: 48.19, lng: 16.35, start: '2027-01-21T17:30:00Z', end: '2027-01-21T20:30:00Z', tz: 'Europe/Vienna', capacity: 14, booked: 9, teachers: ['Marlene Fuchs', 'Jakob Steiner'] },
  { id: 'online-colour', title: 'Colour mixing for watercolour', kind: 'Workshop', disciplines: ['Painting'], studio: 'Atelier Nine Online', city: 'Online', country: null, venue: 'Live video session', start: '2027-01-28T16:00:00Z', end: '2027-01-28T17:00:00Z', tz: 'UTC', capacity: 80, booked: 31, teachers: ['Ingrid Solberg'] },
  { id: 'lagos-street', title: 'Street photography weekend', kind: 'Course', disciplines: ['Photography'], studio: 'Atelier Nine Lagos', city: 'Lagos', country: 'NG', venue: 'Darkroom loft, Herbert Macaulay Way', lat: 6.5, lng: 3.38, start: '2027-02-12T08:00:00Z', end: '2027-02-14T17:00:00Z', tz: 'Africa/Lagos', capacity: 16, booked: 16, teachers: ['Kemi Adeyemi', 'Obinna Okeke', 'Zainab Bello'] },
  { id: 'blr-letterpress', title: 'Letterpress posters', kind: 'Workshop', disciplines: ['Print'], studio: 'Atelier Nine Bangalore', city: 'Bangalore', country: 'IN', venue: 'Press room, Indiranagar 12th Main', lat: 12.97, lng: 77.64, start: '2027-02-27T05:30:00Z', end: '2027-02-27T09:30:00Z', tz: 'Asia/Kolkata', capacity: 12, booked: 11, teachers: ['Kavya Nair', 'Rohan Desai'] },
  { id: 'online-edit', title: 'Edit a short film in one evening', kind: 'Workshop', disciplines: ['Film'], studio: 'Atelier Nine Online', city: 'Online', country: null, venue: 'Live video session', start: '2027-03-04T15:00:00Z', end: '2027-03-04T16:30:00Z', tz: 'UTC', capacity: 120, booked: 104, teachers: ['Tomás Herrera', 'Clara Lindqvist'] },
  { id: 'ist-marbling', title: 'Paper marbling masterclass', kind: 'Masterclass', disciplines: ['Print', 'Painting'], studio: 'Atelier Nine Istanbul', city: 'Istanbul', country: 'TR', venue: 'Workshop hall, Kuloğlu Sokak 7', lat: 41.03, lng: 28.98, start: '2027-03-18T07:00:00Z', end: '2027-03-18T15:00:00Z', tz: 'Europe/Istanbul', capacity: 20, booked: 11, teachers: ['Zeynep Arslan', 'Burak Şahin'] },
  { id: 'sel-glaze', title: 'Glaze testing night', kind: 'Open studio', disciplines: ['Ceramics'], studio: 'Atelier Nine Seoul', city: 'Seoul', country: 'KR', venue: 'Kiln room, Yeonnam-ro 24', lat: 37.56, lng: 126.92, start: '2027-03-25T10:00:00Z', end: '2027-03-25T12:30:00Z', tz: 'Asia/Seoul', capacity: 30, booked: 13, teachers: ['Hana Jung', 'Dohyun Choi'] },
  { id: 'sao-portrait', title: 'Portrait lighting with one lamp', kind: 'Masterclass', disciplines: ['Photography'], studio: 'Atelier Nine São Paulo', city: 'São Paulo', country: 'BR', venue: 'Photo studio, Rua Fradique Coutinho 410', lat: -23.56, lng: -46.69, start: '2027-04-08T21:00:00Z', end: '2027-04-08T23:30:00Z', tz: 'America/Sao_Paulo', capacity: 18, booked: 16, teachers: ['Luana Ferreira', 'Thiago Moreira'] },
  { id: 'ber-stool', title: 'Build a three-legged stool', kind: 'Workshop', disciplines: ['Wood'], studio: 'Atelier Nine Berlin', city: 'Berlin', country: 'DE', venue: 'Wood shop, Wiener Straße 36', lat: 52.5, lng: 13.43, start: '2027-04-17T08:00:00Z', end: '2027-04-17T14:00:00Z', tz: 'Europe/Berlin', capacity: 10, booked: 10, teachers: ['Greta Schulz', 'Moritz Hahn'] },
  { id: 'vie-open-weekend', title: 'Open studio weekend', kind: 'Open studio', disciplines: ['Ceramics', 'Painting', 'Print'], studio: 'Atelier Nine Vienna', city: 'Vienna', country: 'AT', venue: 'All rooms, Gumpendorfer Straße 81', lat: 48.2, lng: 16.37, start: '2027-05-14T15:00:00Z', end: '2027-05-16T16:00:00Z', tz: 'Europe/Vienna', capacity: 150, booked: 61, teachers: ['Marlene Fuchs', 'Paul Lechner', 'Eva Pichler'] },
  { id: 'lagos-doc', title: 'Documentary editing course', kind: 'Course', disciplines: ['Film', 'Photography'], studio: 'Atelier Nine Lagos', city: 'Lagos', country: 'NG', venue: 'Edit suite, Herbert Macaulay Way', lat: 6.44, lng: 3.43, start: '2027-06-05T08:00:00Z', end: '2027-06-06T16:00:00Z', tz: 'Africa/Lagos', capacity: 24, booked: 9, teachers: ['Zainab Bello', 'Femi Ajayi'] },
  { id: 'sel-woodcut', title: 'Woodcut printing in two days', kind: 'Course', disciplines: ['Print', 'Wood'], studio: 'Atelier Nine Seoul', city: 'Seoul', country: 'KR', venue: 'Print room, Yeonnam-ro 24', lat: 37.5, lng: 127.04, start: '2027-06-19T00:00:00Z', end: '2027-06-20T09:00:00Z', tz: 'Asia/Seoul', capacity: 14, booked: 7, teachers: ['Seojin Yoon', 'Hana Jung'] },
]

const DISCIPLINES: Discipline[] = ['Ceramics', 'Photography', 'Print', 'Film', 'Painting', 'Wood']
const CITY_OPTIONS = [...new Set(CLASSES.map((c) => c.city))].map((c) => ({ value: c, label: c }))
const STUDIOS = [...new Set(CLASSES.map((c) => c.studio))]
const STUDENTS = ['Mateo Rossi', 'Aiko Tanaka', 'Samir Haddad', 'Freya Olsen', 'Diego Ramos', 'Leila Karimi', 'Oskar Lund']
const ME = 'Noor Haddad'

const KIND_ICON: Record<Kind, ReactNode> = {
  Workshop: <Wrench aria-hidden="true" />,
  Course: <GraduationCap aria-hidden="true" />,
  'Open studio': <Palette aria-hidden="true" />,
  Masterclass: <Sparkles aria-hidden="true" />,
}

const ABOUT: Record<Kind, (c: StudioClass) => string> = {
  Workshop: () => 'A hands-on session: everything is set up when you arrive, a teacher walks you through each step and you leave with something you made yourself. Groups stay small so everyone gets help.',
  Course: (c) => `A short course in ${c.city} over several sessions. Each part builds on the last, with feedback rounds along the way and a small show of the group's work at the end.`,
  'Open studio': (c) => `${c.studio} opens its workrooms: drop in, try the equipment with a resident artist nearby and meet the people who make things here every week.`,
  Masterclass: (c) => `An in-depth class with a working artist in ${c.city}: a live demonstration, honest critique of your own pieces and plenty of time for questions.`,
}

const AGENDA: Record<Kind, [number, string][]> = {
  Workshop: [[0, 'Setup and introduction'], [20, 'Guided practice'], [-20, 'Wrap-up and show and tell']],
  Course: [[0, 'Meet the group'], [60, 'First session'], [-180, 'Group show and feedback']],
  'Open studio': [[0, 'Doors open'], [30, 'Studio tour'], [60, 'Free practice with residents']],
  Masterclass: [[0, 'Arrival and coffee'], [30, 'Live demonstration'], [-60, 'Critique and questions']],
}

function addOns(c: StudioClass) {
  return c.country
    ? ['Materials kit', 'Tool rental', "I'll bring my own materials"]
    : ['Materials kit by post', 'Recording of the session', "I'll use my own materials"]
}

type PassStatus = 'confirmed' | 'waitlist'
interface Pass {
  code: string
  classId: string
  name: string
  status: PassStatus
}

// ---------------------------------------------------------------- helpers

const VIEWER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone

function fmt(iso: string, tz: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, { timeZone: tz, ...opts }).format(new Date(iso))
}

/** Calendar day of an instant in a zone, as YYYY-MM-DD (en-CA formats that way). */
function dayKey(iso: string, tz: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso))
}

function localDayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function whenLong(c: StudioClass, tz = c.tz) {
  const sameDay = dayKey(c.start, tz) === dayKey(c.end, tz)
  const start = fmt(c.start, tz, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const end = sameDay
    ? fmt(c.end, tz, { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
    : fmt(c.end, tz, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
  return `${start} – ${end}`
}

function whenShort(c: StudioClass) {
  return fmt(c.start, c.tz, { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
}

function spotsLeft(c: StudioClass, mine: boolean) {
  return Math.max(0, c.capacity - c.booked - (mine ? 1 : 0))
}

const isFull = (c: StudioClass) => c.booked >= c.capacity

const DOT = { info: 'bg-tone-info', success: 'bg-tone-success', warning: 'bg-tone-warning', danger: 'bg-tone-danger' }

/** Badge with a tone dot, so the status does not rely on colour of the text alone. */
function StatusBadge({ tone, children }: { tone: keyof typeof DOT; children: ReactNode }) {
  return (
    <Badge tone={tone}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[tone]}`} />
      {children}
    </Badge>
  )
}

function statusBadge(c: StudioClass, pass?: Pass) {
  if (pass) return pass.status === 'confirmed' ? <StatusBadge tone="success">Booked</StatusBadge> : <StatusBadge tone="warning">On waitlist</StatusBadge>
  if (isFull(c)) return <StatusBadge tone="danger">Fully booked</StatusBadge>
  if (c.booked / c.capacity >= 0.85) return <StatusBadge tone="warning">Few spots left</StatusBadge>
  return null
}

function newPassCode(classId: string) {
  // ponytail: demo-only code, not unique; a real backend issues these
  return `A9-${classId.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0')}`
}

const passUrl = (code: string) => `https://ateliernine.example/pass/${code}`
const classUrl = (c: StudioClass) => `https://ateliernine.example/classes/${c.id}`

// ---------------------------------------------------------------- small pieces

function DateBlock({ c, className = '' }: { c: StudioClass; className?: string }) {
  return (
    <div
      aria-hidden="true"
      // Lone abbreviations ("Thu", "Sat") are mistranslated by page translators, and the block has a fixed width.
      translate="no"
      className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-control border border-border bg-background py-2 ${className}`}
    >
      <span className="text-xs font-medium tracking-wide text-fg-accent uppercase">{fmt(c.start, c.tz, { month: 'short' })}</span>
      <span className="font-heading text-2xl leading-tight font-medium text-fg-strong">{fmt(c.start, c.tz, { day: 'numeric' })}</span>
      <span className="text-xs text-fg-muted">{fmt(c.start, c.tz, { weekday: 'short' })}</span>
    </div>
  )
}

function StudentStack({ c }: { c: StudioClass }) {
  return (
    <div className="flex items-center gap-2">
      <div aria-hidden="true" className="flex -space-x-2">
        {STUDENTS.slice(0, 4).map((n, i) => (
          <Avatar key={n} name={STUDENTS[(i + c.booked) % STUDENTS.length] ?? n} size="sm" className="ring-2 ring-surface" />
        ))}
      </div>
      <span className="text-sm text-fg-muted">{c.booked} booked</span>
    </div>
  )
}

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-sm text-fg-muted [&>svg]:size-4 [&>svg]:shrink-0">
      {icon}
      <span className="truncate">{children}</span>
    </span>
  )
}

function ClassCard({ c, pass, href }: { c: StudioClass; pass?: Pass; href: string }) {
  return (
    <Button
      variant="plain"
      render={<a href={href} />}
      className="group flex w-full items-stretch justify-start gap-4 rounded-card border border-border bg-surface p-4 text-left font-normal whitespace-normal shadow-card transition-colors duration-(--t1-duration) hover:border-border-strong"
    >
      <DateBlock c={c} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-fg-muted uppercase">{c.kind}</span>
          {c.country === null && <StatusBadge tone="info">Online</StatusBadge>}
          {statusBadge(c, pass)}
        </div>
        <h3 className="font-heading text-lg leading-snug font-medium text-fg-strong group-hover:text-fg-accent">{c.title}</h3>
        <div className="flex flex-col gap-1">
          <Meta icon={<Clock aria-hidden="true" />}>{whenShort(c)}</Meta>
          <Meta icon={c.country ? <MapPin aria-hidden="true" /> : <MonitorPlay aria-hidden="true" />}>
            {c.country ? `${c.city} · ${c.studio}` : `Online · ${c.studio}`}
          </Meta>
        </div>
        <StudentStack c={c} />
      </div>
    </Button>
  )
}

function CardSkeleton() {
  return (
    <div className="flex gap-4 rounded-card border border-border bg-surface p-4">
      <Skeleton className="h-20 w-16 shrink-0" />
      <div className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-8 w-32" />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- explore

type DemoState = 'full' | 'loading' | 'empty' | 'error'

interface Filters {
  range: DateRange
  city: string | null
  format: string
  disciplines: Discipline[]
}

const NO_FILTERS: Filters = { range: {}, city: null, format: 'all', disciplines: [] }

function Explore({
  query,
  passes,
  filters,
  setFilters,
  href,
}: {
  query: string
  passes: Pass[]
  filters: Filters
  setFilters: (f: Filters) => void
  href: (id: string) => string
}) {
  const [layout, setLayout] = useState('list')
  const [demo, setDemo] = useState<DemoState>('full')
  const [selected, setSelected] = useState<WorldMapSelection | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const from = filters.range.from && localDayKey(filters.range.from)
    const to = filters.range.to && localDayKey(filters.range.to)
    return CLASSES.filter((c) => {
      const day = dayKey(c.start, c.tz)
      if (from && day < from) return false
      if (to && day > to) return false
      if (filters.city && c.city !== filters.city) return false
      if (filters.format === 'person' && !c.country) return false
      if (filters.format === 'online' && c.country) return false
      if (filters.disciplines.length && !filters.disciplines.some((d) => c.disciplines.includes(d))) return false
      return !q || `${c.title} ${c.city} ${c.studio} ${c.kind} ${c.disciplines.join(' ')}`.toLowerCase().includes(q)
    })
  }, [query, filters])

  const shown = demo === 'empty' ? [] : results
  const markers = shown.flatMap((c) => (typeof c.lat === 'number' && typeof c.lng === 'number' ? [{ id: c.id, lat: c.lat, lng: c.lng, label: c.city, description: c.title }] : []))
  const selectedClass = selected?.type === 'marker' ? CLASSES.find((c) => c.id === selected.id) : null
  const passFor = (id: string) => passes.find((p) => p.classId === id)
  const filtered = !!(filters.range.from || filters.city || filters.format !== 'all' || filters.disciplines.length)

  let body: ReactNode
  if (demo === 'loading') {
    body = (
      <div className="grid gap-4 md:grid-cols-2" role="status" aria-busy="true" aria-label="Loading classes">
        {Array.from({ length: 4 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    )
  } else if (demo === 'error') {
    body = <LoadError title="Classes unavailable" message="We could not load classes. Check your connection and try again." onRetry={() => setDemo('full')} />
  } else if (shown.length === 0) {
    body = (
      <Card className="shadow-none">
        <EmptyState
          icon={<SearchX />}
          title="No classes match your filters"
          description="Try a different city, discipline or date range, or browse every upcoming class."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(NO_FILTERS)
                setDemo('full')
              }}
            >
              Clear filters
            </Button>
          }
        />
      </Card>
    )
  } else if (layout === 'map') {
    body = (
      <div className="flex flex-col gap-4">
        {/* ponytail: WorldMap labels pile up below ~640px, so small screens scroll the map sideways inside the card */}
        <Card className="overflow-x-auto p-2 sm:p-4">
          <WorldMap className="w-full min-w-[640px]" aria-label="Studio locations" markers={markers} selected={selected} onSelect={setSelected} />
        </Card>
        <div aria-live="polite">
          {selectedClass ? (
            <div className="max-w-xl">
              <ClassCard c={selectedClass} pass={passFor(selectedClass.id)} href={href(selectedClass.id)} />
            </div>
          ) : (
            <p className="text-sm text-fg-muted">
              Select a studio marker to preview the class. {shown.length - markers.length > 0 && `${shown.length - markers.length} online classes are not on the map.`}
            </p>
          )}
        </div>
      </div>
    )
  } else {
    body = (
      <ul className="grid gap-4 md:grid-cols-2" aria-label="Classes">
        {shown.map((c) => (
          <li key={c.id} className="flex">
            <ClassCard c={c} pass={passFor(c.id)} href={href(c.id)} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Heading as="h2" className="text-3xl">Explore classes</Heading>
          <p className="mt-1 text-fg-muted">Workshops, courses and open studios at Atelier Nine studios around the world.</p>
        </div>
        <div className="flex flex-col items-start gap-1.5 rounded-control border border-dashed border-border-strong px-2 py-1.5 sm:flex-row sm:items-center">
          <span className="text-xs text-fg-muted">Demo state</span>
          <SegmentedControl
            size="sm"
            aria-label="Demo state"
            value={demo}
            onValueChange={(v) => setDemo(v as DemoState)}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'loading', label: 'Loading' },
              { value: 'empty', label: 'Empty' },
              { value: 'error', label: 'Error' },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <Field label="Class dates" hideLabel className="w-full lg:w-64">
            <DateRangePicker
              value={filters.range}
              onValueChange={(range) => setFilters({ ...filters, range })}
              defaultMonth={new Date(2027, 0, 1)}
              labels={{ placeholder: 'Any date' }}
              className="w-full"
            />
          </Field>
          {/* A button that opens a searchable list: a filter is picked, not typed, so the whole control is a click target. */}
          <SearchSelect
            aria-label="City"
            placeholder="All cities"
            options={CITY_OPTIONS}
            value={filters.city}
            onValueChange={(city) => setFilters({ ...filters, city })}
            clearable
            className="w-full lg:w-52"
          />
          <Field label="Format" hideLabel>
            <SegmentedControl
              value={filters.format}
              onValueChange={(format) => setFilters({ ...filters, format })}
              options={[
                { value: 'all', label: 'All' },
                { value: 'person', label: 'In person' },
                { value: 'online', label: 'Online' },
              ]}
            />
          </Field>
          <SegmentedControl
            aria-label="Layout"
            value={layout}
            onValueChange={setLayout}
            className="lg:ml-auto"
            options={[
              { value: 'list', label: <span className="flex items-center gap-1.5"><LayoutList aria-hidden="true" className="size-4" />List</span> },
              { value: 'map', label: <span className="flex items-center gap-1.5"><MapIcon aria-hidden="true" className="size-4" />Map</span> },
            ]}
          />
        </div>
        <div role="group" aria-label="Disciplines" className="flex flex-wrap items-center gap-2">
          {DISCIPLINES.map((d) => (
            <ToggleChip
              key={d}
              pressed={filters.disciplines.includes(d)}
              onPressedChange={(on) =>
                setFilters({ ...filters, disciplines: on ? [...filters.disciplines, d] : filters.disciplines.filter((x) => x !== d) })
              }
            >
              {d}
            </ToggleChip>
          ))}
          {filtered && (
            <Button variant="link" size="sm" onClick={() => setFilters(NO_FILTERS)}>
              Reset filters
            </Button>
          )}
        </div>
      </div>

      {demo === 'full' && (
        <p className="-mb-2 text-sm text-fg-muted" aria-live="polite">
          {results.length} {results.length === 1 ? 'class' : 'classes'}
        </p>
      )}
      {body}
    </div>
  )
}

// ---------------------------------------------------------------- class detail

const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace('.000', '')
const where = (c: StudioClass) => (c.country ? `${c.venue}, ${c.city}` : 'Online')

function icsFile(c: StudioClass) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Nine//Classes//EN',
    'BEGIN:VEVENT',
    `UID:${c.id}@ateliernine.example`,
    `DTSTAMP:${stamp(c.start)}`,
    `DTSTART:${stamp(c.start)}`,
    `DTEND:${stamp(c.end)}`,
    `SUMMARY:${c.title}`,
    `LOCATION:${where(c)}`,
    `URL:${classUrl(c)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = `${c.id}.ics`
  a.click()
  URL.revokeObjectURL(a.href)
}

function googleCalendarUrl(c: StudioClass) {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: c.title, dates: `${stamp(c.start)}/${stamp(c.end)}`, details: classUrl(c), location: where(c) })
  return `https://calendar.google.com/calendar/render?${p}`
}

function ClassDetail({
  c,
  pass,
  onBack,
  onBook,
  onShowPass,
}: {
  c: StudioClass
  pass?: Pass
  onBack: () => void
  onBook: () => void
  onShowPass: (p: Pass) => void
}) {
  const left = spotsLeft(c, !!pass)
  const full = isFull(c)
  const startMs = new Date(c.start).getTime()
  const endMs = new Date(c.end).getTime()
  const multiDay = dayKey(c.start, c.tz) !== dayKey(c.end, c.tz)
  const showViewer = VIEWER_TZ !== c.tz

  return (
    <div className="flex flex-col gap-6">
      <BackLink onClick={onBack} className="self-start">
        All classes
      </BackLink>

      <div className="relative flex h-44 flex-col justify-between overflow-hidden rounded-card bg-linear-to-br from-accent-active to-accent p-5 text-accent-fg sm:h-60 sm:p-8">
        <div aria-hidden="true" className="absolute -top-6 -right-6 text-accent-fg/15 [&>svg]:size-48 sm:[&>svg]:size-72">
          {KIND_ICON[c.kind]}
        </div>
        <span className="relative text-sm font-medium tracking-widest uppercase">{c.kind} · {c.studio}</span>
        <div className="relative flex items-end justify-between gap-4">
          <span className="font-heading text-5xl leading-none font-medium sm:text-7xl">{fmt(c.start, c.tz, { day: 'numeric' })}</span>
          <span className="text-right text-sm sm:text-base">
            {fmt(c.start, c.tz, { month: 'long', year: 'numeric' })}
            <br />
            {c.city}
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {c.country === null && <StatusBadge tone="info">Online</StatusBadge>}
              {statusBadge(c, pass)}
              {c.disciplines.map((d) => (
                <Badge key={d}>{d}</Badge>
              ))}
            </div>
            <Heading as="h2" className="text-3xl sm:text-4xl">{c.title}</Heading>
            <p className="max-w-2xl leading-relaxed text-fg">{ABOUT[c.kind](c)}</p>
          </div>

          <section aria-labelledby="cb-schedule" className="flex flex-col gap-3">
            <SectionLabel id="cb-schedule">Schedule</SectionLabel>
            <Card className="p-4 shadow-none sm:p-5">
              <DetailList
                className="sm:[&>div]:grid-cols-[8rem_1fr]"
                items={AGENDA[c.kind].map(([min, title]) => ({
                  // negative offsets count back from the end (multi-day classes)
                  label: fmt(new Date((min < 0 ? endMs : startMs) + min * 60_000).toISOString(), c.tz, multiDay ? { weekday: 'short', hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' }),
                  value: title,
                }))}
              />
            </Card>
          </section>

          <section aria-labelledby="cb-teachers" className="flex flex-col gap-3">
            <SectionLabel id="cb-teachers">Teachers</SectionLabel>
            <ul className="flex flex-wrap gap-3">
              {c.teachers.map((t, i) => (
                <li key={t} className="flex items-center gap-3 rounded-card border border-border bg-surface py-2 pr-4 pl-2">
                  <Avatar name={t} />
                  <span className="flex flex-col">
                    <span className="text-sm font-medium text-fg-strong">{t}</span>
                    <span className="text-xs text-fg-muted">{i === 0 ? `Lead teacher, ${c.studio}` : 'Resident artist'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside aria-label="Booking" className="lg:sticky lg:top-4 lg:self-start">
          <Card className="flex flex-col gap-5 p-5">
            <div className="flex flex-col gap-4">
              <div className="flex gap-3">
                <CalendarDays aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-muted" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm text-fg-strong">{whenLong(c)}</span>
                  {showViewer && <span className="text-xs text-fg-muted">Your time: {whenLong(c, VIEWER_TZ)}</span>}
                </div>
                <Tooltip content={`Times are shown in the studio's timezone (${c.tz}).`}>
                  <IconButton aria-label="About the timezone" variant="ghost" size="sm" className="-mt-1 ml-auto shrink-0">
                    <Globe aria-hidden="true" className="size-4" />
                  </IconButton>
                </Tooltip>
              </div>
              <div className="flex gap-3">
                {c.country ? <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-muted" /> : <MonitorPlay aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-muted" />}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm text-fg-strong">{c.venue}</span>
                  <span className="text-xs text-fg-muted">{c.country ? c.city : 'Link sent with your pass'}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Users aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-muted" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="text-sm text-fg-strong">Hosted by {c.studio}</span>
                  <ProgressBar aria-label="Spots booked" value={Math.min(c.capacity, c.booked + (pass ? 1 : 0))} max={c.capacity} tone={full ? 'danger' : 'accent'} />
                  <span className="text-xs text-fg-muted">{full ? 'Fully booked · waitlist open' : `${left} of ${c.capacity} spots left`}</span>
                </div>
                <Tooltip content="Cancel up to 48 hours before the start and your spot goes to the waitlist.">
                  <IconButton aria-label="About spots" variant="ghost" size="sm" className="-mt-1 shrink-0">
                    <Info aria-hidden="true" className="size-4" />
                  </IconButton>
                </Tooltip>
              </div>
            </div>

            <Separator />

            {pass ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-fg">
                  {pass.status === 'confirmed' ? "You're booked. Show your pass at the front desk." : "You're on the waitlist. We'll email you if a spot opens."}
                </p>
                <Button onClick={() => onShowPass(pass)}>
                  <PassIcon aria-hidden="true" className="size-4" />
                  Show pass
                </Button>
              </div>
            ) : (
              <Button size="lg" variant={full ? 'secondary' : 'primary'} onClick={onBook}>
                {full ? 'Join the waitlist' : 'Book a spot'}
              </Button>
            )}

            <div className="flex flex-wrap gap-2">
              <Popover>
                <PopoverTrigger render={<Button variant="secondary" size="sm" />}>
                  <CalendarPlus aria-hidden="true" className="size-4" />
                  Add to calendar
                </PopoverTrigger>
                <PopoverContent align="start">
                  <PopoverTitle>Add to calendar</PopoverTitle>
                  <PopoverDescription>Times are saved in UTC, so your calendar shows them in your own timezone.</PopoverDescription>
                  <div className="mt-3 flex flex-col gap-1">
                    <Button variant="ghost" size="sm" className="justify-start" render={<a href={googleCalendarUrl(c)} target="_blank" rel="noreferrer" />}>
                      Google Calendar
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start" onClick={() => icsFile(c)}>
                      Apple or Outlook (.ics)
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              <CopyButton value={classUrl(c)} variant="secondary" size="sm">
                Copy link
              </CopyButton>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- booking

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EVM = /^0x[0-9a-fA-F]{40}$/

interface BookingForm {
  name: string
  email: string
  country: string | null
  extras: string[]
  reminders: boolean
  wallet: string
}

function validate(f: BookingForm) {
  const errors: Partial<Record<keyof BookingForm, string>> = {}
  if (f.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!EMAIL.test(f.email.trim())) errors.email = 'Enter a valid email address, e.g. noor@example.com.'
  if (!f.country) errors.country = 'Pick the country you live in.'
  if (f.extras.length === 0) errors.extras = 'Add a kit or tell us you bring your own materials.'
  if (f.wallet.trim() && !EVM.test(f.wallet.trim())) errors.wallet = 'Enter a 0x address with 40 hex characters, or leave it empty.'
  return errors
}

function BookingDialog({
  c,
  open,
  onOpenChange,
  onDone,
}: {
  c: StudioClass
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: (form: BookingForm) => void
}) {
  const [form, setForm] = useState<BookingForm>({ name: '', email: '', country: null, extras: [], reminders: true, wallet: '' })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const errors = submitted ? validate(form) : {}
  const set = <K extends keyof BookingForm>(k: K, v: BookingForm[K]) => setForm((f) => ({ ...f, [k]: v }))

  function submit(ev: FormEvent) {
    ev.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(form)).length) return
    setSaving(true)
    // ponytail: fake network delay so the loading state is visible
    setTimeout(() => {
      setSaving(false)
      onDone(form)
    }, 700)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isFull(c) ? 'Join the waitlist' : 'Book a spot'}
      description={`${c.title} · ${fmt(c.start, c.tz, { day: 'numeric', month: 'short', year: 'numeric' })}`}
      className="max-w-xl"
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={errors.name}>
            <Input autoComplete="name" value={form.name} onChange={(ev) => set('name', ev.target.value)} placeholder={ME} />
          </Field>
          <Field label="Email" required error={errors.email}>
            <Input type="email" autoComplete="email" value={form.email} onChange={(ev) => set('email', ev.target.value)} placeholder="noor@example.com" />
          </Field>
        </div>
        <Field label="Country of residence" required error={errors.country}>
          <CountrySelect value={form.country} onValueChange={(v) => set('country', v)} />
        </Field>
        <Field label="Materials and add-ons" error={errors.extras}>
          <CheckboxList
            options={addOns(c).map((s) => ({ value: s, label: s }))}
            value={form.extras}
            onValueChange={(v) => set('extras', v)}
          />
        </Field>
        <EvmAddressInput
          label="Wallet for a digital attendance badge"
          description="Optional. We send a badge for your portfolio to this address after the class."
          value={form.wallet}
          onValueChange={(v) => set('wallet', v)}
          error={errors.wallet}
        />
        <Switch label="Send me reminders" checked={form.reminders} onCheckedChange={(v) => set('reminders', v)} />
        <ModalFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {isFull(c) ? 'Join waitlist' : 'Book and get my pass'}
          </Button>
        </ModalFooter>
      </form>
    </Dialog>
  )
}

// ---------------------------------------------------------------- my bookings

function MyBookings({
  passes,
  onShow,
  onCancel,
  href,
  onExplore,
}: {
  passes: Pass[]
  onShow: (p: Pass) => void
  onCancel: (p: Pass) => void
  href: (id: string) => string
  onExplore: () => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Heading as="h2" className="text-3xl">My bookings</Heading>
        <p className="mt-1 text-fg-muted">Show your pass at the front desk. Cancel early so someone on the waitlist gets your spot.</p>
      </div>
      {passes.length === 0 ? (
        <Card className="shadow-none">
          <EmptyState icon={<PassIcon />} title="No bookings yet" description="Book a class and your pass shows up here." action={<Button onClick={onExplore}>Explore classes</Button>} />
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {passes.map((p) => {
            const c = CLASSES.find((x) => x.id === p.classId)
            if (!c) return null
            return (
              <li key={p.code}>
                <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <DateBlock c={c} />
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {p.status === 'confirmed' ? <StatusBadge tone="success">Confirmed</StatusBadge> : <StatusBadge tone="warning">On waitlist</StatusBadge>}
                        <span className="font-mono text-xs text-fg-muted">{p.code}</span>
                      </div>
                      <h3 className="font-heading text-lg leading-snug font-medium text-fg-strong">
                        <Button variant="plain" render={<a href={href(c.id)} />} className="block text-left font-medium whitespace-normal hover:text-fg-accent">
                          {c.title}
                        </Button>
                      </h3>
                      <Meta icon={<Clock aria-hidden="true" />}>{whenShort(c)}</Meta>
                      <Meta icon={c.country ? <MapPin aria-hidden="true" /> : <MonitorPlay aria-hidden="true" />}>{where(c)}</Meta>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:shrink-0">
                    <Button variant="secondary" className="flex-1 sm:flex-none" onClick={() => onShow(p)}>
                      <PassIcon aria-hidden="true" className="size-4" />
                      Show pass
                    </Button>
                    <ConfirmDialog
                      trigger={
                        <Button variant="ghost" className="flex-1 sm:flex-none">
                          Cancel
                        </Button>
                      }
                      title={p.status === 'confirmed' ? 'Cancel your booking?' : 'Leave the waitlist?'}
                      description={`Your spot in ${c.title} goes to the next person on the waitlist. You can book again while spots are left.`}
                      tone="danger"
                      labels={{ confirm: p.status === 'confirmed' ? 'Cancel booking' : 'Leave waitlist', cancel: 'Keep it' }}
                      onConfirm={() => onCancel(p)}
                    />
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- teach

const FORMATS = [
  { value: 'person', title: 'In person', description: 'In one of the studio rooms.', icon: <MapPin className="size-5" /> },
  { value: 'online', title: 'Online', description: 'Live video with chat.', icon: <MonitorPlay className="size-5" /> },
  { value: 'hybrid', title: 'Hybrid', description: 'Studio room plus a stream.', icon: <Globe className="size-5" /> },
]

function Teach() {
  const [title, setTitle] = useState('')
  const [about, setAbout] = useState('')
  const [studio, setStudio] = useState(STUDIOS[0] ?? '')
  const [range, setRange] = useState<DateRange>({})
  const [capacity, setCapacity] = useState(12)
  const [format, setFormat] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const titleError = submitted && title.trim().length < 4 ? 'Give your class a title of at least 4 characters.' : null
  const dateError = submitted && !range.from ? 'Pick the class dates.' : null
  const formatError = submitted && !format ? 'Pick how the class runs.' : null

  function submit(ev: FormEvent) {
    ev.preventDefault()
    setSubmitted(true)
    if (title.trim().length < 4 || !range.from || !format) return
    toast.success('Class proposal sent', { description: `${title.trim()} goes live once ${studio} confirms a room.` })
    setTitle('')
    setAbout('')
    setRange({})
    setFormat('')
    setSubmitted(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Heading as="h2" className="text-3xl">Teach a class</Heading>
        <p className="mt-1 text-fg-muted">Studio managers review every proposal within two working days.</p>
      </div>
      <form noValidate onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Card className="flex flex-col gap-5 p-5 sm:p-6">
          <Field label="Class title" required error={titleError}>
            <Input value={title} onChange={(ev) => setTitle(ev.target.value)} placeholder="Linocut for beginners" />
          </Field>
          <Field label="Description" description="What will people make or learn? Markdown is supported.">
            <Textarea rows={4} value={about} onChange={(ev) => setAbout(ev.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Studio">
              <Select value={studio} onChange={(ev) => setStudio(ev.target.value)}>
                {STUDIOS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Dates" required error={dateError}>
              <DateRangePicker value={range} onValueChange={setRange} defaultMonth={new Date(2027, 0, 1)} className="w-full" />
            </Field>
          </div>
          <Field label="Format" required error={formatError}>
            <TileGroup options={FORMATS} value={format} onValueChange={setFormat} className="sm:grid-cols-3" />
          </Field>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-fg-strong" aria-hidden="true">Group size</span>
              <span className="font-heading text-lg font-semibold text-fg-strong">{capacity}</span>
            </div>
            <Field label="Group size" hideLabel>
              <Slider min={4} max={40} step={1} value={capacity} onValueChange={setCapacity} />
            </Field>
            <div className="flex justify-between text-xs text-fg-muted">
              <span>4</span>
              <span>40</span>
            </div>
          </div>
        </Card>
        <div className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
          <Card className="flex flex-col gap-3 p-5">
            <SectionLabel as="h3">Preview</SectionLabel>
            <p className="font-heading text-lg font-medium break-words text-fg-strong">{title.trim() || 'Untitled class'}</p>
            <DetailList
              className="[&>div]:grid-cols-[5.5rem_1fr] [&>div]:gap-3"
              items={[
                { label: 'Studio', value: studio },
                { label: 'Format', value: FORMATS.find((f) => f.value === format)?.title ?? 'Not set' },
                { label: 'Group size', value: `${capacity} people` },
                {
                  label: 'Dates',
                  value: range.from
                    ? [range.from, range.to].filter(Boolean).map((d) => new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short' }).format(d)).join(' – ')
                    : 'Not set',
                },
              ]}
            />
          </Card>
          <Button type="submit" size="lg">
            Send proposal
          </Button>
        </div>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------- shell

type View = 'explore' | 'bookings' | 'teach'

export default function ClassBooking() {
  const [view, setView] = useState<View>('explore')
  // The open class lives in the URL, so class cards are links (new tab works) and Back closes the detail.
  const [openId, classHref, setOpenId] = useHashParam('class')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [passes, setPasses] = useState<Pass[]>([{ code: 'A9-VIE-7K3M2Q', classId: 'vie-wheel', name: ME, status: 'confirmed' }])
  const [booking, setBooking] = useState(false)
  const [qr, setQr] = useState<{ pass: Pass; open: boolean } | null>(null)

  const openClass = openId ? CLASSES.find((c) => c.id === openId) : null
  const go = (v: View) => {
    setView(v)
    if (openId) setOpenId(null)
  }

  function booked(c: StudioClass, form: BookingForm) {
    const pass: Pass = { code: newPassCode(c.id), classId: c.id, name: form.name.trim(), status: isFull(c) ? 'waitlist' : 'confirmed' }
    setPasses((ps) => [...ps, pass])
    setBooking(false)
    setQr({ pass, open: true })
    toast.success(pass.status === 'confirmed' ? "You're booked" : "You're on the waitlist", {
      description: `${c.title}. We sent a confirmation to ${form.email.trim()}.`,
    })
  }

  const qrClass = qr && CLASSES.find((c) => c.id === qr.pass.classId)

  return (
    <div className="flex min-h-[44rem] flex-col bg-background text-fg">
      <Toaster />
      <header className="border-b border-border bg-surface">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <Button variant="plain" onClick={() => go('explore')} className="flex rounded-control">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-control bg-accent font-heading text-sm font-medium text-accent-fg">
              A9
            </span>
            <span className="font-heading text-lg font-medium text-fg-strong">
              Atelier Nine<span className="text-accent">.</span>
            </span>
          </Button>
          <NavTabs aria-label="Atelier Nine" className="order-4 w-full shadow-none md:order-none md:w-auto">
            {(
              [
                ['explore', 'Explore'],
                ['bookings', `My bookings${passes.length ? ` (${passes.length})` : ''}`],
                ['teach', 'Teach'],
              ] as const
            ).map(([v, label]) => (
              <NavTab key={v} active={view === v} onClick={() => go(v)}>
                {label}
              </NavTab>
            ))}
          </NavTabs>
          <div className="order-3 w-full md:order-none md:ml-auto md:w-64">
            <SearchInput
              aria-label="Search classes"
              placeholder="Search classes"
              value={query}
              onValueChange={(q) => {
                setQuery(q)
                if (view !== 'explore' || openId) go('explore')
              }}
              className="w-full"
            />
          </div>
          <Avatar name={ME} className="order-2 ml-auto shrink-0 md:order-none md:ml-0" />
        </div>
      </header>

      <div className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {openClass ? (
          <ClassDetail
            c={openClass}
            pass={passes.find((p) => p.classId === openClass.id)}
            onBack={() => setOpenId(null)}
            onBook={() => setBooking(true)}
            onShowPass={(p) => setQr({ pass: p, open: true })}
          />
        ) : view === 'explore' ? (
          <Explore query={query} passes={passes} filters={filters} setFilters={setFilters} href={classHref} />
        ) : view === 'bookings' ? (
          <MyBookings
            passes={passes}
            onShow={(p) => setQr({ pass: p, open: true })}
            onCancel={(p) => {
              setPasses((ps) => ps.filter((x) => x.code !== p.code))
              toast('Booking cancelled', { description: 'Your spot went to the next person on the waitlist.' })
            }}
            href={classHref}
            onExplore={() => go('explore')}
          />
        ) : (
          <Teach />
        )}
      </div>

      {openClass && (
        <BookingDialog key={openClass.id} c={openClass} open={booking} onOpenChange={setBooking} onDone={(f) => booked(openClass, f)} />
      )}
      {qr && qrClass && (
        <QrCodeDialog
          open={qr.open}
          onOpenChange={(o) => setQr({ ...qr, open: o })}
          value={passUrl(qr.pass.code)}
          filename={`pass-${qr.pass.code}`}
          title={`Class pass · ${qrClass.title}`}
        />
      )}
    </div>
  )
}
