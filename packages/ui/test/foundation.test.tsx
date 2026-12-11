import { render, renderHook, screen, act } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { useControlled } from '../src/internal/use-controlled'
import { LabelsProvider, useLabels, useLocale } from '../src/labels'
import { cn } from '../src/utils'

describe('cn', () => {
  it('knows the radius, display text and ease tokens', () => {
    expect(cn('rounded-button', 'rounded-none')).toBe('rounded-none')
    expect(cn('rounded-pill', 'rounded-card')).toBe('rounded-card')
    expect(cn('text-fg-strong', 'text-display')).toBe('text-fg-strong text-display')
    expect(cn('text-4xl', 'text-display')).toBe('text-display')
    expect(cn('ease-t1', 'ease-in')).toBe('ease-in')
  })
})

const css = readFileSync(path.join(import.meta.dirname, '../src/theme.css'), 'utf8')
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

describe('theme focus ring', () => {
  it.each([
    ['dark', /^:root,\s*\[data-theme="dark"\]\s*\{([^}]*)\}/m],
    ['light', /^\[data-theme="light"\]\s*\{([^}]*)\}/m],
  ])('%s focus is at least 3:1 on bg, surface and surface-2', (_, re) => {
    const block = re.exec(css)![1]!
    const get = (n: string) => new RegExp(`--t1-${n}:\\s*(#[0-9a-f]{6})`, 'i').exec(block)![1]!
    expect(block).toMatch(/--t1-focus:\s*var\(--t1-fg-accent\)/)
    for (const bg of ['bg', 'surface', 'surface-2']) expect(ratio(get('fg-accent'), get(bg))).toBeGreaterThanOrEqual(3)
  })
})

describe('useControlled', () => {
  it('follows value when controlled, local state otherwise, and always calls onChange', () => {
    const calls: (string | null)[] = []
    const ctrl = renderHook(() => useControlled<string | null>(null, 'x', (v) => calls.push(v)))
    act(() => ctrl.result.current[1]('a'))
    expect(ctrl.result.current[0]).toBeNull()
    const free = renderHook(() => useControlled<string | null>(undefined, 'x', (v) => calls.push(v)))
    act(() => free.result.current[1]('b'))
    expect(free.result.current[0]).toBe('b')
    expect(calls).toEqual(['a', 'b'])
  })
})

function Probe({ over }: { over?: string }) {
  const t = useLabels('dialog', { close: over })
  return <p>{`${t.close}|${t.discardTitle}|${useLocale()}`}</p>
}

describe('LabelsProvider', () => {
  it('defaults < provider < prop, undefined ignored, nested merges', () => {
    const { rerender } = render(<Probe />)
    expect(screen.getByText('Close|Discard changes?|en-US')).toBeInTheDocument()
    rerender(
      <LabelsProvider locale="de-DE" labels={{ dialog: { close: 'Zu' } }}>
        <Probe />
      </LabelsProvider>,
    )
    expect(screen.getByText('Zu|Discard changes?|de-DE')).toBeInTheDocument()
    rerender(
      <LabelsProvider locale="de-DE" labels={{ dialog: { close: 'Zu' } }}>
        <Probe over="Prop" />
      </LabelsProvider>,
    )
    expect(screen.getByText('Prop|Discard changes?|de-DE')).toBeInTheDocument()
    rerender(
      <LabelsProvider locale="de-DE" labels={{ dialog: { close: 'Zu' } }}>
        <LabelsProvider labels={{ dialog: { discardTitle: 'Weg?' } }}>
          <Probe />
        </LabelsProvider>
      </LabelsProvider>,
    )
    expect(screen.getByText('Zu|Weg?|de-DE')).toBeInTheDocument()
  })
})
