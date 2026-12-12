import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell, SidebarNav, useSidebarCollapsed } from '../src/app-shell'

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

const tree = (active = '') => [
  {
    items: [
      { href: '/home', label: 'Home', active: active === '/home' },
      {
        href: '/admin',
        label: 'Admin',
        icon: <svg data-testid="icon" />,
        active: active === '/admin',
        children: [
          { href: '/admin/users', label: 'Users', active: active === '/admin/users' },
          { href: '/admin/chapters', label: 'Vienna', translate: 'no' as const, active: active === '/admin/chapters' },
        ],
      },
      { href: '/more', label: 'More', children: [{ href: '/more', label: 'Overview', active: active === '/more' }, { href: '/more/x', label: 'X' }] },
    ],
  },
]
const nested = (active = '', props: Partial<React.ComponentProps<typeof SidebarNav>> = {}) => <SidebarNav sections={tree(active)} {...props} />

describe('SidebarNav nested items', () => {
  it('keeps the parent a link and lists the children below it', () => {
    render(nested('/admin/users'))
    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Vienna' })).toBeVisible()
    // The user data label is kept out of page translation, the others are not.
    expect(screen.getByText('Vienna')).toHaveAttribute('translate', 'no')
    expect(screen.getByText('Users')).not.toHaveAttribute('translate')
  })

  it('opens a group by default when it or a child is active, and closes the others', () => {
    render(nested('/admin/users'))
    expect(screen.getByRole('button', { name: 'Collapse Admin' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Expand More' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'X' })).not.toBeInTheDocument()
  })

  it('defaultOpen overrides the active rule', () => {
    const sections = [{ items: [{ href: '/a', label: 'A', defaultOpen: true, children: [{ href: '/a/1', label: 'One' }] }, { href: '/b', label: 'B', active: true, defaultOpen: false, children: [{ href: '/b/1', label: 'Two' }] }] }]
    render(<SidebarNav sections={sections} />)
    expect(screen.getByRole('link', { name: 'One' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Two' })).not.toBeInTheDocument()
  })

  it('toggles with aria-expanded and aria-controls pointing at the list', async () => {
    const user = userEvent.setup()
    render(nested())
    const toggle = screen.getByRole('button', { name: 'Expand Admin' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const panel = document.getElementById(toggle.getAttribute('aria-controls')!)!
    expect(panel).toBeInTheDocument()
    expect(panel).not.toBeVisible()
    await user.click(toggle)
    expect(screen.getByRole('button', { name: 'Collapse Admin' })).toHaveAttribute('aria-expanded', 'true')
    expect(panel).toBeVisible()
    expect(within(panel).getByRole('link', { name: 'Users' })).toBeVisible()
  })

  it('works controlled and reports the open hrefs', async () => {
    const user = userEvent.setup()
    const onOpenItemsChange = vi.fn()
    render(nested('', { openItems: ['/more'], onOpenItemsChange }))
    expect(screen.getByRole('link', { name: 'X' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Expand Admin' }))
    expect(onOpenItemsChange).toHaveBeenLastCalledWith(['/more', '/admin'])
    // Controlled: nothing opens until the parent says so.
    expect(screen.getByRole('button', { name: 'Expand Admin' })).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByRole('button', { name: 'Collapse More' }))
    expect(onOpenItemsChange).toHaveBeenLastCalledWith([])
  })

  it('defaultOpenItems sets the first state', () => {
    render(nested('', { defaultOpenItems: ['/more'] }))
    expect(screen.getByRole('button', { name: 'Collapse More' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Expand Admin' })).toBeInTheDocument()
  })

  it('keeps the user toggle until navigation activates a child of a closed group', async () => {
    const user = userEvent.setup()
    const { rerender } = render(nested('/admin/users'))
    await user.click(screen.getByRole('button', { name: 'Collapse Admin' }))
    rerender(nested('/admin/users'))
    expect(screen.getByRole('button', { name: 'Expand Admin' })).toBeInTheDocument()
    rerender(nested('/more'))
    rerender(nested('/admin/chapters'))
    expect(screen.getByRole('button', { name: 'Collapse Admin' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens with ArrowRight and closes with ArrowLeft on the toggle', async () => {
    const user = userEvent.setup()
    render(nested())
    const toggle = screen.getByRole('button', { name: 'Expand Admin' })
    toggle.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Collapse Admin' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'Expand Admin' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('swaps the arrows in right-to-left and mirrors the chevron', async () => {
    const user = userEvent.setup()
    document.documentElement.style.direction = 'rtl'
    try {
      render(nested())
      const toggle = screen.getByRole('button', { name: 'Expand Admin' })
      expect(toggle.querySelector('svg')).toHaveClass('rtl:-scale-x-100')
      toggle.focus()
      await user.keyboard('{ArrowRight}')
      expect(screen.getByRole('button', { name: 'Expand Admin' })).toHaveAttribute('aria-expanded', 'false')
      await user.keyboard('{ArrowLeft}')
      expect(screen.getByRole('button', { name: 'Collapse Admin' })).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('button', { name: 'Collapse Admin' }).querySelector('svg')).toHaveClass('rotate-90', 'rtl:-rotate-90')
    } finally {
      document.documentElement.style.direction = ''
    }
  })

  it('lets a child share the href of its parent', () => {
    render(nested('/more'))
    const links = screen.getAllByRole('link', { name: /^(More|Overview)$/ })
    expect(links).toHaveLength(2)
    // Only the child is the current page.
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'More' })).not.toHaveAttribute('aria-current')
  })

  it('aligns a child without an icon with the parent label', () => {
    render(nested('/admin/users'))
    expect(screen.getByRole('link', { name: 'Users' })).toHaveClass('ps-11')
  })

  it('compact density shrinks rows and gaps; default keeps the current sizes', () => {
    const { container, rerender } = render(nested('/admin/users'))
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('h-control-md')
    expect(screen.getByRole('link', { name: 'Users' })).toHaveClass('h-control-sm')
    expect(container.querySelector('nav')).toHaveClass('gap-4')
    rerender(nested('/admin/users', { density: 'compact' }))
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('h-control-sm')
    expect(screen.getByRole('link', { name: 'Users' })).toHaveClass('h-control-xs')
    expect(container.querySelector('nav')).toHaveClass('gap-4') // sections stay 16px apart in compact
    expect(container.querySelector('nav > div')).toHaveClass('gap-0.5')
    expect(container.querySelector('ul')).toHaveClass('my-0.5') // breathing room around an open group
    expect(container.querySelector('ul')).not.toHaveClass('mt-1')
  })

  it('compact puts a section title 4px above its first row; default leaves it as it was', () => {
    const sections = [{ title: 'Manage', items: [{ label: 'Home', href: '/', icon: <svg /> }] }]
    const { rerender } = render(<SidebarNav sections={sections} />)
    expect(screen.getByText('Manage')).not.toHaveClass('pb-1')
    rerender(<SidebarNav sections={sections} density="compact" />)
    expect(screen.getByText('Manage')).toHaveClass('pb-1', 'text-xs', 'uppercase')
  })

  it('names the nav from the labels, not a hard-coded string', () => {
    render(<SidebarNav sections={[]} labels={{ mainNav: 'Hauptmenü' }} />)
    expect(screen.getByRole('navigation', { name: 'Hauptmenü' })).toBeInTheDocument()
  })
})

describe('AppShell rail with nested items', () => {
  it('shows a flyout with the parent and its children instead of inline children', async () => {
    const user = userEvent.setup()
    render(<AppShell collapsed sidebar={nested()}>content</AppShell>)
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
    // Items without children keep their title tooltip and link.
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('title', 'Home')
    await user.click(screen.getByRole('button', { name: 'Admin' }))
    const popup = await screen.findByRole('dialog')
    expect(within(popup).getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin')
    expect(within(popup).getByRole('link', { name: 'Users' })).toHaveAttribute('href', '/admin/users')
    expect(within(popup).getByRole('link', { name: 'Vienna' })).toHaveAttribute('href', '/admin/chapters')
  })

  it('opens the flyout with ArrowRight from the keyboard and closes it on navigation', async () => {
    const user = userEvent.setup()
    render(<AppShell collapsed sidebar={nested()}>content</AppShell>)
    screen.getByRole('button', { name: 'Admin' }).focus()
    await user.keyboard('{ArrowRight}')
    const popup = await screen.findByRole('dialog')
    await user.click(within(popup).getByRole('link', { name: 'Users' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('tells the sidebar content whether the rail is on', () => {
    const Probe = () => <span>{useSidebarCollapsed() ? 'rail' : 'wide'}</span>
    const { rerender } = render(<AppShell sidebar={<Probe />}>content</AppShell>)
    expect(screen.getByText('wide')).toBeInTheDocument()
    rerender(<AppShell collapsed sidebar={<Probe />}>content</AppShell>)
    expect(screen.getByText('rail')).toBeInTheDocument()
  })
})

describe('AppShell safe area', () => {
  it('keeps the header, sidebar and drawer clear of the iOS status bar and home indicator', async () => {
    const user = userEvent.setup()
    const { container } = render(<AppShell sidebar={nav}>content</AppShell>)
    expect(container.querySelector('header')?.className).toContain('safe-area-inset-top')
    const aside = container.querySelector('aside')?.className ?? ''
    expect(aside).toContain('safe-area-inset-top')
    expect(aside).toContain('safe-area-inset-bottom')
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    expect((await screen.findByRole('dialog')).className).toContain('safe-area-inset-top')
  })
})
