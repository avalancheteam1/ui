import { Avatar } from '@avalancheteam1/ui/avatar'
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { Card } from '@avalancheteam1/ui/card'
import { CheckboxList } from '@avalancheteam1/ui/checkbox-list'
import { Combobox } from '@avalancheteam1/ui/combobox'
import { CopyField } from '@avalancheteam1/ui/copy-field'
import { DataTable, type Column } from '@avalancheteam1/ui/data-table'
import { DetailList } from '@avalancheteam1/ui/detail-list'
import { Dialog } from '@avalancheteam1/ui/dialog'
import { Drawer } from '@avalancheteam1/ui/drawer'
import { EmptyState } from '@avalancheteam1/ui/empty-state'
import { EvmAddressInput } from '@avalancheteam1/ui/evm-address-input'
import { Field } from '@avalancheteam1/ui/field'
import { Form, FormSubmit } from '@avalancheteam1/ui/form'
import { Heading } from '@avalancheteam1/ui/heading'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { Input } from '@avalancheteam1/ui/input'
import { Markdown } from '@avalancheteam1/ui/markdown'
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@avalancheteam1/ui/menu'
import { ModalFooter } from '@avalancheteam1/ui/modal-footer'
import { NavTab, NavTabs } from '@avalancheteam1/ui/nav-tabs'
import { PageHeader } from '@avalancheteam1/ui/page-header'
import { Pagination } from '@avalancheteam1/ui/pagination'
import { ProgressBar } from '@avalancheteam1/ui/progress-bar'
import { QrCodeDialog } from '@avalancheteam1/ui/qr-code-dialog'
import { SearchInput } from '@avalancheteam1/ui/search-input'
import { SectionLabel } from '@avalancheteam1/ui/section-label'
import { Select } from '@avalancheteam1/ui/select'
import { Slider } from '@avalancheteam1/ui/slider'
import { SocialLink } from '@avalancheteam1/ui/social-link'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@avalancheteam1/ui/tabs'
import { Textarea } from '@avalancheteam1/ui/textarea'
import { TileGroup } from '@avalancheteam1/ui/tile-group'
import { Toaster, toast } from '@avalancheteam1/ui/toast'
import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'
import {
  CalendarDays,
  Check,
  Clock,
  Database,
  Download,
  Flame,
  Globe,
  Menu as MenuIcon,
  Palette,
  Plug,
  Plus,
  QrCode,
  Star,
  Trophy,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHashParam } from '../hash-param'

export const meta = {
  name: 'Marketplace',
  description: 'A fictional plugin marketplace with listings, submissions and a review queue.',
  order: 2,
}

// ---------------------------------------------------------------- data

type CategoryId = 'productivity' | 'automation' | 'data' | 'design' | 'integrations'
type Status = 'Draft' | 'In review' | 'Approved' | 'Featured'
type Pricing = 'Free' | 'One-time' | 'Subscription'

const CATEGORIES: { id: CategoryId; name: string; icon: LucideIcon; prize: string; blurb: string }[] = [
  { id: 'productivity', name: 'Productivity', icon: Zap, prize: '$5K', blurb: 'Shortcuts, cleanup and focus tools that save designers a few minutes every hour.' },
  { id: 'automation', name: 'Automation', icon: Workflow, prize: '$5K', blurb: 'Macros, batch actions and scheduled jobs that run while nobody is watching.' },
  { id: 'data', name: 'Data', icon: Database, prize: '$5K', blurb: 'Charts, tables and realistic content bound to live sources.' },
  { id: 'design', name: 'Design', icon: Palette, prize: '$5K', blurb: 'Colour, type, grids and accessibility checks inside the canvas.' },
  { id: 'integrations', name: 'Integrations', icon: Plug, prize: '$5K', blurb: 'Bridges to trackers, chat, content systems and storage.' },
]
const categoryName = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.name ?? id

const PRICING: Pricing[] = ['Free', 'One-time', 'Subscription']

const PERMISSIONS = [
  { value: 'selection', label: 'Read the current selection' },
  { value: 'edit', label: 'Edit layers and frames' },
  { value: 'files', label: 'Read and write local files' },
  { value: 'network', label: 'Network access' },
  { value: 'clipboard', label: 'Clipboard access' },
  { value: 'storage', label: 'Store settings per document' },
]

const PEOPLE = [
  'Ruth Okafor', 'Tomas Lindqvist', 'Mira Kowalski', 'Jonah Reyes', 'Saanvi Rao', 'Henrik Dahl', 'Aiko Mori',
  'Bastien Leroy', 'Nadia Petrova', 'Caleb Turner', 'Leila Farouk', 'Oskar Brandt', 'Imani Clarke', 'Rafael Costa',
  'Greta Holm', 'Theo Laurent', 'Ana Vidal', 'Kofi Asante',
]
const PEOPLE_OPTIONS = PEOPLE.map((p) => ({ value: p, label: p }))
const ME = 'Ruth Okafor'

interface Plugin {
  id: string
  name: string
  tagline: string
  category: CategoryId
  pricing: Pricing
  status: Status
  authors: string[]
  installs: number
  installed?: boolean
  rating: number
  version: string
  updated: string
  description: string
  github?: string
  website?: string
  x?: string
}

const raw: Omit<Plugin, 'id' | 'description'>[] = [
  { name: 'Tidy Layers', tagline: 'Names, groups and sorts messy layer stacks in one click.', category: 'productivity', pricing: 'Free', status: 'Featured', authors: ['Tomas Lindqvist', 'Mira Kowalski'], installs: 48210, rating: 4.9, version: '3.2.0', updated: '2026-12-01', github: 'https://github.com/tidy-layers', website: 'https://tidylayers.example', x: 'https://x.com/tidylayers' },
  { name: 'Batchsmith', tagline: 'Record a macro once, then run it across hundreds of frames.', category: 'automation', pricing: 'One-time', status: 'Featured', authors: ['Saanvi Rao', 'Henrik Dahl', 'Kofi Asante'], installs: 31870, rating: 4.8, version: '2.0.4', updated: '2026-12-03', website: 'https://batchsmith.example', x: 'https://x.com/batchsmith' },
  { name: 'Sheetsync', tagline: 'Two-way sync between canvas tables and live spreadsheets.', category: 'data', pricing: 'Subscription', status: 'Approved', authors: ['Jonah Reyes'], installs: 22450, rating: 4.6, version: '1.8.1', updated: '2026-11-28', github: 'https://github.com/sheetsync-kiln', website: 'https://sheetsync.example' },
  { name: 'Contrast Lens', tagline: 'Checks every text layer for contrast and suggests fixes.', category: 'design', pricing: 'Free', status: 'Approved', authors: ['Aiko Mori', 'Leila Farouk'], installs: 19980, rating: 4.7, version: '1.4.0', updated: '2026-11-30', github: 'https://github.com/contrast-lens' },
  { name: 'Ticketbridge', tagline: 'Turns selected frames into tracker issues with screenshots attached.', category: 'integrations', pricing: 'Free', status: 'Approved', authors: ['Bastien Leroy', 'Nadia Petrova'], installs: 15320, rating: 4.4, version: '0.9.6', updated: '2026-12-02', website: 'https://ticketbridge.example' },
  { name: 'Palette Forge', tagline: 'Generates accessible colour ramps from a single seed colour.', category: 'design', pricing: 'One-time', status: 'Approved', authors: ['Greta Holm'], installs: 12940, rating: 4.5, version: '2.1.0', updated: '2026-11-25', x: 'https://x.com/paletteforge' },
  { name: 'Focus Timer', tagline: 'Hides panels and mutes notifications during focus sessions.', category: 'productivity', pricing: 'Free', status: 'In review', authors: ['Caleb Turner', 'Ruth Okafor'], installs: 0, rating: 0, version: '1.0.0', updated: '2026-12-06', github: 'https://github.com/focus-timer-kiln' },
  { name: 'Chart Kit', tagline: 'Native, editable charts bound to CSV or JSON sources.', category: 'data', pricing: 'Subscription', status: 'In review', authors: ['Imani Clarke', 'Rafael Costa'], installs: 0, rating: 0, version: '1.0.0', updated: '2026-12-05', website: 'https://chartkit.example' },
  { name: 'Redline', tagline: 'Spacing, sizes and token annotations for developer handoff.', category: 'productivity', pricing: 'Free', status: 'Approved', authors: ['Theo Laurent'], installs: 9870, rating: 4.3, version: '1.2.3', updated: '2026-11-20', github: 'https://github.com/redline-kiln', website: 'https://redline.example' },
  { name: 'Rename Ritual', tagline: 'Rule-based bulk renaming with patterns, counters and previews.', category: 'automation', pricing: 'Free', status: 'In review', authors: ['Oskar Brandt', 'Ana Vidal'], installs: 0, rating: 0, version: '0.8.0', updated: '2026-12-07', github: 'https://github.com/rename-ritual' },
  { name: 'Copydeck', tagline: 'Pulls approved copy from your content system into text layers.', category: 'integrations', pricing: 'Subscription', status: 'In review', authors: ['Leila Farouk', 'Jonah Reyes', 'Ruth Okafor'], installs: 0, rating: 0, version: '1.0.0', updated: '2026-12-08', website: 'https://copydeck.example', x: 'https://x.com/copydeck' },
  { name: 'Grid Whisperer', tagline: 'Suggests layout grids from the content already on the frame.', category: 'design', pricing: 'Free', status: 'Draft', authors: ['Mira Kowalski'], installs: 0, rating: 0, version: '0.3.0', updated: '2026-12-09', github: 'https://github.com/grid-whisperer' },
  { name: 'Lorem Atlas', tagline: 'Realistic placeholder people, places and prices in 30 locales.', category: 'data', pricing: 'Free', status: 'In review', authors: ['Kofi Asante', 'Saanvi Rao'], installs: 0, rating: 0, version: '1.0.0', updated: '2026-12-08', website: 'https://lorematlas.example' },
  { name: 'Nightshift', tagline: 'Exports and uploads assets on a schedule while you sleep.', category: 'automation', pricing: 'One-time', status: 'Draft', authors: ['Henrik Dahl', 'Greta Holm'], installs: 0, rating: 0, version: '0.5.1', updated: '2026-12-09', x: 'https://x.com/nightshiftkiln' },
  { name: 'Handoff Hooks', tagline: 'Posts to your team chat whenever a frame is marked ready.', category: 'integrations', pricing: 'Free', status: 'Draft', authors: ['Nadia Petrova', 'Caleb Turner'], installs: 0, rating: 0, version: '0.2.0', updated: '2026-12-10', github: 'https://github.com/handoff-hooks' },
]

function describe(p: (typeof raw)[number]) {
  return `## What it does

**${p.name}** is a ${categoryName(p.category).toLowerCase()} plugin for Kiln. ${p.tagline}

- Works offline, no account needed
- Every change is a single undo step
- Open source under the MIT licence

## Permissions

Reads the current selection and edits layer names. Network access is only used when you connect an external account.

> Version ${p.version} adds keyboard shortcuts and a settings panel.`
}

const INITIAL_PLUGINS: Plugin[] = raw.map((p, i) => ({ ...p, id: `p${i + 1}`, description: describe(p) }))

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')

const CRITERIA = ['Quality', 'Security', 'Documentation', 'UX']

interface Score {
  values: number[]
  feedback: string
}

const INITIAL_SCORES: Record<string, Score> = {
  p1: { values: [9, 9, 8, 9], feedback: 'Rock solid. Undo behaviour is exemplary.' },
  p2: { values: [9, 8, 8, 8], feedback: 'Great macro recorder. Document the file access better.' },
  p3: { values: [8, 7, 8, 7], feedback: 'Explain why the sync token is stored per document.' },
  p4: { values: [8, 9, 9, 9], feedback: 'Clear, fast and well documented.' },
  p5: { values: [7, 8, 6, 8], feedback: '' },
  p7: { values: [7, 9, 7, 8], feedback: 'Simple and safe. Add a settings screenshot.' },
  p10: { values: [6, 8, 5, 6], feedback: '' },
}

const STATUS_TONE: Record<Status, 'neutral' | 'info' | 'success'> = {
  Draft: 'neutral',
  'In review': 'info',
  Approved: 'success',
  Featured: 'success',
}

function StatusBadge({ status }: { status: Status }) {
  const Icon = status === 'Featured' ? Star : status === 'Approved' ? Check : null
  return (
    <Badge tone={STATUS_TONE[status]}>
      {Icon && <Icon aria-hidden="true" className="size-3" />}
      {status}
    </Badge>
  )
}

const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
const formatDate = (iso: string) => {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number)
  return dateFmt.format(new Date(y, m - 1, d))
}
const numberFmt = new Intl.NumberFormat('en')
const average = (s: Score) => s.values.reduce((a, b) => a + b, 0) / s.values.length

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

// ---------------------------------------------------------------- app

type View = 'awards' | 'plugins' | 'partners'
type AwardTab = 'overview' | 'plugins' | 'review'

const VIEWS: { id: View; label: string }[] = [
  { id: 'awards', label: 'Awards' },
  { id: 'plugins', label: 'Plugins' },
  { id: 'partners', label: 'Partners' },
]

export default function Marketplace() {
  const [view, setView] = useState<View>('awards')
  const [awardTab, setAwardTab] = useState<AwardTab>('overview')
  const [plugins, setPlugins] = useState(INITIAL_PLUGINS)
  const [scores, setScores] = useState(INITIAL_SCORES)
  // The open plugin lives in the URL, so plugin cards are links (new tab works) and Back closes the dialog.
  const [openId, pluginHref, setOpenId] = useHashParam('plugin')
  const [submitOpen, setSubmitOpen] = useState(false)
  const [mineOnly, setMineOnly] = useState(false)

  const openPlugin = plugins.find((p) => p.id === openId)

  function go(next: View, mine = false) {
    setView(next)
    setMineOnly(mine)
  }

  function toggleInstall(id: string) {
    setPlugins((all) =>
      all.map((p) => (p.id === id ? { ...p, installed: !p.installed, installs: p.installs + (p.installed ? -1 : 1) } : p)),
    )
  }

  function addPlugin(p: Plugin) {
    setPlugins((all) => [p, ...all])
    setSubmitOpen(false)
    setView('awards')
    setAwardTab('plugins')
    toast.success('Plugin submitted', { description: `${p.name} is now in the ${categoryName(p.category)} review queue.` })
  }

  const browser = (
    <PluginBrowser
      plugins={mineOnly ? plugins.filter((p) => p.authors.includes(ME)) : plugins}
      href={pluginHref}
      onSubmit={() => setSubmitOpen(true)}
    />
  )

  return (
    <div className="min-h-[720px] bg-background text-fg">
      <Toaster />
      <TopBar view={view} onNavigate={go} onSubmit={() => setSubmitOpen(true)} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {view === 'awards' && (
          <>
            <Hero onSubmit={() => setSubmitOpen(true)} onBrowse={() => setAwardTab('plugins')} count={plugins.length} />
            <Tabs value={awardTab} onValueChange={(v) => setAwardTab(v as AwardTab)} className="mt-8">
              <TabsList aria-label="Award sections">
                <TabsTab value="overview">Overview</TabsTab>
                <TabsTab value="plugins">Plugins ({plugins.length})</TabsTab>
                <TabsTab value="review">Review queue</TabsTab>
              </TabsList>
              <TabsPanel value="overview" className="pt-6">
                <Overview />
              </TabsPanel>
              <TabsPanel value="plugins" className="pt-6">
                {browser}
              </TabsPanel>
              <TabsPanel value="review" className="pt-6">
                <ReviewQueue plugins={plugins} scores={scores} onSave={(id, s) => setScores((all) => ({ ...all, [id]: s }))} />
              </TabsPanel>
            </Tabs>
          </>
        )}

        {view === 'plugins' && (
          <div className="flex flex-col gap-6">
            <PageHeader
              title={mineOnly ? 'My plugins' : 'Plugins'}
              description={mineOnly ? 'Plugins you are an author of.' : 'Every plugin published for Kiln, from tiny helpers to full workflows.'}
              actions={
                <Button onClick={() => setSubmitOpen(true)}>
                  <Plus aria-hidden="true" className="size-4" />
                  Submit a plugin
                </Button>
              }
            />
            {browser}
          </div>
        )}

        {view === 'partners' && <Partners />}
      </div>

      <Dialog
        open={!!openPlugin}
        onOpenChange={(o) => !o && setOpenId(null)}
        title={openPlugin?.name ?? 'Plugin'}
        description={openPlugin?.tagline}
        className="max-w-2xl"
      >
        {openPlugin && <PluginDetails plugin={openPlugin} onInstall={() => toggleInstall(openPlugin.id)} />}
      </Dialog>

      <Dialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        title="Submit a plugin"
        description="New plugins enter the review queue and are eligible for the Spring Plugin Awards 2027."
        className="max-w-2xl"
      >
        <SubmitForm onCancel={() => setSubmitOpen(false)} onSubmit={addPlugin} />
      </Dialog>
    </div>
  )
}

// ---------------------------------------------------------------- top bar

function TopBar({
  view,
  onNavigate,
  onSubmit,
}: {
  view: View
  onNavigate: (v: View, mine?: boolean) => void
  onSubmit: () => void
}) {
  return (
    <header className="flex h-16 items-center gap-2 border-b border-border bg-surface px-4 sm:gap-6 sm:px-6">
      <Menu>
        <MenuTrigger render={<IconButton variant="ghost" aria-label="Open navigation" className="-ml-2 md:hidden" />}>
          <MenuIcon aria-hidden="true" className="size-5" />
        </MenuTrigger>
        <MenuContent>
          {VIEWS.map((v) => (
            <MenuItem key={v.id} onClick={() => onNavigate(v.id)}>
              {v.label}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>

      <Button variant="plain" onClick={() => onNavigate('awards')} className="flex gap-2.5 rounded-control">
        <span className="grid size-8 place-items-center rounded-control bg-accent text-accent-fg shadow-glow">
          <Flame aria-hidden="true" className="size-4.5" strokeWidth={2.25} />
        </span>
        <span className="font-heading text-lg font-medium whitespace-nowrap text-fg-strong">
          Kiln Marketplace<span className="text-accent">.</span>
        </span>
      </Button>

      <NavTabs aria-label="Main" className="hidden items-end self-stretch shadow-none md:flex">
        {VIEWS.map((v) => (
          <NavTab
            key={v.id}
            active={view === v.id}
            onClick={() => onNavigate(v.id)}
            className="h-full"
          >
            {v.label}
          </NavTab>
        ))}
      </NavTabs>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Button size="sm" variant="secondary" onClick={onSubmit} className="hidden sm:inline-flex">
          <Plus aria-hidden="true" className="size-4" />
          Submit a plugin
        </Button>
        <Menu>
          <MenuTrigger
            render={<Button variant="plain" className="rounded-full" />}
          >
            <span className="sr-only">Account menu for</span>
            <Avatar name={ME} size="sm" />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuGroup>
              <MenuLabel>Signed in as {ME}</MenuLabel>
              <MenuItem onClick={() => toast.info('Profile editing is not part of this demo.')}>Profile</MenuItem>
              <MenuItem onClick={() => onNavigate('plugins', true)}>My plugins</MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuItem onClick={() => toast('Signed out', { description: 'See you at the next release.' })}>
              Sign out
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </header>
  )
}

// ---------------------------------------------------------------- awards

function Hero({ onSubmit, onBrowse, count }: { onSubmit: () => void; onBrowse: () => void; count: number }) {
  const facts = [
    { icon: CalendarDays, label: 'Dec 1, 2026 to Apr 2, 2027' },
    { icon: Trophy, label: '$50,000 in awards' },
    { icon: Globe, label: 'Open to every Kiln developer' },
  ]
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-card border border-border bg-surface p-6 shadow-card sm:p-8 lg:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_100%_0%,var(--t1-accent-soft),transparent_70%)]"
      />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Open for submissions</Badge>
            <Badge>Featured campaign</Badge>
          </div>
          <Heading as="h1" id="hero-title" className="mt-4 text-3xl sm:text-5xl">
            Spring Plugin Awards 2027
          </Heading>
          <p className="mt-3 max-w-2xl text-lg text-fg-muted">
            Publish a plugin that makes Kiln faster, smarter or friendlier. Every approved submission is reviewed by the
            marketplace team, and the best ones are featured on the front page all spring.
          </p>
          <ul className="mt-5 flex flex-col gap-2 text-sm text-fg sm:flex-row sm:flex-wrap sm:gap-x-6">
            {facts.map((f) => (
              <li key={f.label} className="flex items-center gap-2">
                <f.icon aria-hidden="true" className="size-4 text-fg-accent" />
                {f.label}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={onSubmit}>
              <Plus aria-hidden="true" className="size-5" />
              Submit a plugin
            </Button>
            <Button size="lg" variant="secondary" onClick={onBrowse}>
              Browse {count} plugins
            </Button>
          </div>
        </div>

        <Card className="flex flex-col gap-4 bg-background p-5">
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <Clock aria-hidden="true" className="size-4" />
            Submissions close Mar 12, 2027
          </div>
          <p className="font-heading text-4xl font-semibold text-fg-strong">
            92 <span className="text-lg font-medium text-fg-muted">days left</span>
          </p>
          <div className="flex flex-col gap-2">
            <ProgressBar aria-label="Submission window progress" value={9} max={101} />
            <p className="text-xs text-fg-muted">Day 9 of 101 in the submission window</p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
            <div>
              <p className="font-heading text-xl font-semibold text-fg-strong">3,180</p>
              <p className="text-fg-muted">Authors</p>
            </div>
            <div>
              <p className="font-heading text-xl font-semibold text-fg-strong">{count}</p>
              <p className="text-fg-muted">Plugins</p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}

const SCHEDULE = [
  { date: 'Dec 1', title: 'Submissions open', done: true },
  { date: 'Jan 15', title: 'Early review feedback', done: false },
  { date: 'Feb 20', title: 'Community picks open', done: false },
  { date: 'Mar 12', title: 'Submission deadline, 23:59 UTC', done: false },
  { date: 'Apr 2', title: 'Winners featured', done: false },
]

const AWARDS = [
  { place: 'Plugin of the year', amount: '$15,000', note: 'overall' },
  { place: 'Category winner', amount: '$5,000', note: 'per category' },
  { place: 'Best newcomer', amount: '$5,000', note: 'first plugin' },
  { place: 'Community pick', amount: '$5,000', note: 'most installed' },
]

const FAQ = [
  {
    q: 'Who can take part?',
    a: 'Anyone with a Kiln developer account. Solo authors and teams of up to five. You keep full ownership of your code.',
  },
  {
    q: 'Does my plugin have to be free?',
    a: 'No. Free, one-time and subscription plugins all compete in the same categories.',
  },
  {
    q: 'Can I submit an existing plugin?',
    a: 'Yes, if it ships a major update during the campaign. Tell the reviewers what is new in your description.',
  },
  {
    q: 'How is reviewing done?',
    a: 'Moderators score every submission on quality, security, documentation and UX before it can be approved.',
  },
]

const JURY = [
  { name: 'Mira Kowalski', role: 'Design lead, Kiln' },
  { name: 'Henrik Dahl', role: 'Platform security, Kiln' },
  { name: 'Leila Farouk', role: 'Author, Contrast Lens' },
  { name: 'Theo Laurent', role: 'Developer relations, Kiln' },
]

function SectionTitle({ children }: { children: string }) {
  return (
    <Heading as="h2" className="text-xl sm:text-2xl">
      {children}
    </Heading>
  )
}

function Overview() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="flex min-w-0 flex-col gap-10">
        <section className="flex flex-col gap-4">
          <SectionTitle>Categories</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <Card key={c.id} className="flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-fg-accent">
                  <c.icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-medium text-fg-strong">{c.name}</h3>
                    <span className="text-sm font-medium text-fg-strong">{c.prize}</span>
                  </div>
                  <p className="mt-1 text-sm text-fg-muted">{c.blurb}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle>Awards</SectionTitle>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {AWARDS.map((p, i) => (
              <Card key={p.place} className={`p-5 ${i === 0 ? 'border-accent' : ''}`}>
                <p className="text-sm text-fg-muted">{p.place}</p>
                <p className="mt-1 font-heading text-2xl font-semibold text-fg-strong">{p.amount}</p>
                <p className="text-xs text-fg-muted">{p.note}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle>Questions</SectionTitle>
          <div className="divide-y divide-border rounded-card border border-border bg-surface">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary
                  className={`flex cursor-pointer list-none items-center justify-between gap-4 rounded-chip font-medium text-fg-strong ${focusRing} [&::-webkit-details-marker]:hidden`}
                >
                  {f.q}
                  <Plus aria-hidden="true" className="size-4 shrink-0 text-fg-muted transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-2 text-sm text-fg-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <aside className="flex flex-col gap-6" aria-label="Campaign details">
        <Card className="p-5">
          <SectionLabel as="h2">Schedule</SectionLabel>
          <ol className="mt-4 flex flex-col">
            {SCHEDULE.map((s, i) => (
              <li key={s.title} className="relative flex gap-3 pb-5 last:pb-0">
                {i < SCHEDULE.length - 1 && (
                  <span aria-hidden="true" className="absolute top-4 bottom-0 left-[5px] w-px bg-border" />
                )}
                <span
                  aria-hidden="true"
                  className={`relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 ${s.done ? 'border-accent bg-accent' : 'border-border-strong bg-surface'}`}
                />
                <div>
                  <p className="text-xs text-fg-muted">
                    {s.date}
                    {s.done && <span className="sr-only">, done</span>}
                  </p>
                  <p className="text-sm text-fg-strong">{s.title}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-5">
          <SectionLabel as="h2">Campaign</SectionLabel>
          <DetailList
            className="mt-3"
            items={[
              { label: 'Format', value: 'Online' },
              { label: 'Team size', value: '1 to 5' },
              { label: 'Kiln version', value: '4.2 or later' },
              { label: 'Organiser', value: 'Kiln Marketplace' },
            ]}
          />
        </Card>

        <Card className="p-5">
          <SectionLabel as="h2">Jury</SectionLabel>
          <ul className="mt-4 flex flex-col gap-3">
            {JURY.map((j) => (
              <li key={j.name} className="flex items-center gap-3">
                <Avatar name={j.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg-strong">{j.name}</p>
                  <p className="text-xs text-fg-muted">{j.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </aside>
    </div>
  )
}

// ---------------------------------------------------------------- plugins

const PAGE_SIZE = 6

function PluginBrowser({
  plugins,
  href,
  onSubmit,
}: {
  plugins: Plugin[]
  href: (id: string) => string
  onSubmit: () => void
}) {
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<CategoryId[]>([])
  const [sort, setSort] = useState('installs')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = plugins.filter(
      (p) =>
        (categories.length === 0 || categories.includes(p.category)) &&
        (!q || `${p.name} ${p.tagline} ${p.pricing}`.toLowerCase().includes(q)),
    )
    return [...list].sort((a, b) =>
      sort === 'installs'
        ? b.installs - a.installs
        : sort === 'rating'
          ? b.rating - a.rating
          : sort === 'newest'
            ? b.updated.localeCompare(a.updated)
            : a.name.localeCompare(b.name),
    )
  }, [plugins, query, categories, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  function toggleCategory(id: CategoryId, on: boolean) {
    setCategories((c) => (on ? [...c, id] : c.filter((x) => x !== id)))
    setPage(1)
  }

  function reset() {
    setQuery('')
    setCategories([])
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchInput
            aria-label="Search plugins"
            placeholder="Search by name, description or pricing"
            value={query}
            onValueChange={(v) => {
              setQuery(v)
              setPage(1)
            }}
            className="sm:flex-1"
          />
          <Select aria-label="Sort plugins" value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-48">
            <option value="installs">Most installed</option>
            <option value="rating">Top rated</option>
            <option value="newest">Recently updated</option>
            <option value="name">Name A to Z</option>
          </Select>
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <ToggleChip key={c.id} pressed={categories.includes(c.id)} onPressedChange={(on) => toggleCategory(c.id, on)}>
              <c.icon aria-hidden="true" className="size-3.5" />
              {c.name}
            </ToggleChip>
          ))}
        </div>
      </div>

      <p className="text-sm text-fg-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'plugin' : 'plugins'}
      </p>

      {visible.length === 0 ? (
        <Card className="p-2">
          <EmptyState
            title={plugins.length === 0 ? 'No plugins yet' : 'No plugins match'}
            description={
              plugins.length === 0
                ? 'Submit your first plugin to see it here.'
                : 'Try another search term or clear the category filters.'
            }
            action={
              plugins.length === 0 ? (
                <Button size="sm" onClick={onSubmit}>
                  Submit a plugin
                </Button>
              ) : (
                <Button size="sm" variant="secondary" onClick={reset}>
                  Clear filters
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <PluginCard plugin={p} href={href(p.id)} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} className="self-center" />}
    </div>
  )
}

function AuthorStack({ authors }: { authors: string[] }) {
  return (
    <div className="flex -space-x-2">
      {authors.map((m) => (
        <Avatar key={m} name={m} size="sm" className="ring-2 ring-surface" />
      ))}
    </div>
  )
}

function PluginStats({ plugin: p }: { plugin: Plugin }) {
  return (
    <span className="flex items-center gap-3 text-sm text-fg-muted">
      {p.rating > 0 && (
        <span className="flex items-center gap-1">
          <Star aria-hidden="true" className="size-4 fill-current text-fg-accent" />
          {p.rating.toFixed(1)}
          <span className="sr-only">rating</span>
        </span>
      )}
      <span className="flex items-center gap-1">
        <Download aria-hidden="true" className={`size-4 ${p.installed ? 'text-fg-accent' : ''}`} />
        {numberFmt.format(p.installs)}
        <span className="sr-only">installs</span>
      </span>
    </span>
  )
}

function PluginCard({ plugin: p, href }: { plugin: Plugin; href: string }) {
  return (
    <Card className="relative flex h-full flex-col gap-4 p-5 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus">
      <div className="flex items-start gap-3">
        <Avatar name={p.name} />
        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-medium text-fg-strong">
            <Button
              variant="plain"
              render={<a href={href} />}
              className="block text-left font-medium whitespace-normal focus-visible:outline-none after:absolute after:inset-0 after:rounded-card"
            >
              {p.name}
            </Button>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-fg-muted">{p.tagline}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge status={p.status} />
        <Badge>{categoryName(p.category)}</Badge>
        <Badge>{p.pricing}</Badge>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <AuthorStack authors={p.authors} />
        <PluginStats plugin={p} />
      </div>
    </Card>
  )
}

function PluginDetails({ plugin: p, onInstall }: { plugin: Plugin; onInstall: () => void }) {
  const shareUrl = `https://marketplace.kiln.example/plugins/${slug(p.name)}`
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar name={p.name} size="lg" />
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={p.status} />
          <Badge>{categoryName(p.category)}</Badge>
          <Badge>{p.pricing}</Badge>
        </div>
        <span className="ml-auto">
          <PluginStats plugin={p} />
        </span>
      </div>

      <Markdown content={p.description} />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <SectionLabel as="h3">Authors</SectionLabel>
          <ul className="mt-3 flex flex-col gap-2">
            {p.authors.map((m) => (
              <li key={m} className="flex items-center gap-2 text-sm text-fg-strong">
                <Avatar name={m} size="sm" />
                {m}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionLabel as="h3">Links</SectionLabel>
          <div className="mt-2 flex flex-col gap-1">
            <SocialLink platform="github" url={p.github} />
            <SocialLink platform="website" url={p.website} />
            <SocialLink platform="x" url={p.x} />
          </div>
        </div>
      </div>

      <DetailList
        items={[
          { label: 'Updated', value: formatDate(p.updated) },
          { label: 'Version', value: p.version },
        ]}
      />

      <CopyField label="Install command" labels={{ copy: 'Copy install command' }} value={`kiln plugin add ${slug(p.name)}`} />

      <ModalFooter>
        <QrCodeDialog
          trigger={
            <Button variant="secondary">
              <QrCode aria-hidden="true" className="size-4" />
              Share
            </Button>
          }
          value={shareUrl}
          filename={p.id}
          title={`Share ${p.name}`}
        />
        <Button variant={p.installed ? 'secondary' : 'primary'} onClick={onInstall} aria-pressed={!!p.installed}>
          {p.installed ? <Check aria-hidden="true" className="size-4" /> : <Download aria-hidden="true" className="size-4" />}
          {p.installed ? 'Installed' : 'Install'}
        </Button>
      </ModalFooter>
    </div>
  )
}

// ---------------------------------------------------------------- review queue

interface Row extends Plugin {
  score: number | null
}

function ReviewQueue({
  plugins,
  scores,
  onSave,
}: {
  plugins: Plugin[]
  scores: Record<string, Score>
  onSave: (id: string, s: Score) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const rows: Row[] = plugins.map((p) => {
    const s = scores[p.id]
    return { ...p, score: s ? average(s) : null }
  })
  const scored = rows.filter((r) => r.score !== null)
  const avg = scored.length ? scored.reduce((a, r) => a + (r.score ?? 0), 0) / scored.length : 0
  const target = plugins.find((p) => p.id === editing)

  const columns: Column<Row>[] = [
    {
      key: 'name',
      label: 'Plugin',
      sortable: true,
      render: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.name} size="sm" />
          <span className="font-medium whitespace-nowrap text-fg-strong">{r.name}</span>
        </span>
      ),
    },
    { key: 'category', label: 'Category', sortable: true, sortValue: (r) => categoryName(r.category), searchValue: (r) => categoryName(r.category), render: (r) => categoryName(r.category) },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'score',
      label: 'Score',
      sortable: true,
      firstSortDir: 'desc',
      sortValue: (r) => r.score ?? -1,
      render: (r) =>
        r.score === null ? (
          <span className="text-fg-muted">Not reviewed</span>
        ) : (
          <span className="font-medium text-fg-strong tabular-nums">{r.score.toFixed(1)}</span>
        ),
    },
    {
      key: 'action',
      label: <span className="sr-only">Actions</span>,
      className: 'text-right',
      render: (r) => (
        <Button size="sm" variant={r.score === null ? 'secondary' : 'ghost'} onClick={() => setEditing(r.id)}>
          {r.score === null ? 'Review' : 'Edit'}
          <span className="sr-only"> {r.name}</span>
        </Button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 md:col-span-2">
          <div className="flex items-baseline justify-between gap-4">
            <p id="review-progress" className="font-medium text-fg-strong">
              Your review progress
            </p>
            <p className="text-sm text-fg-muted">
              {scored.length} of {rows.length} reviewed
            </p>
          </div>
          <ProgressBar
            aria-labelledby="review-progress"
            value={scored.length}
            max={rows.length}
            tone={scored.length === rows.length ? 'success' : 'accent'}
            className="mt-3"
          />
          <p className="mt-3 text-sm text-fg-muted">Reviews lock on March 26 at 18:00 UTC. Feedback is shared with each author.</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-fg-muted">Average score</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-fg-strong">
            {avg.toFixed(1)}
            <span className="text-base font-medium text-fg-muted"> / 10</span>
          </p>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        rowKey={(r) => r.id}
        defaultSort={{ key: 'score', dir: 'desc' }}
        pageSize={8}
        labels={{ search: 'Search submissions' }}
      />

      <Drawer
        open={!!target}
        onOpenChange={(o) => !o && setEditing(null)}
        title={target ? `Review ${target.name}` : 'Review'}
        description="Rate each criterion from 1 to 10."
        className="w-[28rem]"
      >
        {target && (
          <ScoreForm
            key={target.id}
            initial={scores[target.id]}
            onCancel={() => setEditing(null)}
            onSave={(s) => {
              onSave(target.id, s)
              setEditing(null)
              toast.success('Review saved', { description: `${target.name}: ${average(s).toFixed(1)} / 10` })
            }}
          />
        )}
      </Drawer>
    </div>
  )
}

function ScoreForm({ initial, onSave, onCancel }: { initial?: Score; onSave: (s: Score) => void; onCancel: () => void }) {
  const [values, setValues] = useState(initial?.values ?? CRITERIA.map(() => 5))
  const [feedback, setFeedback] = useState(initial?.feedback ?? '')
  const total = average({ values, feedback })
  return (
    <form
      className="flex flex-1 flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ values, feedback })
      }}
    >
      {CRITERIA.map((c, i) => (
        <Field key={c} label={c} description={`${values[i]} / 10`}>
          <Slider
            min={1}
            max={10}
            step={1}
            value={values[i]}
            onValueChange={(v) => setValues((all) => all.map((x, j) => (j === i ? v : x)))}
          />
        </Field>
      ))}
      <div className="flex items-center justify-between rounded-control border border-border px-4 py-3">
        <span className="text-sm text-fg-muted">Overall</span>
        <span className="font-heading text-2xl font-semibold text-fg-strong tabular-nums">{total.toFixed(1)}</span>
      </div>
      <Field label="Feedback for the author" description="Sent to the author with the review decision.">
        <Textarea rows={5} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </Field>
      <ModalFooter className="mt-auto">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save review</Button>
      </ModalFooter>
    </form>
  )
}

// ---------------------------------------------------------------- submit

const EVM = /^0x[0-9a-fA-F]{40}$/

interface Draft {
  name: string
  tagline: string
  description: string
  category: string
  pricing: string
  payout: string
  permissions: string[]
  authors: string[]
}

const list = (v: unknown) => (v === undefined || v === '' ? [] : Array.isArray(v) ? v.map(String) : [String(v)])

// Hand-written Standard Schema v1: no schema library is installed.
const draftSchema = {
  '~standard': {
    validate(value: unknown) {
      const v = value as Record<string, unknown>
      const str = (k: string) => (typeof v[k] === 'string' ? (v[k] as string) : '')
      const d: Draft = {
        name: str('name'),
        tagline: str('tagline'),
        description: str('description'),
        category: str('category'),
        pricing: str('pricing'),
        payout: str('payout'),
        permissions: list(v.permissions),
        authors: list(v.authors),
      }
      const issues: { message: string; path: string[] }[] = []
      const add = (path: string, message: string) => issues.push({ message, path: [path] })
      if (!d.name.trim()) add('name', 'Give your plugin a name.')
      if (!d.tagline.trim()) add('tagline', 'Add a one-line description.')
      else if (d.tagline.length > 90) add('tagline', 'Keep it under 90 characters.')
      if (d.description.trim().length < 40) add('description', 'Describe the plugin in at least 40 characters.')
      if (!d.category) add('category', 'Pick the category that fits best.')
      if (!d.pricing) add('pricing', 'Pick a pricing model.')
      // Paid plugins need a payout wallet; free ones may leave it empty.
      if ((d.payout.trim() || (d.pricing && d.pricing !== 'Free')) && !EVM.test(d.payout.trim()))
        add('payout', 'Enter a payout wallet: 0x followed by 40 hexadecimal characters.')
      if (d.permissions.length === 0) add('permissions', 'Declare at least one permission.')
      if (issues.length) {
        toast.error('Check the highlighted fields')
        return { issues }
      }
      return { value: d }
    },
  },
}

function SubmitForm({ onSubmit, onCancel }: { onSubmit: (p: Plugin) => void; onCancel: () => void }) {
  // Pricing is the only controlled value: it makes the payout wallet required.
  const [pricing, setPricing] = useState('')

  async function submit(d: Draft) {
    await new Promise((resolve) => setTimeout(resolve, 600)) // simulated request
    onSubmit({
      id: `new-${Date.now()}`,
      name: d.name.trim(),
      tagline: d.tagline.trim(),
      description: d.description,
      category: d.category as CategoryId,
      pricing: d.pricing as Pricing,
      status: 'In review',
      authors: [ME, ...d.authors.filter((m) => m !== ME)],
      installs: 0,
      rating: 0,
      version: '1.0.0',
      updated: '2026-12-10',
    })
  }

  return (
    <Form schema={draftSchema} onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Plugin name" name="name" required>
          <Input placeholder="Tidy Layers" />
        </Field>
        <Field label="Pricing" name="pricing" required>
          <Select defaultValue="" onChange={(e) => setPricing(e.target.value)}>
            <option value="" disabled>
              Select pricing
            </option>
            {PRICING.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="One-line description" name="tagline" required description="Shown on the plugin card.">
        <Input placeholder="What it does, in one sentence" />
      </Field>

      <Field label="Description" name="description" required description="Markdown supported.">
        <Textarea rows={5} />
      </Field>

      <Field label="Category" name="category" required>
        <TileGroup
          options={CATEGORIES.map((c) => ({ value: c.id, title: c.name, icon: <c.icon className="size-5" /> }))}
          className="sm:grid-cols-3"
        />
      </Field>

      <Field label="Permissions" name="permissions" required>
        <CheckboxList options={PERMISSIONS} className="grid gap-3 sm:grid-cols-2" />
      </Field>

      <EvmAddressInput
        name="payout"
        label="Payout wallet"
        description="Required for paid plugins. Earnings are paid out monthly."
        required={!!pricing && pricing !== 'Free'}
      />

      <Field label="Co-authors" name="authors" description="You are added automatically.">
        <Combobox multiple options={PEOPLE_OPTIONS.filter((o) => o.value !== ME)} placeholder="Search authors" />
      </Field>

      <ModalFooter>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <FormSubmit>Submit plugin</FormSubmit>
      </ModalFooter>
    </Form>
  )
}

// ---------------------------------------------------------------- partners

const PROGRAMMES = [
  { name: 'Verified publisher', amount: 'Badge + priority review', status: 'Open', tone: 'success' as const, deadline: 'Rolling', blurb: 'A verified badge on every listing and reviews within two working days.' },
  { name: 'Revenue share plus', amount: 'Up to 85% share', status: 'Opens soon', tone: 'neutral' as const, deadline: 'Feb 2, 2027', blurb: 'A higher revenue share for paid plugins with more than 1,000 active installs.' },
  { name: 'Launch boost', amount: 'Front-page slot', status: 'Open', tone: 'success' as const, deadline: 'Jan 31, 2027', blurb: 'Two weeks on the marketplace front page and a feature in the release notes.' },
  { name: 'Starter credits', amount: '$500 to $5K', status: 'Open', tone: 'success' as const, deadline: 'Monthly', blurb: 'Hosting and API credits for first-time authors building their first plugin.' },
]

function Partners() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Partner programme" description="Support, visibility and better terms for plugin authors." />
      <ul className="grid gap-4 md:grid-cols-2">
        {PROGRAMMES.map((g) => (
          <li key={g.name}>
            <Card className="flex h-full flex-col gap-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-heading text-xl font-medium text-fg-strong">{g.name}</h2>
                <Badge tone={g.tone}>{g.status}</Badge>
              </div>
              <p className="text-sm text-fg-muted">{g.blurb}</p>
              <DetailList
                items={[
                  { label: 'Benefit', value: g.amount },
                  { label: 'Deadline', value: g.deadline },
                ]}
              />
              <div className="mt-auto flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={g.status !== 'Open'}
                  onClick={() => toast.success('Application started', { description: `Your ${g.name} draft was created.` })}
                >
                  <Users aria-hidden="true" className="size-4" />
                  Apply as a publisher
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
