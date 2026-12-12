import { Avatar } from '@avalancheteam1/ui/avatar'
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { Card } from '@avalancheteam1/ui/card'
import { ConfirmDialog } from '@avalancheteam1/ui/confirm-dialog'
import { CopyField } from '@avalancheteam1/ui/copy-field'
import { CountrySelect } from '@avalancheteam1/ui/country-select'
import { DataTable, type Column, type Sort } from '@avalancheteam1/ui/data-table'
import { DetailList } from '@avalancheteam1/ui/detail-list'
import { Drawer } from '@avalancheteam1/ui/drawer'
import { EmptyState } from '@avalancheteam1/ui/empty-state'
import { EvmAddressInput } from '@avalancheteam1/ui/evm-address-input'
import { Field } from '@avalancheteam1/ui/field'
import { Heading } from '@avalancheteam1/ui/heading'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { Input } from '@avalancheteam1/ui/input'
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuLinkItem, MenuSeparator, MenuTrigger } from '@avalancheteam1/ui/menu'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'
import { NavTab, NavTabs } from '@avalancheteam1/ui/nav-tabs'
import { PageHeader } from '@avalancheteam1/ui/page-header'
import { ProgressBar } from '@avalancheteam1/ui/progress-bar'
import { SearchInput } from '@avalancheteam1/ui/search-input'
import { SectionLabel } from '@avalancheteam1/ui/section-label'
import { SegmentedControl } from '@avalancheteam1/ui/segmented-control'
import { Select } from '@avalancheteam1/ui/select'
import { SocialLink } from '@avalancheteam1/ui/social-link'
import { Switch } from '@avalancheteam1/ui/switch'
import { Textarea } from '@avalancheteam1/ui/textarea'
import { Toaster, toast } from '@avalancheteam1/ui/toast'
import { WorldMap } from '@avalancheteam1/ui/world-map'
import {
  Activity,
  Building2,
  Gauge,
  Inbox,
  LayoutDashboard,
  MoreHorizontal,
  Settings,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react'
import { useHashParam } from '../hash-param'

export const meta = { name: 'Admin console', description: 'People, teams and roles for a fictional company workspace.', order: 1 }

// ---------- Fake data (module level so WorldMap values stay stable) ----------

type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer'
const ROLES: Role[] = ['Owner', 'Admin', 'Editor', 'Viewer']
const ROLE_TONE = { Owner: 'success', Admin: 'info', Editor: 'warning', Viewer: 'neutral' } as const

interface Office {
  code: string
  country: string
  city: string
  admin: string
  people: number
  seats: number
  teams: number
  lat: number
  lng: number
}

const OFFICES: Office[] = [
  { code: 'AT', country: 'Austria', city: 'Vienna', admin: 'Katharina Moser', people: 46, seats: 60, teams: 6, lat: 48.21, lng: 16.37 },
  { code: 'PT', country: 'Portugal', city: 'Lisbon', admin: 'Inês Carvalho', people: 28, seats: 40, teams: 4, lat: 38.72, lng: -9.14 },
  { code: 'KE', country: 'Kenya', city: 'Nairobi', admin: 'Wanjiru Kamau', people: 35, seats: 40, teams: 5, lat: -1.29, lng: 36.82 },
  { code: 'SG', country: 'Singapore', city: 'Singapore', admin: 'Wei Ling Tan', people: 41, seats: 60, teams: 5, lat: 1.35, lng: 103.82 },
  { code: 'CA', country: 'Canada', city: 'Toronto', admin: 'Émilie Tremblay', people: 24, seats: 40, teams: 3, lat: 43.65, lng: -79.38 },
  { code: 'MX', country: 'Mexico', city: 'Mexico City', admin: 'Sofía Hernández', people: 31, seats: 50, teams: 4, lat: 19.43, lng: -99.13 },
  { code: 'JP', country: 'Japan', city: 'Tokyo', admin: 'Haruto Sato', people: 27, seats: 30, teams: 3, lat: 35.68, lng: 139.69 },
]
const OFFICE_CODES = OFFICES.map((o) => o.code)
const officeCity = (code: string) => OFFICES.find((o) => o.code === code)?.city ?? code

// People per country: offices plus remote people in countries without an office.
const PEOPLE_BY_COUNTRY: Record<string, number> = {
  ...Object.fromEntries(OFFICES.map((o) => [o.code, o.people])),
  GB: 6,
  US: 9,
  DE: 4,
  AR: 3,
}
const MAP_MARKERS = OFFICES.map((o) => ({ id: o.code, lat: o.lat, lng: o.lng, label: o.city, description: `Lumen ${o.city} office` }))

interface Person {
  id: string
  name: string
  office: string
  role: Role
  started: string
  projects: number
  handle: string
  wallet: string
}

const SEED: [string, string, Role, string][] = [
  ['Katharina Moser', 'AT', 'Owner', '2021-03-01'],
  ['Tobias Leitner', 'AT', 'Admin', '2022-09-12'],
  ['Valentina Rossi', 'AT', 'Editor', '2026-11-16'],
  ['Paul Hofer', 'AT', 'Viewer', '2026-10-05'],
  ['Inês Carvalho', 'PT', 'Admin', '2022-01-17'],
  ['Tiago Martins', 'PT', 'Editor', '2025-06-02'],
  ['Joana Ribeiro', 'PT', 'Viewer', '2026-09-21'],
  ['Wanjiru Kamau', 'KE', 'Admin', '2022-04-25'],
  ['Otieno Ochieng', 'KE', 'Editor', '2024-07-08'],
  ['Achieng Njoroge', 'KE', 'Viewer', '2026-12-07'],
  ['Brian Mwangi', 'KE', 'Editor', '2025-02-14'],
  ['Wei Ling Tan', 'SG', 'Admin', '2022-08-01'],
  ['Daniel Lim', 'SG', 'Editor', '2024-10-28'],
  ['Nur Aisyah', 'SG', 'Viewer', '2026-04-13'],
  ['Rajesh Kumar', 'SG', 'Viewer', '2025-11-03'],
  ['Émilie Tremblay', 'CA', 'Admin', '2023-02-06'],
  ['Noah Campbell', 'CA', 'Editor', '2024-03-18'],
  ['Olivia Chen', 'CA', 'Viewer', '2026-07-27'],
  ['Sofía Hernández', 'MX', 'Admin', '2023-05-15'],
  ['Diego Ramírez', 'MX', 'Viewer', '2026-08-10'],
  ['Camila Torres', 'MX', 'Editor', '2025-09-22'],
  ['Haruto Sato', 'JP', 'Admin', '2023-10-02'],
  ['Yui Tanaka', 'JP', 'Editor', '2024-12-09'],
  ['Kenji Watanabe', 'JP', 'Viewer', '2026-05-19'],
  ['Aiko Nakamura', 'JP', 'Viewer', '2026-12-01'],
]

const HEX = '0123456789abcdef'
const INITIAL_PEOPLE: Person[] = SEED.map(([name, office, role, started], i) => ({
  id: String(i + 1),
  name,
  office,
  role,
  started,
  projects: (i * 5) % 13 + 1,
  handle: name
    .normalize('NFD')
    .replace(/[^A-Za-z]/g, '')
    .toLowerCase(),
  // ponytail: deterministic fake address, not a real checksum address
  wallet: '0x' + Array.from({ length: 40 }, (_, j) => HEX[(i * 7 + j * 13 + ((i + 3) * j) % 11) % 16]).join(''),
}))

const AUDIT_LOG = [
  { who: 'Achieng Njoroge', what: 'accepted an invite to the Nairobi office', when: '1 hour ago' },
  { who: 'Katharina Moser', what: "changed Daniel Lim's role to Editor", when: '4 hours ago' },
  { who: 'Haruto Sato', what: 'signed in from a new device in Osaka', when: 'Yesterday' },
  { who: 'Inês Carvalho', what: 'exported the Q4 seat usage report', when: 'Yesterday' },
  { who: 'Sofía Hernández', what: 'invited 3 people to Mexico City', when: '2 days ago' },
  { who: 'Émilie Tremblay', what: 'required two-factor sign-in for Toronto', when: '3 days ago' },
]

const STATS: { label: string; value: string; delta: string; icon: LucideIcon }[] = [
  { label: 'People', value: '252', delta: '+12 this month', icon: Users },
  { label: 'Active this week', value: '194', delta: '77% of people', icon: Activity },
  { label: 'Seats in use', value: '252 / 320', delta: '68 seats left', icon: Gauge },
  { label: 'Pending invites', value: '7', delta: '2 expire this week', icon: Inbox },
]

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
// Start dates are calendar dates: build a local Date, never parse as UTC.
function formatDate(iso: string) {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number)
  return dateFormat.format(new Date(y, m - 1, d))
}

// ---------- Shell ----------

type View = 'dashboard' | 'people' | 'offices' | 'settings'
const NAV: { id: View; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'people', label: 'People', icon: Users },
  { id: 'offices', label: 'Offices', icon: Building2 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const ME = 'Katharina Moser'

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent font-heading text-sm font-medium text-accent-fg"
      >
        L
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate font-heading font-medium text-fg-strong">Lumen Admin</p>
        <p className="truncate text-xs text-fg-muted">Lumen · Vienna office</p>
      </div>
    </div>
  )
}

export default function AdminConsole() {
  // A profile link opened in a new tab lands on People with that drawer open.
  const [personId] = useHashParam('person')
  const [view, setView] = useState<View>(personId ? 'people' : 'dashboard')
  const [people, setPeople] = useState(INITIAL_PEOPLE)

  return (
    <div className="@container">
      <Toaster position="bottom-right" />
      <div className="flex min-h-[760px] flex-col @3xl:flex-row">
        {/* Wide: sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface p-4 @3xl:flex">
          <Brand />
          <nav aria-label="Admin" className="mt-8 flex flex-col gap-1">
            {NAV.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant="plain"
                aria-current={view === id ? 'page' : undefined}
                onClick={() => setView(id)}
                className="flex h-control-md justify-start gap-3 rounded-control px-3 text-left text-sm text-fg transition-colors hover:bg-surface-hover aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-fg-strong"
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
                {id === 'people' && (
                  <span className="ml-auto text-xs text-fg tabular-nums">{people.length}</span>
                )}
              </Button>
            ))}
          </nav>
          <div className="mt-auto flex items-center gap-3 border-t border-border pt-4">
            <Avatar name={ME} size="sm" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-fg-strong">{ME}</p>
              <p className="truncate text-xs text-fg-muted">Workspace admin</p>
            </div>
          </div>
        </aside>

        {/* Narrow: top bar */}
        <div className="border-b border-border bg-surface px-4 pt-4 @3xl:hidden">
          <div className="flex items-center justify-between gap-3">
            <Brand />
            <Avatar name={ME} size="sm" />
          </div>
          <NavTabs aria-label="Admin" className="mt-3 -mx-4 px-2">
            {NAV.map(({ id, label }) => (
              <NavTab key={id} className="px-3" active={view === id} onClick={() => setView(id)}>
                {label}
              </NavTab>
            ))}
          </NavTabs>
        </div>

        <main className="min-w-0 flex-1 p-4 @lg:p-6 @5xl:p-8">
          {view === 'dashboard' && <Dashboard onNavigate={setView} />}
          {view === 'people' && <People people={people} setPeople={setPeople} />}
          {view === 'offices' && <Offices />}
          {view === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  )
}

const headerClass = '[&_h1]:text-3xl'

// ---------- Dashboard ----------

// Marker labels crowd a phone-sized map: show them from 640px up.
const wideQuery = '(min-width: 640px)'
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(wideQuery)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function Dashboard({ onNavigate }: { onNavigate: (view: View) => void }) {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(wideQuery).matches)
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className={headerClass}
        title="Dashboard"
        description="Welcome back, Katharina. Here is what changed in your workspace."
        actions={
          <Button variant="secondary" onClick={() => onNavigate('people')}>
            View people
          </Button>
        }
      />
      <ul className="grid grid-cols-2 gap-3 @lg:gap-4 @5xl:grid-cols-4">
        {STATS.map(({ label, value, delta, icon: Icon }) => (
          <li key={label}>
            <Card className="flex h-full flex-col gap-3 p-4 @lg:p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-fg-muted">{label}</p>
                <span className="hidden size-8 shrink-0 items-center justify-center rounded-control bg-accent-soft text-fg-accent @lg:flex">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>
              <p className="font-heading text-3xl font-semibold text-fg-strong tabular-nums">{value}</p>
              <p className="text-xs text-fg-muted">{delta}</p>
            </Card>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 @5xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="flex min-w-0 flex-col gap-4 p-5">
          <div>
            <Heading as="h2" className="text-xl">
              People worldwide
            </Heading>
            <p className="text-sm text-fg-muted">People per country, with office cities marked.</p>
          </div>
          <WorldMap
            className="w-full"
            aria-label="People per country"
            values={PEOPLE_BY_COUNTRY}
            markers={wide ? MAP_MARKERS : undefined}
            formatValue={(n) => (n === undefined ? 'Nobody here yet' : `${n} ${n === 1 ? 'person' : 'people'}`)}
          />
        </Card>
        <Card className="flex min-w-0 flex-col gap-4 p-5">
          <Heading as="h2" className="text-xl">
            Audit log
          </Heading>
          <ul className="flex flex-col divide-y divide-border">
            {AUDIT_LOG.map((a) => (
              <li key={a.who + a.what} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar name={a.who} size="sm" />
                <div className="min-w-0 text-sm">
                  <p className="text-fg">
                    <span className="font-medium text-fg-strong">{a.who}</span> {a.what}
                  </p>
                  <p className="text-xs text-fg-muted">{a.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

// ---------- People ----------

const ROLE_FILTERS = [{ value: 'all', label: 'All' }, ...ROLES.map((r) => ({ value: r, label: r }))]
const PAGE_SIZE = 8

function People({ people, setPeople }: { people: Person[]; setPeople: (update: (p: Person[]) => Person[]) => void }) {
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState<string | null>(null)
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<Sort | null>({ key: 'started', dir: 'desc' })
  // The open profile lives in the URL, so "Person" links open in a new tab and Back closes the drawer.
  const [personId, personHref, setPersonId] = useHashParam('person')
  const open = people.find((p) => p.id === personId) ?? null
  // Keep the last profile rendered while the drawer animates closed.
  const [viewing, setViewing] = useState<Person | null>(open)
  if (open && open !== viewing) setViewing(open)
  const [removing, setRemoving] = useState<Person | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const needle = query.trim().toLowerCase()
  const filtered = people.filter(
    (p) =>
      (!needle || p.name.toLowerCase().includes(needle) || p.handle.includes(needle)) &&
      (!country || p.office === country) &&
      (role === 'all' || p.role === role),
  )

  function filter<V>(set: (v: V) => void) {
    return (v: V) => {
      set(v)
      setPage(1)
    }
  }

  function changeRole(person: Person, next: Role) {
    if (person.role === next) return
    setPeople((all) => all.map((p) => (p.id === person.id ? { ...p, role: next } : p)))
    toast.success(`${person.name} is now ${next}`)
  }

  const columns: Column<Person>[] = [
    {
      key: 'name',
      label: 'Person',
      sortable: true,
      hideable: false,
      render: (p) => (
        <div className="flex items-center gap-3 whitespace-nowrap">
          <Avatar name={p.name} size="sm" />
          <div className="leading-tight">
            <Button variant="plain" render={<a href={personHref(p.id)} />} className="rounded-chip font-medium text-fg-strong hover:text-fg-accent">
              {p.name}
            </Button>
            <p className="text-xs text-fg-muted">@{p.handle}</p>
          </div>
        </div>
      ),
    },
    { key: 'office', label: 'Office', sortable: true, hideable: false, sortValue: (p) => officeCity(p.office), render: (p) => officeCity(p.office) },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      hideable: false,
      sortValue: (p) => ROLES.indexOf(p.role),
      render: (p) => <Badge tone={ROLE_TONE[p.role]}>{p.role}</Badge>,
    },
    {
      key: 'started',
      label: 'Start date',
      sortable: true,
      hideable: false,
      firstSortDir: 'desc',
      className: 'whitespace-nowrap',
      render: (p) => <span className="text-fg-muted">{formatDate(p.started)}</span>,
    },
    {
      key: 'actions',
      label: <span className="sr-only">Actions</span>,
      // relative: keeps the sr-only header label inside the table's scroll container (else it widens the page).
      className: 'relative w-14 text-right',
      render: (p) => (
        <Menu>
          <MenuTrigger render={<IconButton variant="ghost" size="sm" aria-label={`Actions for ${p.name}`} />}>
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </MenuTrigger>
          {/* bg-surface: MenuLabel (fg-muted) and danger items miss 4.5:1 on the default surface-2 in light theme. */}
          <MenuContent align="end" className="bg-surface">
            <MenuLinkItem href={personHref(p.id)}>View profile</MenuLinkItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuLabel>Change role</MenuLabel>
              {ROLES.map((r) => (
                <MenuCheckboxItem key={r} checked={p.role === r} onCheckedChange={() => changeRole(p, r)}>
                  {r}
                </MenuCheckboxItem>
              ))}
            </MenuGroup>
            <MenuSeparator />
            <MenuItem
              tone="danger"
              onClick={() => {
                setRemoving(p)
                setConfirmOpen(true)
              }}
            >
              Remove from workspace
            </MenuItem>
          </MenuContent>
        </Menu>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className={headerClass}
        title="People"
        description="Everyone with access to the Lumen workspace."
        actions={
          <Button onClick={() => toast.success('Invite sent', { description: 'It expires in 7 days.' })}>
            <UserPlus aria-hidden="true" className="size-4" />
            Invite people
          </Button>
        }
      />

      <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center">
        <SearchInput
          aria-label="Search people"
          placeholder="Search by name or handle"
          value={query}
          onValueChange={filter(setQuery)}
          className="@3xl:max-w-xs"
        />
        <div className="@3xl:w-56">
          <CountrySelect
            aria-label="Office country"
            placeholder="All offices"
            codes={OFFICE_CODES}
            value={country}
            onValueChange={filter(setCountry)}
          />
        </div>
        <div className="overflow-x-auto @3xl:ml-auto">
          <Field label="Role" hideLabel>
            <SegmentedControl size="sm" options={ROLE_FILTERS} value={role} onValueChange={filter(setRole)} />
          </Field>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            icon={<Users />}
            title="Nobody matches these filters"
            description="Try a different name, office or role."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setCountry(null)
                  setRole('all')
                }}
              >
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(p) => p.id}
          searchable={false}
          sort={sort}
          onSortChange={setSort}
          page={page}
          onPageChange={setPage}
          pageSize={PAGE_SIZE}
        />
      )}
      <p className="-mt-3 text-sm text-fg-muted" aria-live="polite">
        {filtered.length} of {people.length} people
      </p>

      <Drawer
        open={!!open}
        onOpenChange={(o) => !o && setPersonId(null)}
        title={viewing?.name ?? 'Person'}
        description={viewing ? `Lumen ${officeCity(viewing.office)} office` : undefined}
      >
        {viewing && <PersonDetail person={viewing} />}
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        tone="danger"
        title={`Remove ${removing?.name ?? 'this person'} from the workspace?`}
        description="They lose access to Lumen and every shared project. You can invite them again later."
        labels={{ confirm: "Remove" }}
        onConfirm={() => {
          if (!removing) return
          setPeople((all) => all.filter((p) => p.id !== removing.id))
          toast.success(`${removing.name} was removed`)
        }}
      />
    </div>
  )
}

function PersonDetail({ person }: { person: Person }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Avatar name={person.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-sm text-fg-strong">{person.handle}@lumen.example</p>
          <p className="mb-1 truncate text-sm text-fg-muted">@{person.handle}</p>
          <Badge tone={ROLE_TONE[person.role]}>{person.role}</Badge>
        </div>
      </div>
      <DetailList
        items={[
          { label: 'Office', value: officeCity(person.office) },
          { label: 'Start date', value: formatDate(person.started) },
          { label: 'Projects', value: person.projects },
        ]}
      />
      <div className="flex flex-col gap-2">
        <SectionLabel as="h3">Profiles</SectionLabel>
        <SocialLink platform="linkedin" url={`https://www.linkedin.com/in/${person.handle}`} />
        <SocialLink platform="github" url={`https://github.com/${person.handle}`} />
      </div>
      <Field label="Payout wallet">
        <CopyField labels={{ copy: 'Copy payout wallet' }} value={person.wallet} />
      </Field>
      <ModalFooter>
        <Button variant="secondary" onClick={() => toast.success(`Message sent to ${person.name}`)}>
          Send message
        </Button>
      </ModalFooter>
    </div>
  )
}

// ---------- Offices ----------

function Offices() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader className={headerClass} title="Offices" description="Seats in use at each office, against its plan limit." />
      <ul className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {OFFICES.map((o) => {
          const pct = Math.round((o.people / o.seats) * 100)
          return (
            <li key={o.code}>
              <Card className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Heading as="h2" className="text-xl">
                      {o.city}
                    </Heading>
                    <p className="text-sm text-fg-muted">{o.country}</p>
                  </div>
                  <Badge>{o.teams} teams</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar name={o.admin} size="sm" />
                  <div className="leading-tight">
                    <p className="text-sm font-medium text-fg-strong">{o.admin}</p>
                    <p className="text-xs text-fg-muted">Office admin</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-col gap-2">
                  <div className="flex items-baseline justify-between text-sm">
                    <span id={`seats-${o.code}`} className="text-fg-muted">
                      Seats in use
                    </span>
                    <span className="text-fg-strong tabular-nums">
                      {o.people} / {o.seats}
                    </span>
                  </div>
                  <ProgressBar aria-labelledby={`seats-${o.code}`} value={o.people} max={o.seats} tone={pct >= 85 ? 'warning' : 'info'} />
                </div>
              </Card>
            </li>
          )
        })}
        <li>
          <Button
            variant="plain"
            onClick={() => toast.info('New offices are added by the billing team')}
            className="flex h-full min-h-48 w-full flex-col gap-2 rounded-card border border-dashed border-border-strong p-5 text-center whitespace-normal text-fg-muted transition-colors hover:border-accent hover:text-fg-strong"
          >
            <Building2 aria-hidden="true" className="size-6" />
            <span className="font-heading font-medium text-fg-strong">Add an office</span>
            <span className="text-sm">Request seats for a new location.</span>
          </Button>
        </li>
      </ul>
    </div>
  )
}

// ---------- Settings ----------

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ADDRESS = /^0x[0-9a-fA-F]{40}$/
const INITIAL_SETTINGS = {
  name: 'Lumen',
  email: '',
  about: 'Shared workspace for the Lumen product, design and operations teams across seven offices.',
  region: 'eu-central',
  timezone: 'Europe/Vienna',
  wallet: '0x8f3a92c1e4b7d05a6c2e9f1b3d7a4c8e2f6b0d91',
  twoFactor: true,
  joinAlerts: false,
  digest: true,
}
type Errors = Partial<Record<'name' | 'email' | 'wallet', string>>

function SettingsSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card className="grid gap-6 p-5 @4xl:grid-cols-[16rem_minmax(0,1fr)] @4xl:p-6">
      <div>
        <Heading as="h2" className="text-xl" stop={false}>
          {title}
        </Heading>
        <p className="mt-1 text-sm text-fg-muted">{description}</p>
      </div>
      <div className="flex max-w-xl flex-col gap-5">{children}</div>
    </Card>
  )
}

function SettingsView() {
  const [s, setS] = useState(INITIAL_SETTINGS)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  function set<K extends keyof typeof s>(key: K, value: (typeof s)[K]) {
    setS((prev) => ({ ...prev, [key]: value }))
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const next: Errors = {}
    if (!s.name.trim()) next.name = 'Workspace name is required.'
    if (!s.email.trim()) next.email = 'Billing email is required.'
    else if (!EMAIL.test(s.email.trim())) next.email = 'Enter an email address like billing@lumen.example.'
    if (!ADDRESS.test(s.wallet.trim())) next.wallet = 'Enter a valid address: 0x followed by 40 hexadecimal characters.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSaving(true)
    await new Promise((r) => setTimeout(r, 600))
    setSaving(false)
    toast.success('Workspace settings saved')
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader className={headerClass} title="Settings" description="How the Lumen workspace looks and behaves for everyone in it." />

      <SettingsSection title="Workspace" description="Shown on the sign-in page and in every invite email.">
        <Field label="Workspace name" required error={errors.name}>
          <Input value={s.name} onChange={(e) => set('name', e.target.value)} autoComplete="organization" />
        </Field>
        <Field label="Billing email" required description="Where invoices and seat change receipts go." error={errors.email}>
          <Input type="email" value={s.email} onChange={(e) => set('email', e.target.value)} placeholder="billing@lumen.example" autoComplete="email" />
        </Field>
        <Field label="Description" description="Two or three sentences. Markdown is not supported.">
          <Textarea rows={4} value={s.about} onChange={(e) => set('about', e.target.value)} />
        </Field>
        <div className="grid gap-5 @2xl:grid-cols-2">
          <Field label="Default region" description="Where new projects store their data.">
            <Select value={s.region} onChange={(e) => set('region', e.target.value)}>
              <option value="eu-central">Europe (Frankfurt)</option>
              <option value="eu-west">Europe (Dublin)</option>
              <option value="us-east">North America (Virginia)</option>
              <option value="ap-southeast">Asia Pacific (Singapore)</option>
              <option value="ap-northeast">Asia Pacific (Tokyo)</option>
            </Select>
          </Field>
          <Field label="Time zone" description="Used for audit log timestamps.">
            <Select value={s.timezone} onChange={(e) => set('timezone', e.target.value)}>
              <option value="Europe/Vienna">Europe/Vienna (CET)</option>
              <option value="Europe/Lisbon">Europe/Lisbon (WET)</option>
              <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              <option value="America/Toronto">America/Toronto (ET)</option>
              <option value="America/Mexico_City">America/Mexico_City (CST)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
            </Select>
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title="Billing" description="Invoices for seats and add-ons are settled from this wallet.">
        <EvmAddressInput
          label="Billing wallet"
          required
          description="Use a wallet controlled by at least two workspace owners."
          value={s.wallet}
          onValueChange={(v) => set('wallet', v)}
          error={errors.wallet}
        />
      </SettingsSection>

      <SettingsSection title="Security and notifications" description="How people sign in and what you hear about it.">
        <Switch label="Require two-factor sign-in for everyone" checked={s.twoFactor} onCheckedChange={(v) => set('twoFactor', v)} />
        <Switch label="Email me when someone accepts an invite" checked={s.joinAlerts} onCheckedChange={(v) => set('joinAlerts', v)} />
        <Switch label="Send me a weekly audit log digest" checked={s.digest} onCheckedChange={(v) => set('digest', v)} />
      </SettingsSection>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setS(INITIAL_SETTINGS)
            setErrors({})
          }}
        >
          Discard changes
        </Button>
        <Button type="submit" loading={saving}>
          Save settings
        </Button>
      </div>
    </form>
  )
}
