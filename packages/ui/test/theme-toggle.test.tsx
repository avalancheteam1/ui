import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeToggle, themeScript } from '../src/theme-toggle'

let osDark = true
const listeners = new Set<() => void>()

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  osDark = true
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query.includes('dark') && osDark
    },
    media: query,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
})
afterEach(() => {
  vi.unstubAllGlobals()
  listeners.clear()
})

describe('ThemeToggle', () => {
  it('stores light / dark / system and follows the OS while on system', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle variant="segmented" />)
    const html = document.documentElement

    // No stored choice: system, and the OS is dark.
    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'true')
    expect(html.dataset.theme).toBe('dark')

    // The OS switches to light while on system.
    osDark = false
    act(() => listeners.forEach((fn) => fn()))
    expect(html.dataset.theme).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Dark' }))
    expect(localStorage.getItem('t1-theme')).toBe('dark')
    expect(html.dataset.theme).toBe('dark')

    // An explicit choice ignores the OS.
    osDark = false
    act(() => listeners.forEach((fn) => fn()))
    expect(html.dataset.theme).toBe('dark')
  })

  it('menu variant offers the three choices', async () => {
    const user = userEvent.setup()
    localStorage.setItem('t1-theme', 'light')
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Theme' }))
    expect(await screen.findByRole('menuitemradio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('menuitemradio', { name: 'System' }))
    expect(localStorage.getItem('t1-theme')).toBe('system')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('the head script applies the stored choice and escapes the key', () => {
    localStorage.setItem('k', 'light')
    new Function(themeScript('k'))()
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(themeScript('</script>')).not.toContain('</script>')
  })
})
