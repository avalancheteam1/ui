import { describe, expect, it } from 'vitest'
import { extractSnippet } from './snippet'

const source = `import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import {
  Field,
  FieldLabel,
} from '@avalancheteam1/ui/field'
import { DemoRow } from './demo-row'

export const meta = { name: 'Button', description: 'Buttons.' }

export function FirstExample() {
  return <Button>First</Button>
}

export function MiddleExample() {
  const [n, setN] = useState(0)
  if (n > 2) {
    return null
  }
  return (
    <Field>
      <FieldLabel>Count</FieldLabel>
      <Button onClick={() => setN(n + 1)}>{n}</Button>
    </Field>
  )
}

export function LastExample() {
  return (
    <DemoRow>
      <Button variant="ghost">Last</Button>
    </DemoRow>
  )
}
`

const importBlock = `import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import {
  Field,
  FieldLabel,
} from '@avalancheteam1/ui/field'`

describe('extractSnippet', () => {
  it('extracts the first function', () => {
    expect(extractSnippet(source, 'FirstExample')).toBe(
      `${importBlock}\n\nexport function FirstExample() {\n  return <Button>First</Button>\n}`,
    )
  })

  it('extracts a middle function with nested braces', () => {
    const snippet = extractSnippet(source, 'MiddleExample')
    expect(snippet.startsWith(`${importBlock}\n\nexport function MiddleExample() {`)).toBe(true)
    expect(snippet).toContain('if (n > 2) {\n    return null\n  }')
    expect(snippet.endsWith('  )\n}')).toBe(true)
    expect(snippet).not.toContain('FirstExample')
    expect(snippet).not.toContain('LastExample')
  })

  it('extracts the last function at the end of the file', () => {
    const snippet = extractSnippet(source, 'LastExample')
    expect(snippet.endsWith('export function LastExample() {\n  return (\n    <DemoRow>\n      <Button variant="ghost">Last</Button>\n    </DemoRow>\n  )\n}')).toBe(true)
    expect(snippet).not.toContain('MiddleExample')
  })

  it('prepends package imports but not relative ones', () => {
    const snippet = extractSnippet(source, 'LastExample')
    expect(snippet).toContain("import { Button } from '@avalancheteam1/ui/button'")
    expect(snippet).toContain("} from '@avalancheteam1/ui/field'")
    expect(snippet).not.toContain('./demo-row')
  })

  it('does not match a name that is only a prefix', () => {
    expect(extractSnippet(source, 'First')).toBe('')
  })
})
