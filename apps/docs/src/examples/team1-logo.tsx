/* eslint-disable no-restricted-syntax -- logo showcase on fixed backgrounds, independent of the theme */
import type { ReactNode } from 'react'
import { SYMBOL_VARIANTS, Team1AppIcon, Team1Symbol, Team1Wordmark, WORDMARK_VARIANTS } from '@avalancheteam1/ui/team1-logo'

export const meta = {
  group: 'Display',
  name: 'Team1Wordmark',
  description:
    'Official team1 logos from the brand files: Team1Wordmark (symbol + "team1"), Team1Symbol (the symbol alone) and Team1AppIcon (the favicon). Without a variant they switch between the light and dark versions with the theme.',
}

/** One labelled case: the logo, when to use it, and the code. */
function Case({ title, when, code, children, bg }: { title: string; when: string; code: string; children: ReactNode; bg?: string }) {
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <div className={`flex h-24 items-center justify-center rounded-card border border-border px-4 ${bg ?? 'bg-background'}`}>{children}</div>
      <figcaption className="flex flex-col gap-1">
        <span className="text-sm font-medium text-fg-strong">{title}</span>
        <span className="text-sm text-fg-muted">{when}</span>
        <code className="truncate font-mono text-xs text-fg" title={code}>
          {code}
        </code>
      </figcaption>
    </figure>
  )
}

export function WhichToUseExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <Case title="Wordmark" when="The default: site headers, footers, login pages. Use it wherever it fits." code="<Team1Wordmark />">
        <Team1Wordmark className="h-8" />
      </Case>
      <Case title="Wordmark with product" when="App headers, so people see which team1 product they are in." code={'<Team1Wordmark label="Hub" />'}>
        <Team1Wordmark label="Hub" className="h-8" />
      </Case>
      <Case title="Symbol" when="Where the wordmark is too wide: mobile headers, collapsed sidebars, loading screens." code="<Team1Symbol />">
        <Team1Symbol className="h-10" />
      </Case>
      <Case title="App icon" when="Square spots: avatars, app icons, social profile pictures. The official favicon, padding included." code="<Team1AppIcon />" bg="bg-white">
        <Team1AppIcon className="h-16" />
      </Case>
      <Case
        title="One-colour wordmark"
        when="On photos, gradients or solid red or black, where the red symbol would clash."
        code={'<Team1Wordmark variant="WHITE_ALTERNATIVE" />'}
        bg="bg-accent"
      >
        <Team1Wordmark variant="WHITE_ALTERNATIVE" className="h-8" />
      </Case>
      <Case title="Fixed variant" when="Pass a variant only when the background doesn't follow the theme, e.g. always-dark hero sections." code={'<Team1Wordmark variant="MAIN_WHITE" />'} bg="bg-black">
        <Team1Wordmark variant="MAIN_WHITE" className="h-8" />
      </Case>
    </div>
  )
}

export function FollowsThemeExample() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      {(['dark', 'light'] as const).map((theme) => (
        <figure key={theme} className="flex flex-col gap-2">
          <div data-theme={theme} className="flex h-24 items-center justify-center gap-6 rounded-card border border-border bg-background">
            <Team1Wordmark className="h-8" />
            <Team1Symbol className="h-8" />
          </div>
          <figcaption className="text-sm text-fg-muted">
            Same code, inside <code className="font-mono text-xs text-fg">data-theme="{theme}"</code>: shows{' '}
            <code className="font-mono text-xs text-fg">{theme === 'dark' ? 'MAIN_WHITE / Main' : 'BLACK_MAIN / Black_AvaRed'}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

// Each official variant on the background the brand guide intends it for.
const wordmarkUse: Record<(typeof WORDMARK_VARIANTS)[number], [bg: string, use: string]> = {
  MAIN_WHITE: ['bg-black', 'Dark backgrounds (default on dark)'],
  BLACK_MAIN: ['bg-white', 'Light backgrounds (default on light)'],
  WHITE_ALTERNATIVE: ['bg-accent', 'Photos, gradients, solid red or black'],
  BLACK_ALTERNATIVE: ['bg-white', 'Light backgrounds, monochrome'],
  RED_ALTERNATIVE: ['bg-white', 'White or light backgrounds'],
}
const symbolUse: Record<(typeof SYMBOL_VARIANTS)[number], [bg: string, use: string]> = {
  Main: ['bg-black', 'Dark (default on dark)'],
  Black_AvaRed: ['bg-white', 'Light (default on light)'],
  Black: ['bg-white', 'Light, monochrome'],
  White: ['bg-accent', 'Photos, red or black'],
  AvaRed: ['bg-white', 'White or light'],
}

export function AllWordmarkVariantsExample() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      {WORDMARK_VARIANTS.map((v) => (
        <Case key={v} title={v} when={wordmarkUse[v][1]} code={`<Team1Wordmark variant="${v}" />`} bg={wordmarkUse[v][0]}>
          <Team1Wordmark variant={v} className="h-8" />
        </Case>
      ))}
    </div>
  )
}

export function AllSymbolVariantsExample() {
  return (
    <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {SYMBOL_VARIANTS.map((v) => (
        <Case key={v} title={v} when={symbolUse[v][1]} code={`variant="${v}"`} bg={symbolUse[v][0]}>
          <div className="flex gap-3">
            <Team1Symbol variant={v} className="h-10" />
            <Team1Symbol variant={v} squared className="h-10" />
          </div>
        </Case>
      ))}
    </div>
  )
}
