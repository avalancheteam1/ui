// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toggleIn, useCopy, useDebouncedValue, useDiscardGuard, useMediaQuery, useSelection } from '../src/hooks'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('hooks', () => {
  it('useDebouncedValue waits for quiet', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), { initialProps: { v: 'a' } })
    rerender({ v: 'ab' })
    act(() => void vi.advanceTimersByTime(299))
    expect(result.current).toBe('a')
    act(() => void vi.advanceTimersByTime(1))
    expect(result.current).toBe('ab')
  })

  it('useMediaQuery follows matchMedia changes', () => {
    let listener = () => {}
    let matches = false
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return matches
      },
      addEventListener: (_: string, l: () => void) => (listener = l),
      removeEventListener: () => {},
    }))
    const { result } = renderHook(() => useMediaQuery('(min-width: 1px)'))
    expect(result.current).toBe(false)
    matches = true
    act(() => listener())
    expect(result.current).toBe(true)
  })

  it('useCopy reports copied, failed and resets', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('no'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const { result } = renderHook(() => useCopy({ resetMs: 1000 }))
    let ok = false
    await act(async () => void (ok = await result.current.copy('x')))
    expect(ok).toBe(true)
    expect(writeText).toHaveBeenCalledWith('x')
    expect(result.current.status).toBe('copied')
    act(() => void vi.advanceTimersByTime(1000))
    expect(result.current.status).toBe('idle')
    await act(async () => void (ok = await result.current.copy('y')))
    expect(ok).toBe(false)
    expect(result.current.status).toBe('failed')
  })

  it('useDiscardGuard blocks unload only while dirty', () => {
    const fire = () => {
      const e = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(e)
      return e.defaultPrevented
    }
    const { rerender } = renderHook(({ d }) => useDiscardGuard(d), { initialProps: { d: true } })
    expect(fire()).toBe(true)
    rerender({ d: false })
    expect(fire()).toBe(false)
  })

  it('useSelection toggles, selects all and clears', () => {
    const { result } = renderHook(() => useSelection<string>(['a']))
    expect(result.current.isSelected('a')).toBe(true)
    act(() => result.current.toggle('b'))
    expect([...result.current.selected]).toEqual(['a', 'b'])
    act(() => result.current.toggleAll(['a', 'b', 'c']))
    expect(result.current.selected.size).toBe(3)
    act(() => result.current.toggleAll(['a', 'b', 'c']))
    expect(result.current.selected.size).toBe(0)
    act(() => result.current.set(['z']))
    expect(result.current.isSelected('z')).toBe(true)
    act(() => result.current.clear())
    expect(result.current.selected.size).toBe(0)
  })

  it('toggleIn returns a new set', () => {
    const s = new Set(['a'])
    expect([...toggleIn(s, 'b')]).toEqual(['a', 'b'])
    expect([...toggleIn(s, 'a')]).toEqual([])
    expect(s.size).toBe(1)
  })
})
