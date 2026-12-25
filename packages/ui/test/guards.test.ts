/**
 * Package guards. They scan whatever exists in src/, so they hold in every build wave.
 * Each check is a pure function with a negative self-test on a fixture string.
 */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const pkgDir = path.resolve(import.meta.dirname, '..')
const srcDir = path.join(pkgDir, 'src')
const repoRoot = path.resolve(pkgDir, '../..')

// ---------------------------------------------------------------- file walking

function walk(dir: string, skip: (rel: string, name: string) => boolean = () => false, root = dir): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    const rel = path.relative(root, full).split(path.sep).join('/')
    if (skip(rel, entry.name)) continue
    if (entry.isDirectory()) out.push(...walk(full, skip, root))
    else if (entry.isFile()) out.push(rel)
  }
  return out
}

/** Source files under src/ as paths relative to src (e.g. `button.tsx`, `social/helpers.ts`). */
function srcFiles(): { rel: string; code: string }[] {
  return walk(srcDir)
    .filter((rel) => /\.(?:ts|tsx)$/.test(rel))
    .map((rel) => ({ rel, code: readFileSync(path.join(srcDir, rel), 'utf8') }))
}

// ---------------------------------------------------------------- imports

function importSpecifiers(code: string): string[] {
  const re = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g
  return [...code.matchAll(re)].map((m) => m[1]!)
}

function packageName(spec: string): string {
  const parts = spec.split('/')
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!
}

const BANNED_PACKAGES = [
  'radix-ui',
  'framer-motion',
  'motion',
  'react-icons',
  'next',
  'd3-geo',
  'topojson-client',
  'world-atlas',
]
const BANNED_SCOPES = ['@radix-ui/', '@ariakit/', '@a31labs/']

function bannedImports(code: string): string[] {
  return importSpecifiers(code).filter((spec) => {
    if (spec.startsWith('.')) return false
    const name = packageName(spec)
    return BANNED_PACKAGES.includes(name) || BANNED_SCOPES.some((scope) => name.startsWith(scope))
  })
}

const OPTIONAL_PEERS = ['react-markdown', 'remark-gfm', 'react-easy-crop', 'qrcode', 'simple-icons']
const OPTIONAL_PEER_FILES = [
  'markdown.tsx',
  'markdown-field.tsx',
  'image-crop-dialog.tsx',
  'qr-code-dialog.tsx',
  'share-dialog.tsx',
  'icon-picker.tsx',
  'social-icon.tsx',
  'social-link.tsx',
]
const OPTIONAL_PEER_DIRS = ['qr-code-dialog/', 'social/']

function optionalPeerViolations(rel: string, code: string): string[] {
  if (OPTIONAL_PEER_FILES.includes(rel) || OPTIONAL_PEER_DIRS.some((d) => rel.startsWith(d))) return []
  return importSpecifiers(code).filter((spec) => OPTIONAL_PEERS.includes(packageName(spec)))
}

// ---------------------------------------------------------------- colours and classes

const HEX = /(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi
const COLOUR_FN = /\b(?:rgba?|hsla?)\(/g
const PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder|shadow|decoration|accent|caret)-(?:zinc|gray|slate|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/g
// Tailwind 4 `dark:` follows prefers-color-scheme, not data-theme. Class usage only.
const DARK_VARIANT = /(^|[\s"'`{])dark:[\w[-]/gm

function matches(re: RegExp, code: string): string[] {
  return [...code.matchAll(re)].map((m) => m[0].trim())
}

// ---------------------------------------------------------------- theme variables

type ThemeVars = { dark: Map<string, string>; light: Map<string, string>; mapping: string[] }

function parseTheme(css: string): ThemeVars {
  const dark = new Map<string, string>()
  const light = new Map<string, string>()
  const mapping: string[] = []
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [, selector, body] of stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = selector!.trim()
    const decls = [...body!.matchAll(/(--t1-[\w-]+)\s*:\s*([^;]+);/g)]
    if (sel.startsWith('@theme')) mapping.push(...usedVars(body!))
    if (sel.split(',').some((s) => s.trim() === ':root')) for (const [, k, v] of decls) dark.set(k!, v!.trim())
    if (sel.includes('[data-theme="light"]')) for (const [, k, v] of decls) light.set(k!, v!.trim())
  }
  return { dark, light, mapping }
}

/** `var(--t1-x)` and Tailwind 4 shorthand `bg-(--t1-x)`. */
function usedVars(code: string): string[] {
  return [...code.matchAll(/\(\s*(--t1-[\w-]+)/g)].map((m) => m[1]!)
}

/** A literal colour must be themed: defined for light too. Values derived via var() follow automatically. */
function isLiteralColour(value: string): boolean {
  return /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/i.test(value)
}

function undefinedVars(used: string[], theme: ThemeVars): string[] {
  return [...new Set(used)].filter((v) => !theme.dark.has(v))
}

function unthemedColours(theme: ThemeVars): string[] {
  return [...theme.dark].filter(([k, v]) => isLiteralColour(v) && !theme.light.has(k)).map(([k]) => k)
}

// ---------------------------------------------------------------- brand word (repo-wide)

// Built by concatenation so this file never contains the word itself.
const BRAND_NEEDLE = new RegExp('\\b' + 'r' + 'ax' + '\\b', 'i')
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.md', '.css', '.html', '.yaml', '.yml'])
const SKIP_DIRS = new Set(['node_modules', 'dist', '.local', '.git', 'test-results', 'playwright-report', 'coverage'])
const SKIP_PATHS = new Set(['apps/docs/e2e/screenshots'])

function brandWordHits(root: string): string[] {
  const files = walk(root, (rel, name) => SKIP_DIRS.has(name) || SKIP_PATHS.has(rel))
  return files.filter(
    (rel) => TEXT_EXTENSIONS.has(path.extname(rel)) && BRAND_NEEDLE.test(readFileSync(path.join(root, rel), 'utf8')),
  )
}

// ---------------------------------------------------------------- self-tests

describe('guard checks reject bad fixtures', () => {
  it('banned imports', () => {
    const code = [
      "import * as Dialog from '@radix-ui/react-dialog'",
      "import { Slot } from 'radix-ui'",
      "import { motion } from 'framer-motion'",
      "import { animate } from 'motion/react'",
      "import { FaX } from 'react-icons/fa'",
      "import Link from 'next/link'",
      "import { Menu } from '@ariakit/react'",
      "import { x } from '@a31labs/core'",
      "import { geoNaturalEarth1 } from 'd3-geo'",
      "const t = require('topojson-client')",
      "const w = await import('world-atlas/countries-50m.json')",
    ].join('\n')
    expect(bannedImports(code)).toHaveLength(11)
    expect(bannedImports("import { cn } from './utils'\nimport { Dialog } from '@base-ui/react/dialog'\nimport x from 'nextra'")).toEqual([])
  })

  it('optional peers outside the allowlist', () => {
    const code = "import Markdown from 'react-markdown'\nimport { siGithub } from 'simple-icons'"
    expect(optionalPeerViolations('button.tsx', code)).toHaveLength(2)
    expect(optionalPeerViolations('markdown.tsx', code)).toEqual([])
    expect(optionalPeerViolations('social/helpers.ts', code)).toEqual([])
    expect(optionalPeerViolations('qr-code-dialog/qr.ts', "import QRCode from 'qrcode'")).toEqual([])
  })

  it('hex colours', () => {
    expect(matches(HEX, "const c = '#E6212F'; const d = '#fff'; const e = '#0000ff80'")).toHaveLength(3)
    expect(matches(HEX, "href='#/button' entity='&#8203;' id='#main'")).toEqual([])
  })

  it('rgb/hsl colour functions', () => {
    expect(matches(COLOUR_FN, 'color: rgb(0 0 0); background: rgba(0,0,0,.5); hsl(0 0% 0%) hsla(0,0%,0%,1)')).toHaveLength(4)
    expect(matches(COLOUR_FN, 'color-mix(in srgb, var(--t1-accent) 10%, transparent)')).toEqual([])
  })

  it('Tailwind default palette utilities', () => {
    expect(matches(PALETTE, 'bg-white text-zinc-900 hover:border-red-500 ring-black/10 fill-sky-400')).toHaveLength(5)
    expect(matches(PALETTE, 'bg-surface text-fg-muted border-border bg-accent text-tone-danger bg-tone-neutral-soft')).toEqual([])
  })

  it('dark: variant', () => {
    expect(matches(DARK_VARIANT, 'className="dark:bg-surface"')).toHaveLength(1)
    expect(matches(DARK_VARIANT, "cn('p-2 dark:[&>svg]:hidden')")).toHaveLength(1)
    expect(matches(DARK_VARIANT, 'const modes = { dark: { a: 1 } }')).toEqual([])
  })

  it('undefined and unthemed variables', () => {
    const theme = parseTheme(`
      :root, [data-theme="dark"] { --t1-bg: #000000; --t1-radius: 12px; --t1-fg: rgba(0,0,0,1); }
      [data-theme="light"] { --t1-bg: #ffffff; }
      @theme inline { --color-x: var(--t1-missing); }
    `)
    expect(undefinedVars(['--t1-bg', '--t1-nope'], theme)).toEqual(['--t1-nope'])
    expect(undefinedVars(usedVars('bg-(--t1-also-nope) var(--t1-radius)'), theme)).toEqual(['--t1-also-nope'])
    expect(undefinedVars(theme.mapping, theme)).toEqual(['--t1-missing'])
    expect(unthemedColours(theme)).toEqual(['--t1-fg'])
  })

  it('brand word scan finds text files and ignores binaries and skipped dirs', () => {
    const word = 'r' + 'ax'
    const dir = mkdtempSync(path.join(tmpdir(), 'guards-'))
    try {
      writeFileSync(path.join(dir, 'shot.png'), `binary ${word} bytes`)
      writeFileSync(path.join(dir, 'ok.md'), 'syntax and parallax are fine')
      mkdirSync(path.join(dir, 'node_modules'))
      writeFileSync(path.join(dir, 'node_modules', 'dep.js'), `// ${word}`)
      mkdirSync(path.join(dir, 'apps/docs/e2e/screenshots'), { recursive: true })
      writeFileSync(path.join(dir, 'apps/docs/e2e/screenshots/a.json'), `"${word}"`)
      expect(brandWordHits(dir)).toEqual([])

      writeFileSync(path.join(dir, 'notes.md'), `uses ${word.toUpperCase()} here`)
      expect(brandWordHits(dir)).toEqual(['notes.md'])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

// ---------------------------------------------------------------- onChange carries events only

/** `onChange` declarations whose first parameter is not an event (value callbacks are `onValueChange`). */
function valueOnChange(code: string): string[] {
  return [...code.matchAll(/^\s*onChange\??:\s*\(\s*\w+\??:\s*([^,)]*)/gm)]
    .filter((m) => !/Event/.test(m[1]!))
    .map((m) => m[0].trim())
}

describe('onChange guard rejects a bad fixture', () => {
  it('flags a value callback and accepts an event handler', () => {
    expect(valueOnChange('  onChange?: (value: string) => void\n  onChange: (e: ChangeEvent<HTMLInputElement>) => void')).toHaveLength(1)
  })
})

/** True when the file reads a label namespace but declares no `labels` prop (DESIGN.md rule 6). */
function lacksLabelsProp(code: string): boolean {
  return /\buseLabels\(/.test(code) && !/\blabels\??:/.test(code)
}

/** `useLabels('ns')` calls without a second argument: the component would ignore its `labels` prop. */
function labelsCallsWithoutOverrides(code: string): string[] {
  return [...code.matchAll(/\buseLabels\(\s*'(\w+)'\s*\)/g)].map((m) => m[1]!)
}

/** `file: namespaces` whose `useLabels` call legitimately has no overrides (no `labels` prop on that component or hook). */
const noOverridesExceptions: Record<string, string[]> = {}

/** Files that call `useLabels` without a component props object: the provider and hooks module itself. */
const labelsPropExceptions = new Set(['labels.tsx'])

describe('labels prop guard rejects a bad fixture', () => {
  it('flags a component without a labels prop and accepts one with it', () => {
    expect(lacksLabelsProp("const l = useLabels('banner', { dismiss })")).toBe(true)
    expect(lacksLabelsProp("labels?: LabelsOf<'banner'>\nconst l = useLabels('banner', labels)")).toBe(false)
    expect(labelsCallsWithoutOverrides("useLabels('shareDialog')")).toEqual(['shareDialog'])
    expect(labelsCallsWithoutOverrides("useLabels('shareDialog', labels)")).toEqual([])
  })
})

/** Physical direction utilities (`ml-`, `pr-`, `left-`, `text-right`, `border-l`, `rounded-tr-`...); use the logical ones. Centering `left-1/2` is fine. */
const PHYSICAL_DIRECTION = /(?<![\w-])-?(?:(?:ml|mr|pl|pr|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-(?=[\d[(a-z])|(?:left|right)-(?=[\d[(]|full|px)(?!1\/2)|float-(?:left|right)\b|origin-(?:top-)?(?:left|right)\b|border-[lr](?=[\s"'`-])|(?<!rtl:)text-(?:left|right)\b|rounded-(?:l|r|tl|tr|bl|br)(?=[\s"'`-]))/g

function physicalDirection(code: string, exempt?: RegExp): string[] {
  return code
    .split('\n')
    .filter((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line) && !exempt?.test(line))
    .flatMap((line) => [...line.matchAll(PHYSICAL_DIRECTION)].map((m) => m[0]))
}

/** Lines that are physical on purpose, per file (a regex over the line), each with the reason. */
const physicalDirectionExceptions: Record<string, RegExp> = {
  // Drawer side="left" | "right" is a physical API
  'dialog.tsx': /^\s*(?:left|right):|^\s+'top-\(--keyboard-top,0px\) bottom-\(--keyboard-bottom,0px\) (?:left|right)-0 /,
}

describe('physical direction guard rejects a bad fixture', () => {
  it('flags physical utilities and accepts logical ones and centering', () => {
    expect(physicalDirection('className="ml-2 pr-3 text-right -left-1 border-l rounded-tr-card left-full right-px float-left origin-right"')).toHaveLength(10)
    expect(physicalDirection('className="ms-2 pe-3 text-end -start-1 border-s rounded-ee-card left-1/2 -translate-x-1/2"')).toEqual([])
  })
})

// ---------------------------------------------------------------- real checks

// ---------------------------------------------------------------- server-safe modules

const isClientModule = (code: string) => /^\s*(?:\/\*[\s\S]*?\*\/\s*)?['"]use client['"]/.test(code)

/**
 * In a React Server Component every export of a 'use client' module is only a reference: it can be rendered as a
 * component, but calling it (or reading it as a value) throws. So a module without 'use client' may import only
 * components (capitalised names) and types from a client module.
 */
function clientValueImports(code: string, isClient: (specifier: string) => boolean): string[] {
  if (isClientModule(code)) return []
  const hits: string[] = []
  for (const m of code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/g)) {
    if (m[1] || !isClient(m[3]!)) continue
    for (const part of m[2]!.split(',')) {
      const name = part.trim().split(/\s+as\s+/)[0]!
      if (name && !name.startsWith('type ') && !/^[A-Z]/.test(name)) hits.push(`${name} from ${m[3]}`)
    }
  }
  return hits
}

describe('server-safe guard rejects a bad fixture', () => {
  const client = (s: string) => s === './button'
  it('flags a function imported from a client module into a module without use client', () => {
    expect(clientValueImports("import { textRuns, Button, type ButtonProps } from './button'", client)).toEqual(['textRuns from ./button'])
  })
  it('allows components, types, server-safe modules and client importers', () => {
    expect(clientValueImports("import { Button, type ButtonProps } from './button'\nimport type { x } from './button'\nimport { cn } from './utils'", client)).toEqual([])
    expect(clientValueImports("'use client'\nimport { textRuns } from './button'", client)).toEqual([])
  })
})

/**
 * Locale rules: no `toLocale*String` (it throws on a malformed tag and skips `canonicalLocale`), no English written into an
 * `Intl` constructor, and no `localeCompare` without a locale. Files that only parse or sort machine values are exempt.
 */
const LOCALE_EXEMPT = new Set([
  'date-time-input/zoned.ts', // parses wall-clock time with a fixed en-US formatter, never shown
  'timezone-select.tsx', // reads UTC offsets with en-US and sorts IANA ids, never shown as prose
  'internal/number-format.ts', // the en-US fallback for a malformed tag
  'labels.tsx', // English default strings
])
function localeViolations(code: string): string[] {
  return [
    ...matches(/\.toLocale(?:Date|Time)?String\(/g, code),
    ...matches(/Intl\.\w+\(\s*['"]en/g, code),
    ...matches(/\.localeCompare\((?:[^,()]|\([^()]*\))*\)/g, code),
  ]
}

describe('locale guard rejects a bad fixture', () => {
  it('flags toLocaleString, a hard-coded English locale and localeCompare without a locale', () => {
    expect(localeViolations('n.toLocaleString(locale)')).toHaveLength(1)
    expect(localeViolations("new Intl.DateTimeFormat('en-GB', {})")).toHaveLength(1)
    expect(localeViolations('a.localeCompare(nameOf(b))')).toHaveLength(1)
  })
  it('allows a locale argument and the formatting helpers', () => {
    expect(localeViolations('a.localeCompare(b, locale)\nnew Intl.DateTimeFormat(canonicalLocale(l), {})')).toEqual([])
  })
})

describe('packages/ui/src', () => {
  const files = srcFiles()
  const theme = parseTheme(readFileSync(path.join(srcDir, 'theme.css'), 'utf8'))

  it('formats and sorts with a locale, never English written into the code', () => {
    const hits = files.filter((f) => !LOCALE_EXEMPT.has(f.rel)).flatMap((f) => localeViolations(f.code).map((s) => `${f.rel}: ${s}`))
    expect(hits).toEqual([])
  })

  it('imports no banned package', () => {
    const hits = files.flatMap((f) => bannedImports(f.code).map((s) => `${f.rel}: ${s}`))
    expect(hits).toEqual([])
  })

  it('modules without use client import only components and types from client modules (Server Components)', () => {
    const client = new Set(files.filter((f) => isClientModule(f.code)).map((f) => f.rel.replace(/\.tsx?$/, '')))
    const hits = files.flatMap((f) =>
      clientValueImports(f.code, (spec) => client.has(path.posix.join(path.posix.dirname(f.rel), spec))).map((s) => `${f.rel}: ${s}`),
    )
    expect(hits).toEqual([])
  })

  it('declares onChange only for events, never values', () => {
    expect(files.flatMap((f) => valueOnChange(f.code).map((s) => `${f.rel}: ${s}`))).toEqual([])
  })

  it('passes `labels` to every useLabels call', () => {
    expect(files.flatMap((f) => labelsCallsWithoutOverrides(f.code).filter((ns) => !noOverridesExceptions[f.rel]?.includes(ns)).map((ns) => `${f.rel}: ${ns}`))).toEqual([])
  })

  it('gives every component that calls useLabels a `labels` prop', () => {
    expect(files.filter((f) => !labelsPropExceptions.has(f.rel) && lacksLabelsProp(f.code)).map((f) => f.rel)).toEqual([])
  })

  it('uses logical direction utilities (RTL), except the allow-listed physical lines', () => {
    const hits = files
      .flatMap((f) => physicalDirection(f.code, physicalDirectionExceptions[f.rel]).map((s) => `${f.rel}: ${s}`))
    expect(hits).toEqual([])
  })

  it('imports optional peers only from the allowlisted components', () => {
    const hits = files.flatMap((f) => optionalPeerViolations(f.rel, f.code).map((s) => `${f.rel}: ${s}`))
    expect(hits).toEqual([])
  })

  it.each([
    ['hex colour', HEX],
    ['rgb()/hsl() colour', COLOUR_FN],
    ['Tailwind palette utility', PALETTE],
    ['dark: variant', DARK_VARIANT],
  ] as const)('contains no %s', (_label, re) => {
    // Colour data, not theme: the official logo fills (never recoloured) and the ColorPicker presets (user data).
    const themed = files.filter((f) => f.rel !== 'team1-logo/logos.ts' && f.rel !== 'color-picker/swatches.ts')
    const hits = themed.flatMap((f) => matches(re, f.code).map((m) => `${f.rel}: ${m}`))
    expect(hits).toEqual([])
  })

  it('uses only --t1-* variables defined in theme.css', () => {
    const used = [...files.flatMap((f) => usedVars(f.code)), ...theme.mapping]
    expect(undefinedVars(used, theme)).toEqual([])
  })

  it('themes every literal colour for light too', () => {
    expect(theme.dark.size).toBeGreaterThan(0)
    expect(unthemedColours(theme)).toEqual([])
  })

  it('theme.css has no prefers-color-scheme block', () => {
    const css = readFileSync(path.join(srcDir, 'theme.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).not.toMatch(/prefers-color-scheme/)
  })
})

describe('repository', () => {
  it('never mentions the banned brand word', () => {
    expect(brandWordHits(repoRoot)).toEqual([])
  })
})
