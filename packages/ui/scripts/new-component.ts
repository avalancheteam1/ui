/**
 * Scaffold a component: pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<description>"
 * Creates src, docs, docs example and test files, then adds the exports entry and the COMPONENTS.md table row.
 * Set NEW_COMPONENT_ROOT to run against a copy of the repo (used for dry runs).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const [name, description] = process.argv.slice(2)
if (!name || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) || !description) {
  console.error('Usage: new-component <kebab-name> "<one-line description>"')
  process.exit(1)
}
const Pascal = name.split('-').map((p) => p[0]!.toUpperCase() + p.slice(1)).join('')
const root = process.env.NEW_COMPONENT_ROOT ?? path.resolve(import.meta.dirname, '../../..')
const pkgDir = path.join(root, 'packages/ui')
const files: Record<string, string> = {
  [path.join(pkgDir, `src/${name}.tsx`)]: `import type { ComponentProps } from 'react'
import { cn } from './utils'

export type ${Pascal}Props = ComponentProps<'div'>

/** ${description} */
export function ${Pascal}({ className, ...props }: ${Pascal}Props) {
  return <div {...props} className={cn('', className)} />
}
`,
  [path.join(pkgDir, `docs/${name}.md`)]: `# ${Pascal}

\`import { ${Pascal} } from '@avalancheteam1/ui/${name}'\`

${description}

\`\`\`tsx
<${Pascal} />
\`\`\`
`,
  [path.join(root, `apps/docs/src/examples/${name}.tsx`)]: `import { ${Pascal} } from '@avalancheteam1/ui/${name}'

export const meta = { group: 'Display', name: '${Pascal}', description: '${description.replace(/'/g, "\\'")}' }

export function BasicExample() {
  return <${Pascal} className="text-sm text-fg">${Pascal}</${Pascal}>
}
`,
  [path.join(pkgDir, `test/${name}.test.tsx`)]: `import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ${Pascal} } from '../src/${name}'

describe('${Pascal}', () => {
  it('renders children and merges className', () => {
    render(<${Pascal} className="extra">hello</${Pascal}>)
    expect(screen.getByText('hello')).toHaveClass('extra')
  })
})
`,
}

const clash = Object.keys(files).filter(existsSync)
if (clash.length) {
  console.error(`Refusing to overwrite:\n${clash.join('\n')}`)
  process.exit(1)
}

const pkgPath = path.join(pkgDir, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { exports: Record<string, unknown> }
const designPath = path.join(pkgDir, 'COMPONENTS.md')
const design = readFileSync(designPath, 'utf8').split('\n')
const row = `| [${Pascal}](docs/${name}.md) | \`@avalancheteam1/ui/${name}\` | ${description} Also: TODO. |`
const rowRe = /^\| \[([^\]]+)\]\(docs\/[\w-]+\.md\)/
const rows = design.map((l, i) => [l.match(rowRe)?.[1], i] as const).filter(([n]) => n)
if (!rows.length || pkg.exports[`./${name}`]) {
  console.error('COMPONENTS.md table not found or export already exists')
  process.exit(1)
}
const after = rows.filter(([n]) => n!.toLowerCase() < Pascal.toLowerCase()).at(-1)
design.splice(after ? after[1] + 1 : rows[0]![1], 0, row)

// Keep component exports sorted, with the non-component keys (./eslint, ./fonts.css, ./theme.css, ./utils) last.
const entry = { types: `./dist/${name}.d.ts`, default: `./dist/${name}.js` }
pkg.exports[`./${name}`] = entry
const isComponent = (k: string) => !/^\.\/(eslint|fonts\.css|theme\.css|utils)$/.test(k)
const keys = Object.keys(pkg.exports)
pkg.exports = Object.fromEntries(
  [...keys.filter(isComponent).sort(), ...keys.filter((k) => !isComponent(k))].map((k) => [k, pkg.exports[k]]),
)

if (process.env.DRY_RUN) {
  console.log([...Object.keys(files), pkgPath, designPath].join('\n'))
  process.exit(0)
}
for (const [file, content] of Object.entries(files)) writeFileSync(file, content)
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
writeFileSync(designPath, design.join('\n'))
console.log(`Created ${name}. Fill in the component and the search words after "Also:" in COMPONENTS.md, then run pnpm test.`)
