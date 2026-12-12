/**
 * Docs shell. Pages are discovered, there is no registry to edit.
 *
 * Component examples: `src/examples/<component>.tsx` (file name = component file name in
 * packages/ui/src, kebab-case; the page lives at `#/<file>`):
 *
 *   export const meta = { group: 'Actions', name: 'Button', description: 'One sentence.' }
 *
 *   export function VariantsExample() {
 *     return <Button variant="primary">Save</Button>
 *   }
 *
 * - `meta` is required; `group` is one of GROUPS and places the page in the sidebar.
 *   Every other export whose name ends in `Example` and is a function is rendered live,
 *   in file order, with its own source as a copyable snippet.
 * - Write each example as a top-level `export function` that ends with `}` at the start
 *   of a line (snippet.ts cuts at that line). Import components from `@avalancheteam1/ui/*`;
 *   those import lines are prepended to every snippet.
 *
 * Demo apps: `src/apps/<slug>.tsx` with `export const meta = { name, description, order }`
 * and a default export component. They live at `#/apps/<slug>` and may only use
 * `@avalancheteam1/ui/*`, `react` and `lucide-react`.
 */
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { CommandPalette, useShortcutLabel, type CommandItem } from '@avalancheteam1/ui/command-palette'
import { CopyButton } from '@avalancheteam1/ui/copy-button'
import { LoadError } from '@avalancheteam1/ui/load-error'
import { Select } from '@avalancheteam1/ui/select'
import { Skeleton } from '@avalancheteam1/ui/skeleton'
import { Spinner } from '@avalancheteam1/ui/spinner'
import { ThemeToggle } from '@avalancheteam1/ui/theme-toggle'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { NavTab, NavTabs } from '@avalancheteam1/ui/nav-tabs'
import { SkipLink } from '@avalancheteam1/ui/skip-link'
import { TextLink } from '@avalancheteam1/ui/text-link'
import { TranslateButton, createBrowserTranslator, type CreateTranslator } from '@avalancheteam1/ui/translate-button'
import { Circle, Maximize2, MousePointerClick, Minimize2, Search, Sparkles, Square } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react'
import { version } from '../../../packages/ui/package.json'
import { apps as demoAppMetas, examples as exampleMetas } from 'virtual:docs-meta'
import { Example } from './example'
import { extractSnippet } from './snippet'
import { Tokens } from './tokens'

export const GROUPS = ['Actions', 'Forms', 'Display', 'Feedback', 'Navigation', 'Overlays', 'Data'] as const

type ExampleModule = {
  meta: { group: (typeof GROUPS)[number]; name: string; description: string }
} & Record<string, unknown>
type AppModule = { meta: { name: string; description: string; order: number }; default: ComponentType }

// Metadata comes from a build-time manifest (see docsMeta in vite.config.ts), so no example code is imported;
// modules, raw sources, docs and demo apps load on demand.
type ExampleMeta = ExampleModule['meta']
type AppMeta = AppModule['meta']
const metas: Record<string, ExampleMeta> = exampleMetas
const appMetas: Record<string, AppMeta> = demoAppMetas
const loadModule = import.meta.glob<ExampleModule>('./examples/*.tsx')
const loadSource = import.meta.glob<string>('./examples/*.tsx', { query: '?raw', import: 'default' })
const loadApp = import.meta.glob<AppModule>('./apps/*.tsx')
const loadDoc = import.meta.glob<string>('../../../packages/ui/docs/*.md', { query: '?raw', import: 'default' })
const Inspector = lazy(() => import('./inspector'))
const loadDesign = () => import('../../../packages/ui/DESIGN.md?raw').then((m) => m.default)
const loadIndex = () => import('../../../packages/ui/COMPONENTS.md?raw').then((m) => m.default)

const slugOf = (file: string) => file.replace(/^\.\/\w+\/|\.tsx$/g, '')

const pages = Object.entries(metas)
  .map(([file, meta]) => ({ file, slug: slugOf(file), meta }))
  .sort((a, b) => a.meta.name.localeCompare(b.meta.name))

const apps = Object.entries(appMetas)
  .map(([file, meta]) => ({ file, slug: slugOf(file), meta }))
  .sort((a, b) => a.meta.order - b.meta.order)

/** Loads `load()` when `key` changes; `retry` re-runs it after a failure. Only the caller's area shows the state. */
function useLoaded<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<{ key: string; value?: T; failed?: boolean }>({ key })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    load().then(
      (value) => live && setState({ key, value }),
      () => live && setState({ key, failed: true }),
    )
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `load` is derived from `key`
  }, [key, attempt])
  const current = state.key === key ? state : { key }
  return { value: current.value, failed: current.failed, retry: () => (setState({ key }), setAttempt((n) => n + 1)) }
}

/** Placeholder with a stable height so the shell does not jump; `data-page-loading` is the "still loading" signal for tests. */
function Loading({ label, centered }: { label: string; centered?: boolean }) {
  if (centered)
    return (
      <div data-page-loading className="grid min-h-[60vh] place-items-center">
        <Spinner size="lg" label={label} />
      </div>
    )
  return (
    <div data-page-loading className="min-h-[60vh]">
      <Spinner label={label} />
      <Skeleton className="mt-6 h-48 w-full" />
    </div>
  )
}

/** Everything the Cmd/Ctrl+K palette can jump to. Description and slug are searchable, not shown. */
const commands: CommandItem[] = [
  ...GROUPS.flatMap((group) => pages.filter((p) => p.meta.group === group)).map((p) => ({
    id: p.slug,
    label: p.meta.name,
    group: p.meta.group,
    keywords: [p.meta.description, p.slug],
    href: `#/${p.slug}`,
  })),
  ...apps.map((a) => ({
    id: `app-${a.slug}`,
    label: a.meta.name,
    group: 'Demo apps',
    keywords: [a.meta.description],
    href: `#/apps/${a.slug}`,
  })),
]

// Order of the examples as written in the file (Object.entries of a module namespace is alphabetical).
function fileOrder(source: string, name: string) {
  return source.indexOf(`export function ${name}`)
}

function exampleTitle(name: string) {
  return name.replace(/Example$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2') || 'Example'
}

function subscribeHash(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

function useRoute() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash)
  // ?query is page state (an open drawer, a selected row), not part of the route.
  return hash.replace(/^#\/?/, '').split('?')[0]!
}

export const THEME_KEY = 't1-docs-theme'

type Shape = 'round' | 'sharp'
const SHAPE_KEY = 't1-docs-shape'

export function readShape(): Shape {
  try {
    return localStorage.getItem(SHAPE_KEY) === 'round' ? 'round' : 'sharp'
  } catch {
    return 'sharp'
  }
}

/** Toggles the data-shape preset on <html>: sharp (default, 8px) or round (pill buttons, 16px cards). */
function ShapeSwitch() {
  const [shape, setShape] = useState<Shape>(readShape)
  useEffect(() => {
    document.documentElement.dataset.shape = shape
    try {
      localStorage.setItem(SHAPE_KEY, shape)
    } catch {
      // Storage unavailable: the shape still applies for this visit.
    }
  }, [shape])
  const next = shape === 'sharp' ? 'round' : 'sharp'
  return (
    <IconButton size="sm" variant="ghost" aria-label={`Switch to ${next} shapes`} onClick={() => setShape(next)}>
      {shape === 'sharp' ? <Circle /> : <Square />}
    </IconButton>
  )
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const navLink = `block rounded-control px-3 py-1.5 text-sm text-fg hover:bg-surface-hover aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-fg-strong ${focusRing}`

function Dot() {
  return <span className="text-accent">.</span>
}

function useCopy() {
  const [status, setStatus] = useState('')
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Copy failed')
    }
    setTimeout(() => setStatus(''), 2000)
  }
  return [status, copy] as const
}

function Live({ status }: { status: string }) {
  return (
    <span className="sr-only" aria-live="polite">
      {status}
    </span>
  )
}

function Header({ section }: { section: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <a href="#/" className={`flex shrink-0 items-center gap-2 rounded-chip ${focusRing}`}>
          <img src="/Team1_Symbol_AvaRed.svg" alt="" className="size-6" />
          <span className="font-heading text-lg font-medium whitespace-nowrap text-fg-strong">
            Team1 UI
            <Dot />
          </span>
        </a>
        <Badge tone="neutral" className="hidden sm:inline-flex">
          v{version}
        </Badge>
        <NavTabs aria-label="Sections" className="min-w-0 flex-1 shadow-none">
          <NavTab href="#/" active={section === 'components'}>
            Components
          </NavTab>
          <NavTab href={`#/apps/${apps[0]?.slug ?? ''}`} active={section === 'apps'}>
            Apps
          </NavTab>
          <NavTab href="#/styles" active={section === 'styles'}>
            Styles
          </NavTab>
          <NavTab href="#/ai" active={section === 'ai'}>
            AI
          </NavTab>
        </NavTabs>
        <div className="flex shrink-0 items-center gap-1">
          <ShapeSwitch />
          <ThemeToggle storageKey={THEME_KEY} />
        </div>
      </div>
    </header>
  )
}

/** Opens the Cmd/Ctrl+K palette. The shortcut hint shows from lg up, where a keyboard is likely. */
function SearchTrigger({ onClick, className }: { onClick: () => void; className: string }) {
  const shortcut = useShortcutLabel()
  return (
    // Looks like a search field (neutral, input border), not like a red secondary action.
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={`w-full border border-input bg-surface-2 font-normal text-fg-muted hover:text-fg-strong ${className}`}
    >
      <Search aria-hidden="true" className="size-4 shrink-0" />
      {/* The label gives way (truncates) so the hint never leaves the button. */}
      <span className="min-w-0 flex-1 truncate text-left">Search</span>
      <kbd className="shrink-0 rounded-chip border border-border px-1.5 text-xs font-normal text-fg-muted max-lg:hidden">{shortcut}</kbd>
    </Button>
  )
}

function Sidebar({ current, onSearch }: { current?: string; onSearch: () => void }) {
  return (
    <nav
      aria-label="Components"
      className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-border bg-background px-3 pt-4 pb-6 lg:block"
    >
      <SearchTrigger onClick={onSearch} className="mb-4" />
      <a href="#/" aria-current={current ? undefined : 'page'} className={navLink}>
        Overview
      </a>
      {GROUPS.map((group) => (
        <div key={group} className="mt-5 first-of-type:mt-3">
          <p className="px-3 pb-1 text-xs font-medium tracking-wide text-fg-muted uppercase">{group}</p>
          {pages
            .filter((p) => p.meta.group === group)
            .map((p) => (
              <a
                key={p.slug}
                href={`#/${p.slug}`}
                aria-current={p.slug === current ? 'page' : undefined}
                className={`relative ${navLink} aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-1.5 aria-[current=page]:before:left-0 aria-[current=page]:before:w-0.5 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-accent`}
              >
                {p.meta.name}
              </a>
            ))}
        </div>
      ))}
    </nav>
  )
}

/** Below lg the sidebar is hidden; a native select keeps every page one tap away. */
function MobileJump({ current }: { current?: string }) {
  return (
    <Select
      aria-label="Jump to component"
      value={current ?? ''}
      onValueChange={(slug) => (window.location.hash = `#/${slug}`)}
      className="mb-6 lg:hidden"
    >
      <option value="">Overview</option>
      {GROUPS.map((group) => (
        <optgroup key={group} label={group}>
          {pages
            .filter((p) => p.meta.group === group)
            .map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.meta.name}
              </option>
            ))}
        </optgroup>
      ))}
    </Select>
  )
}

function Overview({ onSearch }: { onSearch: () => void }) {
  const [status, copy] = useCopy()
  return (
    <>
      <h1 className="font-heading text-4xl font-medium text-fg-strong sm:text-5xl">
        Team1 UI
        <Dot />
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-fg-muted">
        {pages.length} components for every Team1 app, in the Team1 brand. Base UI underneath, Tailwind 4 on top, one
        theme file for a redesign.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {apps[0] && <Button render={<a href={`#/apps/${apps[0].slug}`} />}>See the demo apps</Button>}
        <Button variant="secondary" onClick={() => copy('pnpm add @avalancheteam1/ui @base-ui/react')}>
          {status || 'pnpm add @avalancheteam1/ui'}
        </Button>
        <Live status={status} />
      </div>

      {/* The sidebar holds the search trigger from lg up; below that it sits here. */}
      <SearchTrigger onClick={onSearch} className="mt-8 lg:hidden" />

      {apps.length > 0 && (
        <section className="mt-12">
          <h2 className="font-heading text-2xl font-medium text-fg-strong">Demo apps</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {apps.map((a) => (
              <li key={a.slug}>
                <a
                  href={`#/apps/${a.slug}`}
                  className={`block h-full rounded-card border border-border bg-surface p-5 transition-[border-color,box-shadow,translate] duration-(--t1-duration) hover:-translate-y-0.5 hover:border-accent hover:shadow-glow motion-reduce:hover:translate-y-0 ${focusRing}`}
                >
                  <span className="font-heading text-lg font-medium text-fg-strong">{a.meta.name}</span>
                  <span className="mt-1 block text-sm text-fg-muted">{a.meta.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {GROUPS.map((group) => (
        <section key={group} className="mt-12">
          <h2 className="font-heading text-2xl font-medium text-fg-strong">{group}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {pages
              .filter((p) => p.meta.group === group)
              .map((p) => (
                <li key={p.slug}>
                  <a
                    href={`#/${p.slug}`}
                    className={`block h-full rounded-card border border-border bg-surface p-4 transition-colors duration-(--t1-duration) hover:border-accent ${focusRing}`}
                  >
                    <span className="font-medium text-fg-strong">{p.meta.name}</span>
                    <span className="mt-1 block text-sm text-fg-muted">{p.meta.description}</span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}

/** Example module, its raw source and its AI doc, loaded in parallel. */
function loadPage(page: (typeof pages)[number]) {
  const doc = loadDoc[`../../../packages/ui/docs/${page.slug}.md`]
  return Promise.all([loadModule[page.file]!(), loadSource[page.file]!(), doc ? doc() : '']).then(([mod, source, docText]) => ({
    source,
    docText,
    examples: Object.entries(mod).filter(
      (entry): entry is [string, ComponentType] => entry[0].endsWith('Example') && typeof entry[1] === 'function',
    ),
  }))
}

function ComponentPage({ page }: { page: (typeof pages)[number] }) {
  const { value, failed, retry } = useLoaded(page.slug, () => loadPage(page))
  const examples = value ? [...value.examples].sort((a, b) => fileOrder(value.source, a[0]) - fileOrder(value.source, b[0])) : []
  const importLine = `import { ${page.meta.name} } from '@avalancheteam1/ui/${page.slug}'`
  const forAi = value ? value.docText || `${importLine}\n\n${page.meta.description}` : ''
  return (
    <>
      <p className="text-sm text-fg-muted">{page.meta.group}</p>
      <h1 className="mt-1 font-heading text-4xl font-medium text-fg-strong">
        {page.meta.name}
        <Dot />
      </h1>
      <p className="mt-2 max-w-2xl text-lg text-fg-muted">{page.meta.description}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex max-w-full items-center gap-1 rounded-control border border-border bg-surface-2 py-0.5 pr-0.5 pl-3">
          <code translate="no" className="min-w-0 overflow-x-auto font-mono text-xs whitespace-nowrap text-fg">{importLine}</code>
          <CopyButton value={importLine} label="Copy import" variant="ghost" size="sm" className="size-8 shrink-0" />
        </div>
        {value && (
          <CopyButton value={forAi} size="sm" variant="secondary" icon={<Sparkles aria-hidden="true" />}>
            Copy for AI
          </CopyButton>
        )}
      </div>
      <div className="mt-10">
        {failed ? (
          <LoadError onRetry={retry} />
        ) : value ? (
          <div data-ready className="grid grid-cols-1 gap-10">
            {examples.map(([name, Component]) => (
              <Example key={name} title={exampleTitle(name)} Component={Component} code={extractSnippet(value.source, name)} />
            ))}
          </div>
        ) : (
          <Loading label={`Loading ${page.meta.name}`} />
        )}
      </div>
    </>
  )
}

const TRANSLATE_LANGUAGES = ['de', 'fr', 'es', 'it', 'pt', 'tr', 'ar', 'hi', 'ja', 'ko', 'zh']
/**
 * The pseudo-locale: accented and about a third longer, made in the page. It rewrites the DOM exactly like a real
 * translation, so the apps can be checked in browsers without the Translator API (Brave, Firefox, Safari) too.
 */
const PSEUDO = 'en-XA'
const ACCENTS: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', c: 'ç', n: 'ñ', y: 'ý', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' }
const createTranslator: CreateTranslator = async (languages) =>
  languages.targetLanguage === PSEUDO
    ? { translate: async (text) => text.replace(/[aeioucnyAEIOU]/g, (c) => ACCENTS[c] ?? c) + ' ·'.repeat(Math.ceil(text.length / 6)) }
    : createBrowserTranslator(languages)

function AppsPage({ slug }: { slug: string }) {
  const app = apps.find((a) => a.slug === slug) ?? apps[0]
  const [full, setFull] = useFullScreen()
  const [inspect, setInspect] = useState(false)
  const hasTranslator = useSyncExternalStore(
    () => () => {},
    () => !!(globalThis as { Translator?: unknown }).Translator,
    () => false,
  )
  const frame = useRef<HTMLDivElement>(null)
  const { value, failed, retry } = useLoaded(app?.slug ?? '', () => (app ? loadApp[app.file]!() : Promise.reject(new Error('no app'))))
  if (!app) return <NotFound route="apps" />
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <h1 className="font-heading text-4xl font-medium text-fg-strong">
        {app.meta.name}
        <Dot />
      </h1>
      <p className="mt-2 max-w-2xl text-lg text-fg-muted">{app.meta.description} Built only from @avalancheteam1/ui.</p>
      <div className="mt-6 flex items-end gap-3">
        <NavTabs aria-label="Demo apps" className="min-w-0 flex-1">
          {apps.map((a) => (
            <NavTab key={a.slug} href={`#/apps/${a.slug}`} active={a.slug === app.slug}>
              {a.meta.name}
            </NavTab>
          ))}
        </NavTabs>
        <Button size="sm" variant="outline" aria-pressed={inspect} onClick={() => setInspect(!inspect)} className="mb-1">
          <MousePointerClick aria-hidden="true" />
          Show components
        </Button>
        {/* Translates the whole page in place, the way the browser's own page translation does: a quick robustness check for the app below. */}
        {/* Stays mounted in full screen (the translation would be undone otherwise), so there it floats above the exit button. */}
        <TranslateButton
          size="sm"
          languages={hasTranslator ? [...TRANSLATE_LANGUAGES, PSEUDO] : [PSEUDO]}
          createTranslator={createTranslator}
          className={full ? 'fixed right-4 bottom-16 z-45 bg-background shadow-overlay' : 'mb-1'}
        />
        <Button size="sm" variant="outline" onClick={() => setFull(true)} className="mb-1">
          <Maximize2 aria-hidden="true" />
          Full screen
        </Button>
      </div>
      {inspect && (
        <Suspense>
          <Inspector frame={frame} />
        </Suspense>
      )}
      <div
        ref={frame}
        className={
          full
            ? 'fixed inset-0 z-40 overflow-auto bg-background'
            : 'mt-6 overflow-hidden rounded-card border border-border-strong bg-background shadow-card'
        }
      >
        {failed ? (
          <LoadError onRetry={retry} />
        ) : value ? (
          <div data-ready>
            <value.default />
          </div>
        ) : (
          <Loading centered label={`Loading ${app.meta.name}`} />
        )}
      </div>
      {full && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setFull(false)}
          className="fixed right-4 bottom-4 z-40 bg-background shadow-overlay"
        >
          <Minimize2 aria-hidden="true" />
          Exit full screen
        </Button>
      )}
    </div>
  )
}

/**
 * Full screen = the app frame covers the viewport (fixed, z-40, under the z-50 overlays) and,
 * where allowed, the whole document goes browser-fullscreen. The document, not the frame, is
 * made fullscreen because dialogs, menus and toasts portal to <body> and would be hidden otherwise.
 * Leaving browser fullscreen (Esc) also leaves the mode.
 */
function useFullScreen() {
  const [full, setFullState] = useState(false)
  const setFull = (next: boolean) => {
    setFullState(next)
    if (next) document.documentElement.requestFullscreen?.().catch(() => {})
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }
  useEffect(() => {
    if (!full) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const onChange = () => !document.fullscreenElement && setFullState(false)
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      root.style.overflow = ''
      document.removeEventListener('fullscreenchange', onChange)
    }
  }, [full])
  // Switching apps keeps the mode; leaving the apps section unmounts and resets it.
  useEffect(() => () => void (document.fullscreenElement && document.exitFullscreen().catch(() => {})), [])
  return [full, setFull] as const
}

/** DESIGN.md, the COMPONENTS.md index and every component file: for an agent that has no node_modules to read. */
const loadFullReference = () =>
  Promise.all([loadDesign(), loadIndex(), ...Object.values(loadDoc).map((load) => load())]).then((parts) => parts.join('\n\n---\n\n'))

/** The AGENTS.md block, read from DESIGN.md so it is written once. */
const loadAgentBlock = () =>
  loadDesign().then((design) => {
    const block = /## AI agents in your app[\s\S]*?```md\n([\s\S]*?)```/.exec(design)?.[1]
    if (!block) throw new Error('AI agents block not found in DESIGN.md')
    return block.trimEnd()
  })

function AiPage() {
  const [status, copy] = useCopy()
  const [allStatus, copyAll] = useCopy()
  const { value: block, failed, retry } = useLoaded('agent-block', loadAgentBlock)
  if (failed) return <LoadError onRetry={retry} className="mx-auto max-w-4xl" />
  if (block === undefined) return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><Loading label="Loading" /></div>
  return (
    <div data-ready className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-4xl font-medium text-fg-strong">
        For AI agents
        <Dot />
      </h1>
      <p className="mt-3 text-lg text-fg-muted">
        Add this block to your app&apos;s <code className="font-mono text-base">AGENTS.md</code>. The agent then has the component index in every session and
        opens the rules and the component files from <code className="font-mono text-base">node_modules</code> when it needs
        them.
      </p>
      <pre
        translate="no"
        // A scrollable region must be focusable so keyboard users can scroll it (axe scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label="AGENTS.md block"
        className={`mt-6 overflow-x-auto rounded-card border border-border bg-surface p-5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-fg ${focusRing}`}
      >
        {block}
      </pre>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => copy(block)}>{status || 'Copy block'}</Button>
        <Live status={status} />
      </div>
      <p className="mt-8 text-fg-muted">
        Also spread the ESLint preset into your config (<code className="font-mono text-sm">import t1 from &apos;@avalancheteam1/ui/eslint&apos;</code>
        ): it flags native controls and other UI libraries and names the component to use instead.
      </p>
      <p className="mt-4 text-fg-muted">
        No <code className="font-mono text-sm">node_modules</code> to read, for example in a chat? Paste the whole reference
        instead, or use the &quot;Copy for AI&quot; button on a component page for one component.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => loadFullReference().then(copyAll)}>
          {allStatus || 'Copy everything (DESIGN.md, index and all components)'}
        </Button>
        <Live status={allStatus} />
      </div>
    </div>
  )
}

function NotFound({ route }: { route: string }) {
  return (
    <div className="px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-medium text-fg-strong">Not found</h1>
      <p className="mt-2 text-fg-muted">
        No page &quot;{route}&quot;.{' '}
        <TextLink href="#/">All components</TextLink>
      </p>
    </div>
  )
}

export function App() {
  const route = useRoute()
  const [searching, setSearching] = useState(false)
  const [head = '', sub = ''] = route.split('/')
  const page = pages.find((p) => p.slug === head)
  // #/tokens is the old name of #/styles.
  const section = head === 'apps' || head === 'ai' ? head : head === 'styles' || head === 'tokens' ? 'styles' : 'components'
  const app = head === 'apps' ? apps.find((a) => a.slug === sub) : undefined

  useEffect(() => {
    const titles: Record<string, string> = { styles: 'Styles', tokens: 'Styles', ai: 'AI', apps: 'Apps' }
    const title = page?.meta.name ?? app?.meta.name ?? titles[head]
    document.title = title ? `${title} · Team1 UI` : 'Team1 UI'
    window.scrollTo(0, 0)
  }, [page, app, head])

  let content
  if (section === 'apps') content = <AppsPage slug={sub} />
  else if (section === 'styles') content = <Tokens />
  else if (section === 'ai') content = <AiPage />
  else if (head && !page) content = <NotFound route={route} />
  else
    content = (
      <div className="flex">
        <Sidebar current={page?.slug} onSearch={() => setSearching(true)} />
        <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-5xl">
            <MobileJump current={page?.slug} />
            {page ? <ComponentPage page={page} /> : <Overview onSearch={() => setSearching(true)} />}
          </div>
        </div>
      </div>
    )

  return (
    <div className="min-h-screen">
      <SkipLink />
      <Header section={section} />
      <main id="main" tabIndex={-1} className="outline-none">
        {content}
      </main>
      <CommandPalette
        open={searching}
        onOpenChange={setSearching}
        items={commands}
        labels={{ title: 'Search', placeholder: 'Search components…' }}
        // The CommandPalette demo page binds Cmd/Ctrl+K for its own palette.
        shortcut={head === 'command-palette' ? false : 'k'}
      />
    </div>
  )
}
