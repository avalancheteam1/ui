import { readFileSync } from 'node:fs'
import * as si from 'simple-icons'
import { describe, expect, it } from 'vitest'
import * as paths from '../src/social/brand-paths'

describe('social-icon brand paths', () => {
  it('matches the simple-icons paths', () => {
    const got = Object.entries(paths)
    expect(got).toHaveLength(16)
    for (const [key, path] of got) {
      const name = 'si' + key.replace('_PATH', '').replace(/^(.)(.*)$/, (_, a, b) => a + b.toLowerCase())
      expect(path, name).toBe((si as Record<string, { path: string } | undefined>)[name]?.path)
    }
  })

  it('does not import simple-icons statically', () => {
    const src = readFileSync('src/social-icon.tsx', 'utf8')
    expect(src).not.toContain("from 'simple-icons'")
  })
})
