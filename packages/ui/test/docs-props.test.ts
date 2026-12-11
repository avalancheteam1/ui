/**
 * Docs drift guard: every prop a component declares itself (own members of its exported
 * *Props interfaces / type literals, no inherited DOM props) appears in backticks in docs/<component>.md.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const pkgDir = path.resolve(import.meta.dirname, '..')
const srcDir = path.join(pkgDir, 'src')

function ownProps(file: string): string[] {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const names: string[] = []
  const members = (ms: readonly ts.TypeElement[]) => {
    for (const m of ms) if ((ts.isPropertySignature(m) || ts.isMethodSignature(m)) && m.name && !ts.isComputedPropertyName(m.name)) names.push(m.name.getText().replace(/^['"]|['"]$/g, ''))
  }
  // Type literals reachable through intersections/parens, e.g. `Base & { extra: string }`.
  const literals = (t: ts.TypeNode): void => {
    if (ts.isTypeLiteralNode(t)) members(t.members)
    else if (ts.isIntersectionTypeNode(t) || ts.isUnionTypeNode(t)) t.types.forEach(literals)
    else if (ts.isParenthesizedTypeNode(t)) literals(t.type)
  }
  for (const st of sf.statements) {
    const exported = ts.canHaveModifiers(st) && ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) continue
    if (ts.isInterfaceDeclaration(st) && /Props$/.test(st.name.text)) members(st.members)
    else if (ts.isTypeAliasDeclaration(st) && /Props$/.test(st.name.text)) literals(st.type)
  }
  return [...new Set(names)]
}

/** Every component takes these (DESIGN.md rule 7 and the intro); not repeated per doc. */
const universal = new Set(['className', 'children'])

describe('docs props', () => {
  it('each own prop of a component is mentioned in backticks in docs/<component>.md', () => {
    const missing = readdirSync(srcDir)
      .filter((f) => f.endsWith('.tsx'))
      .flatMap((f) => {
        const c = f.replace(/\.tsx$/, '')
        const docFile = path.join(pkgDir, 'docs', `${c}.md`)
        const doc = existsSync(docFile) ? readFileSync(docFile, 'utf8') : ''
        return ownProps(path.join(srcDir, f))
          .filter((p) => !universal.has(p))
          .filter((p) => !new RegExp('`[^`]*\\b' + p.replace(/\W/g, '\\$&') + '\\b[^`]*`').test(doc))
          .map((p) => `${c}: ${p}`)
      })
    expect(missing).toEqual([])
  })
})
