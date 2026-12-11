import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig, type Options } from 'tsup'
import pkg from './package.json' with { type: 'json' }

type EsbuildPlugin = NonNullable<Options['esbuildPlugins']>[number]

const srcDir = path.resolve(import.meta.dirname, 'src')
const distDir = path.resolve(import.meta.dirname, 'dist')

// Entries: every top-level src/*.tsx plus utils.ts. Files in subfolders are helpers
// and get bundled into the entry that imports them.
const entryNames = (await readdir(srcDir))
  .filter((f) => f.endsWith('.tsx') || f === 'utils.ts')
  .map((f) => f.replace(/\.tsx?$/, ''))
const entryPaths = new Set(entryNames.map((n) => path.join(srcDir, n)))

const external = [
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.peerDependencies),
].map((dep) => new RegExp(`^${dep.replace(/[/.]/g, '\\$&')}(?:/|$)`))

/**
 * Keep imports between entries external: `./field` imported from input.tsx (or from a
 * helper folder) is rewritten to `./field.js`, so each shared module (e.g. Field
 * context) exists once in dist. dist is flat, so the path is always `./<entry>.js`.
 */
const siblingEntries: EsbuildPlugin = {
  name: 'team1-sibling-entries',
  setup(build) {
    build.onResolve({ filter: /^\.\.?\// }, (args) => {
      if (!args.importer) return undefined
      const target = path.resolve(args.resolveDir, args.path).replace(/\.(?:js|ts|tsx)$/, '')
      if (!entryPaths.has(target)) return undefined
      if (target === args.importer.replace(/\.tsx?$/, '')) return undefined
      return { path: `./${path.basename(target)}.js`, external: true }
    })
  },
}

/**
 * A dynamically imported .json (e.g. the WorldMap outlines) stays out of the entry: the import
 * becomes `./<name>.js`, written by onSuccess as an ES module, so only apps that load it download it.
 */
const lazyJson = new Map<string, string>()
const lazyJsonChunks: EsbuildPlugin = {
  name: 'team1-lazy-json',
  setup(build) {
    build.onResolve({ filter: /\.json$/ }, (args) => {
      if (args.kind !== 'dynamic-import') return undefined
      const name = path.basename(args.path, '.json')
      lazyJson.set(name, path.resolve(args.resolveDir, args.path))
      return { path: `./${name}.js`, external: true }
    })
  },
}

export default defineConfig({
  entry: entryNames.map((n) => `src/${n}${n === 'utils' ? '.ts' : '.tsx'}`),
  format: ['esm'],
  dts: true,
  clean: true,
  splitting: false,
  target: 'es2022',
  external,
  esbuildPlugins: [siblingEntries, lazyJsonChunks],
  // Client entries are the ones whose source starts with the 'use client' directive.
  // Make sure the built file starts with it too (bundlers may drop module directives;
  // keep `treeshake` off, its rollup pass strips them).
  async onSuccess() {
    for (const name of entryNames) {
      const source = await readFile(path.join(srcDir, `${name}${name === 'utils' ? '.ts' : '.tsx'}`), 'utf8')
      if (!/^\s*(['"])use client\1/.test(source)) continue
      const out = path.join(distDir, `${name}.js`)
      const code = await readFile(out, 'utf8')
      if (!/^(['"])use client\1/.test(code)) await writeFile(out, `'use client';\n${code}`)
    }
    for (const [name, file] of lazyJson) await writeFile(path.join(distDir, `${name}.js`), `export default ${(await readFile(file, 'utf8')).trim()}\n`)
    await copyFile(path.join(srcDir, 'theme.css'), path.join(distDir, 'theme.css'))
    await copyFile(path.join(srcDir, 'fonts.css'), path.join(distDir, 'fonts.css'))
  },
})
