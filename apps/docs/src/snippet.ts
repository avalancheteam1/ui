/**
 * Extract the source of one exported function from an example module, prefixed with
 * the module's package imports (`@avalancheteam1/ui/*`, `react`, `lucide-react`, ...) so the
 * snippet compiles when pasted. Relative imports (docs-only helpers) are left out.
 *
 * Relies on the example file contract (see app.tsx): each example is a top-level
 * `export function Name(...) {` whose closing brace is a `}` at the start of a line.
 */
export function extractSnippet(source: string, exportName: string): string {
  const lines = source.split('\n')
  const start = lines.findIndex((l) => new RegExp(`^export function ${exportName}\\b`).test(l))
  if (start === -1) return ''
  const endOffset = lines.slice(start).findIndex((l) => l.startsWith('}'))
  const end = endOffset === -1 ? lines.length : start + endOffset + 1
  const body = lines.slice(start, end).join('\n')

  const imports = [...source.matchAll(/^import\s[^'"]*?['"]([^'"]+)['"];?[ \t]*$/gm)]
    .filter((m) => !m[1]!.startsWith('.'))
    .map((m) => m[0].trim())

  return imports.length ? `${imports.join('\n')}\n\n${body}` : body
}
