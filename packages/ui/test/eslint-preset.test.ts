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
    ['native select', 'const a = <select />', 'warn:t1/no-native-control'],
    ['native dialog', 'const a = <dialog />', 'warn:t1/no-native-control'],
    ['native date input', 'const a = <input type="date" />', 'warn:t1/no-native-control'],
    ['native checkbox', 'const a = <input type="checkbox" />', 'warn:t1/no-native-control'],
    ['other picker package', "import Select from 'react-select'", 'error:no-restricted-imports'],
    ['other toast package', "import { toast } from 'sonner'", 'error:no-restricted-imports'],
    ['other component kit', "import * as Dialog from '@radix-ui/react-dialog'", 'error:no-restricted-imports'],
  ])('flags %s', async (_n, code, expected) => {
    expect(await lint(code)).toContain(expected)
  })

  it.each(['Order #1234', 'PR #123', 'Ticket #4521 closed', 'Issue #12', 'Order #123456', 'Invoice #20241201', 'see #decade', 'Join #cafe', 'issue #12a', 'https://example.com/docs#abc', '#faq', '#/add'])('does not flag %j as a colour', async (text) => {
    expect(await lint(`const a = ${JSON.stringify(text)}`)).toEqual([])
  })

  it.each(['#fff', '#000', 'bg-[#e6212f]', 'color: #000', 'color:#1a1b1c', '1px solid #1a1b1c', '1px solid #000', 'border: 1px solid #333', 'shadow-[0_0_0_1px_#000]', '#FFFFFF80'])('still flags %j as a colour', async (text) => {
    expect(await lint(`const a = ${JSON.stringify(text)}`)).toContain('error:no-restricted-syntax')
  })

  it.each(['const a = <input />', 'const a = <input type="text" />', 'const a = <input type={kind} />', 'const a = <Select />', "import { DatePicker } from '@avalancheteam1/ui/date-picker'"])(
    'does not flag %j',
    async (code) => {
      expect(await lint(code)).toEqual([])
    },
  )

  it('names the component in the native-control message', async () => {
    const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [{ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }, ...preset] })
    const [res] = await eslint.lintText('const a = <input type="date" />', { filePath: 'app.jsx' })
    expect(res!.messages[0]!.message).toBe('Use @avalancheteam1/ui/date-picker instead of a native <input type="date">.')
  })

  it('native-control messages name only entries the package exports', async () => {
    const exportsMap = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf8')).exports as Record<string, unknown>
    const types = ['checkbox', 'radio', 'range', 'number', 'date', 'datetime-local', 'time', 'color', 'file', 'password', 'search']
    const code = `const a = <>${['select', 'textarea', 'dialog', 'progress'].map((t) => `<${t} />`).join('')}${types.map((t) => `<input type="${t}" />`).join('')}</>`
    const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [{ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }, ...preset] })
    const [res] = await eslint.lintText(code, { filePath: 'app.jsx' })
    const entries = res!.messages.map((m) => /@avalancheteam1\/ui\/(\S+) instead/.exec(m.message)?.[1])
    expect(entries).toHaveLength(15)
    for (const entry of entries) expect(Object.keys(exportsMap)).toContain(`./${entry}`)
  })

  it('suggests only entries the package exports', () => {
    const exportsMap = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf8')).exports as Record<string, unknown>
    const restricted = preset.flatMap((c) => c.rules?.['no-restricted-imports'] ?? []) as unknown[]
    const options = restricted.filter((r): r is { patterns: { message: string }[]; paths: { message: string }[] } => typeof r === 'object' && r !== null)
    const messages = options.flatMap((o) => [...o.patterns, ...o.paths]).map((p) => p.message).filter((m) => m.includes(' instead'))
    expect(messages.length).toBeGreaterThan(30)
    for (const message of messages) {
      const entry = /@avalancheteam1\/ui\/(\S+) instead/.exec(message)?.[1]
      expect(Object.keys(exportsMap), message).toContain(`./${entry}`)
    }
  })

  it('passes clean code', async () => {
    expect(await lint(`import { Button } from '@avalancheteam1/ui/button'\nexport const a = <Button className="bg-surface text-fg">x</Button>`)).toEqual([])
  })
})
