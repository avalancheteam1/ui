import { Button } from '@avalancheteam1/ui/button'
import { useEffect, useRef, useState } from 'react'
import { colorFormats } from './color'

/** Styles page: the theme tokens, rendered live from theme.css so it never drifts. */
const colors: [group: string, tokens: [name: string, use: string][]][] = [
  [
    'Surfaces',
    [
      ['--t1-bg', 'Page background'],
      ['--t1-surface', 'Cards, panels, popovers'],
      ['--t1-surface-2', 'Inputs, menus, nested elements'],
      ['--t1-surface-subtle', 'Hairline card fill'],
      ['--t1-surface-hover', 'Hover on surfaces'],
      ['--t1-border', 'Hairlines'],
      ['--t1-border-strong', 'Emphasised borders'],
      ['--t1-input-border', 'Control edges'],
    ],
  ],
  [
    'Text',
    [
      ['--t1-fg-strong', 'Headings'],
      ['--t1-fg', 'Body text'],
      ['--t1-fg-secondary', 'Supporting copy'],
      ['--t1-fg-muted', 'Captions, hints'],
      ['--t1-fg-faint', 'Icons, separators (not body text)'],
      ['--t1-fg-accent', 'Red text and links'],
    ],
  ],
  [
    'Brand',
    [
      ['--t1-accent', 'Ava Red: CTAs, active states'],
      ['--t1-accent-hover', 'Hover'],
      ['--t1-accent-active', 'Pressed'],
      ['--t1-accent-soft', 'Selected backgrounds'],
    ],
  ],
  [
    'Status',
    [
      ['--t1-info', 'Informational'],
      ['--t1-success', 'Done, confirmed'],
      ['--t1-warning', 'Pending, caution'],
      ['--t1-danger', 'Errors (never Ava Red)'],
      ['--t1-neutral', 'Neutral'],
    ],
  ],
]

const radii: [string, string][] = [
  ['--t1-radius-chip', 'Chips, tags'],
  ['--t1-radius-button', 'Buttons'],
  ['--t1-radius-pill', 'Badges, chips, segmented controls'],
  ['--t1-radius-control', 'Inputs, menus'],
  ['--t1-radius-card', 'Cards, dialogs'],
  ['--t1-radius-full', 'Round by nature: avatars, switches'],
]

const type: [string, string, string][] = [
  ['Heading 1', 'font-heading text-4xl font-medium', 'Kanit Medium 36'],
  ['Heading 2', 'font-heading text-3xl font-medium', 'Kanit Medium 30'],
  ['Heading 3', 'font-heading text-2xl font-medium', 'Kanit Medium 24'],
  ['Display', 'font-heading text-display font-medium', 'Kanit Medium, fluid 36 to 60'],
  ['Body large', 'text-lg', 'Inter 18'],
  ['Body', 'text-base', 'Inter 16'],
  ['Small', 'text-sm', 'Inter 14'],
  ['1,284', 'font-heading text-5xl font-medium', 'Kanit Medium, key figures'],
]

/** One colour: swatch plus copyable hex, rgb and CSS variable, re-read when the theme switches. */
function Swatch({ name, use }: { name: string; use: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [formats, setFormats] = useState<{ hex: string; rgb: string } | null>(null)
  const [copied, setCopied] = useState('')
  useEffect(() => {
    const read = () => ref.current && setFormats(colorFormats(getComputedStyle(ref.current).backgroundColor))
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
    } catch {
      setCopied('')
    }
    setTimeout(() => setCopied(''), 1500)
  }
  const values = [formats?.hex, formats?.rgb, `var(${name})`].filter((v): v is string => !!v)
  return (
    <li className="overflow-hidden rounded-card border border-border bg-surface">
      <div ref={ref} className="h-16 border-b border-border" style={{ background: `var(${name})` }} />
      <div className="p-3">
        <p className="text-sm font-medium text-fg-strong">{use}</p>
        <ul className="mt-2 flex flex-col gap-1">
          {values.map((v) => (
            <li key={v}>
              <Button
                variant="plain"
                onClick={() => copy(v)}
                aria-label={`Copy ${v}`}
                className="block w-full truncate rounded-chip px-1.5 py-0.5 text-left font-mono text-xs text-fg hover:bg-surface-hover"
              >
                {copied === v ? 'Copied' : v}
              </Button>
            </li>
          ))}
        </ul>
        <span className="sr-only" aria-live="polite">
          {copied && 'Copied'}
        </span>
      </div>
    </li>
  )
}

export function Tokens() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-4xl font-medium text-fg-strong">
        Styles<span className="text-accent">.</span>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-fg-muted">
        Every value lives in <code className="font-mono text-base">@avalancheteam1/ui/theme.css</code> and follows the team1-network
        redesign. Change it there and every component follows. Click a value to copy it; switch the theme for the light
        values.
      </p>

      {colors.map(([group, tokens]) => (
        <section key={group} className="mt-10">
          <h2 className="font-heading text-2xl font-medium text-fg-strong">{group}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tokens.map(([name, use]) => (
              <Swatch key={name} name={name} use={use} />
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-medium text-fg-strong">Radius</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {radii.map(([name, use]) => (
            <li key={name} className="flex items-center gap-4 rounded-card border border-border bg-surface p-4">
              <div className="size-12 shrink-0 border-2 border-accent bg-accent-soft" style={{ borderRadius: `var(${name})` }} />
              <div>
                <code className="font-mono text-xs text-fg-strong">{name}</code>
                <p className="mt-0.5 text-sm text-fg-muted">{use}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-medium text-fg-strong">Type</h2>
        <ul className="mt-4 divide-y divide-border rounded-card border border-border bg-surface">
          {type.map(([sample, cls, note]) => (
            <li key={sample} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-4">
              <span className={`${cls} text-fg-strong`}>{sample}</span>
              <span className="text-sm text-fg-muted">{note}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
