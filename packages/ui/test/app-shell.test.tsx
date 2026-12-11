import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell, SidebarNav } from '../src/app-shell'

const nav = <SidebarNav sections={[{ items: [{ href: '/a', label: 'Alpha', active: true }, { href: '/b', label: 'Beta' }] }]} />

describe('AppShell', () => {
  it('marks the active link and toggles the collapsed rail', async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    render(<AppShell sidebar={nav} onCollapsedChange={onCollapsedChange}>content</AppShell>)
    expect(screen.getByRole('link', { name: 'Alpha' })).toHaveAttribute('aria-current', 'page')
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(onCollapsedChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole('link', { name: 'Alpha' })).toHaveAttribute('title', 'Alpha')
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the drawer from the menu button and closes it on navigation', async () => {
    const user = userEvent.setup()
    render(<AppShell sidebar={nav}>content</AppShell>)
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(dialog.querySelector('a[href="/b"]')!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
