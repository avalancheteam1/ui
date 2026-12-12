import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import preset from '../eslint.js'

const lint = async (code: string) => {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: [{ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }, ...preset],
  })
  const [res] = await eslint.lintText(code, { filePath: 'app.jsx' })
  return res!.messages.map((m) => `${m.severity === 2 ? 'error' : 'warn'}:${m.ruleId}`)
}

describe('eslint preset', () => {
  it.each([
    ['hex colour', `const a = <p className="x" style={{ color: '#ff0000' }} />`, 'error:no-restricted-syntax'],
    ['rgb colour', "const a = 'rgba(0, 0, 0, .5)'", 'error:no-restricted-syntax'],
    ['palette class', 'const a = <p className="bg-white text-zinc-900" />', 'error:no-restricted-syntax'],
    ['dark: variant', 'const a = <p className={`p-2 dark:bg-surface`} />', 'error:no-restricted-syntax'],
    ['wrapped primitive', "import { Dialog } from '@base-ui/react/dialog'", 'error:no-restricted-imports'],
    ['raw button', 'const a = <button>x</button>', 'warn:t1/no-raw-button'],
  ])('flags %s', async (_n, code, expected) => {
    expect(await lint(code)).toContain(expected)
  })

  it.each(['Order #1234', 'PR #123', 'Ticket #4521 closed', 'Issue #12', 'Order #123456', 'Invoice #20241201', 'see #decade', 'Join #cafe', 'issue #12a', 'https://example.com/docs#abc', '#faq', '#/add'])('does not flag %j as a colour', async (text) => {
    expect(await lint(`const a = ${JSON.stringify(text)}`)).toEqual([])
  })

  it.each(['#fff', '#000', 'bg-[#e6212f]', 'color: #000', 'color:#1a1b1c', '1px solid #1a1b1c', '1px solid #000', 'border: 1px solid #333', 'shadow-[0_0_0_1px_#000]', '#FFFFFF80'])('still flags %j as a colour', async (text) => {
    expect(await lint(`const a = ${JSON.stringify(text)}`)).toContain('error:no-restricted-syntax')
  })

  it('suggests only entries the package exports', () => {
    const exportsMap = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf8')).exports as Record<string, unknown>
    const restricted = preset.flatMap((c) => c.rules?.['no-restricted-imports'] ?? []) as unknown[]
    const patterns = restricted.flatMap((r) => (typeof r === 'object' && r && 'patterns' in r ? (r as { patterns: { message: string }[] }).patterns : []))
    expect(patterns.length).toBeGreaterThan(20)
    for (const { message } of patterns) {
      const entry = /@avalancheteam1\/ui\/(\S+) instead/.exec(message)?.[1]
      expect(Object.keys(exportsMap), message).toContain(`./${entry}`)
    }
  })

  it('passes clean code', async () => {
    expect(await lint(`import { Button } from '@avalancheteam1/ui/button'\nexport const a = <Button className="bg-surface text-fg">x</Button>`)).toEqual([])
  })
})
