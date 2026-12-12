/**
 * Coverage guard: exports map <-> src, the built dist, the COMPONENTS.md index and the docs examples all agree.
 * Builds with tsup once; everything derived from src is scanned, nothing is hard-coded per component.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

const pkgDir = path.resolve(import.meta.dirname, '..')
const srcDir = path.join(pkgDir, 'src')
const distDir = path.join(pkgDir, 'dist')
const examplesDir = path.resolve(pkgDir, '../../apps/docs/src/examples')

const pkg = JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8')) as {
  files: string[]
  exports: Record<string, string | { types?: string; default?: string }>
}
const read = (...p: string[]) => readFileSync(path.join(...p), 'utf8')

/** Component files: every top-level src/*.tsx, as names without extension. */
const components = readdirSync(srcDir)
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.replace(/\.tsx$/, ''))
  .sort()
const exportKeys = Object.keys(pkg.exports)
const componentsMd = read(pkgDir, 'COMPONENTS.md')

const isClient = (code: string) => /^\s*(['"])use client\1/.test(code)
/** Exported component names: capitalised `export function Name` / `export const Name`. */
const exportedNames = (code: string) => [...code.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map((m) => m[1]!)

/** Value (non-type) imports of other entries: [entry, sibling] pairs found by scanning src. */
function siblingPairs(): [string, string][] {
  const pairs: [string, string][] = []
  for (const entry of components) {
    const code = read(srcDir, `${entry}.tsx`)
    for (const m of code.matchAll(/^import (type )?[^'"]*? from '\.\/([\w-]+)'/gm)) {
      if (!m[1] && components.includes(m[2]!)) pairs.push([entry, m[2]!])
    }
  }
  return pairs
}

describe('coverage', () => {
  beforeAll(() => {
    execFileSync('pnpm', ['exec', 'tsup'], { cwd: pkgDir, stdio: 'pipe' })
  }, 300_000)

  it('exports map and src components match (plus ./eslint, ./fonts.css, ./theme.css and ./utils)', () => {
    expect(exportKeys.sort()).toEqual([...components.map((c) => `./${c}`), './eslint', './fonts.css', './theme.css', './utils'].sort())
  })

  it('every export target exists in dist', () => {
    const missing: string[] = []
    for (const [key, target] of Object.entries(pkg.exports)) {
      const files = typeof target === 'string' ? [target] : [target.types, target.default]
      if (typeof target !== 'string') expect(target.default, key).toBeTruthy()
      for (const f of files) if (f && !existsSync(path.join(pkgDir, f))) missing.push(`${key}: ${f}`)
    }
    expect(missing).toEqual([])
  })

  it("client entries start with 'use client' in dist", () => {
    const bad = components.filter(
      (c) => isClient(read(srcDir, `${c}.tsx`)) && !/^(['"])use client\1/.test(read(distDir, `${c}.js`)),
    )
    expect(bad).toEqual([])
  })

  it('dist/button.js pulls in no optional heavy dependency', () => {
    expect(read(distDir, 'button.js')).not.toMatch(/world-dots|react-markdown|qrcode/)
  })

  it('imports between entries stay external in dist and are not inlined', () => {
    const pairs = siblingPairs()
    expect(pairs.length).toBeGreaterThan(0)
    expect(pairs).toContainEqual(['list-state', 'spinner'])
    const problems: string[] = []
    for (const [entry, sibling] of pairs) {
      const code = read(distDir, `${entry}.js`)
      if (!new RegExp(`from ['"]\\./${sibling}\\.js['"]`).test(code)) problems.push(`${entry} does not import ./${sibling}.js`)
      for (const name of exportedNames(read(srcDir, `${sibling}.tsx`))) {
        if (new RegExp(`(?:function|const) ${name}\\b`).test(code)) problems.push(`${entry} inlines ${sibling}'s ${name}`)
      }
    }
    expect(problems).toEqual([])
  })

  it('every COMPONENTS.md row ends with "Also:" and at least three search words', () => {
    const rows = componentsMd.split('\n').filter((l) => /^\| \[[^\]]+\]\(docs\//.test(l))
    expect(rows.length).toBeGreaterThan(100)
    const bad = rows.filter((l) => {
      const words = / Also: ([^|]+)\. \|$/.exec(l)?.[1]
      return !words || /\bTODO\b/.test(words) || words.split(',').length < 3
    })
    expect(bad).toEqual([])
  })

  it('ships DESIGN.md, COMPONENTS.md and docs/', () => {
    expect(pkg.files).toEqual(expect.arrayContaining(['DESIGN.md', 'COMPONENTS.md', 'docs']))
  })

  it('every component has docs/<component>.md, linked from the COMPONENTS.md index', () => {
    const missing = components.filter((c) => !existsSync(path.join(pkgDir, 'docs', `${c}.md`)) || !componentsMd.includes(`(docs/${c}.md)`))
    expect(missing).toEqual([])
  })

  it('each docs/<component>.md mentions every name its component exports', () => {
    const missing = components.flatMap((c) => {
      const doc = existsSync(path.join(pkgDir, 'docs', `${c}.md`)) ? read(pkgDir, 'docs', `${c}.md`) : ''
      return exportedNames(read(srcDir, `${c}.tsx`)).filter((name) => !new RegExp(`\\b${name}\\b`).test(doc)).map((n) => `${c}: ${n}`)
    })
    expect(missing).toEqual([])
  })

  it('docs/theming.md lists every --t1-* property defined in theme.css', () => {
    const theming = read(pkgDir, 'docs', 'theming.md')
    const defined = new Set([...read(srcDir, 'theme.css').matchAll(/^\s*(--t1-[\w-]+)\s*:/gm)].map((m) => m[1]!))
    expect(defined.size).toBeGreaterThan(0)
    expect([...defined].filter((v) => !theming.includes(`\`${v}\``))).toEqual([])
  })

  it('every component has a docs example', () => {
    expect(components.filter((c) => !existsSync(path.join(examplesDir, `${c}.tsx`)))).toEqual([])
  })
})
