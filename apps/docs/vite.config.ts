import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const uiSrc = path.resolve(import.meta.dirname, '../../packages/ui/src')

/**
 * `virtual:docs-meta`: the `meta` object of every example and demo app, read from the source files at
 * build time, so the shell has page metadata without importing (and bundling) the example code.
 * (`import.meta.glob(..., { import: 'meta' })` does not tree-shake the modules out.)
 */
function docsMeta(): Plugin {
  const id = '\0virtual:docs-meta'
  const read = (dir: string) =>
    Object.fromEntries(
      fs
        .readdirSync(path.resolve(import.meta.dirname, 'src', dir))
        .filter((f) => f.endsWith('.tsx'))
        .map((f) => {
          const src = fs.readFileSync(path.resolve(import.meta.dirname, 'src', dir, f), 'utf8')
          const start = src.indexOf('{', src.indexOf('export const meta ='))
          let depth = 0
          let end = start
          for (; end < src.length; end++) {
            if (src[end] === '{') depth++
            else if (src[end] === '}' && --depth === 0) break
          }
          return [`./${dir}/${f}`, new Function(`return (${src.slice(start, end + 1)})`)()]
        }),
    )
  return {
    name: 'docs-meta',
    resolveId: (source) => (source === 'virtual:docs-meta' ? id : undefined),
    load: (loaded) =>
      loaded === id ? `export const examples = ${JSON.stringify(read('examples'))}\nexport const apps = ${JSON.stringify(read('apps'))}` : undefined,
  }
}

export default defineConfig({
  // Relative base so the static build works from any path.
  base: './',
  plugins: [react(), tailwindcss(), docsMeta()],
  resolve: {
    // Use the library source directly (mirrors tsconfig paths), so no build of
    // packages/ui is needed for dev, typecheck or tests.
    alias: [{ find: /^@avalancheteam1\/ui\/(.*)$/, replacement: `${uiSrc}/$1` }],
  },
})
