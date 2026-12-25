import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Pill-shaped parts must use rounded-pill / rounded-button so the shape presets reach them.
// Only things that are round by nature may hard-code rounded-full.
const ROUND_BY_NATURE = new Set(['avatar', 'avatar-group' /* +N bubble, like Avatar */, 'avatar-upload' /* avatar trigger and overlay */, 'stepper' /* step circles */, 'button' /* spinner */, 'color-dot', 'progress-bar', 'slider', 'spinner', 'status-pill', 'switch'])

describe('shape preset coverage', () => {
  it('no other component hard-codes rounded-full', () => {
    const src = path.resolve(import.meta.dirname, '../src')
    const offenders = readdirSync(src)
      .filter((f) => f.endsWith('.tsx') && !ROUND_BY_NATURE.has(f.replace(/\.tsx$/, '')))
      .filter((f) => readFileSync(path.join(src, f), 'utf8').includes('rounded-full'))
    expect(offenders).toEqual([])
  })
})
