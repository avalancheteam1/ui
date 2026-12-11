import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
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

  it('passes clean code', async () => {
    expect(await lint(`import { Button } from '@avalancheteam1/ui/button'\nexport const a = <Button className="bg-surface text-fg">x</Button>`)).toEqual([])
  })
})
