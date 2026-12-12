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

  it('switch variant flips light and dark in one click, starting from the OS', async () => {
    const user = userEvent.setup()
    osDark = false
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Dark mode' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(button)
    expect(localStorage.getItem('t1-theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(button).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('{Enter}')
    expect(localStorage.getItem('t1-theme')).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('menu variant offers the three choices', async () => {
    const user = userEvent.setup()
    localStorage.setItem('t1-theme', 'light')
    render(<ThemeToggle variant="menu" />)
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
