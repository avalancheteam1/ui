import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { SiteHeader, type SiteHeaderItem } from '../src/site-header'

const items: SiteHeaderItem[] = [
  { href: '/events', label: 'Events', active: true },
  { href: '/ecosystem', label: 'Ecosystem' },
]

describe('SiteHeader', () => {
  it('renders a banner with one main nav, the active link marked, and the default logo', () => {
    render(<SiteHeader items={items} actions={<button type="button">Join</button>} className="extra" />)
    // The bar layer, above sticky table headers and columns (--t1-z-sticky) that scroll under it.
    expect(screen.getByRole('banner')).toHaveClass('extra', 'sticky', 'z-(--t1-z-bar)')
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    // Inline nav is display:none below lg, so phones only ever expose the drawer's nav; it scrolls rather than overlap the actions.
    expect(nav).toHaveClass('hidden', 'lg:flex', 'min-w-0', 'overflow-x-auto')
    expect(within(nav).getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Ecosystem' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('img', { name: 'team1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveClass('lg:hidden')
  })

  it('renders links through renderLink with the link props', () => {
    const renderLink = vi.fn((item: SiteHeaderItem, props: object) => <a data-router="" href={item.href} {...props} />)
    render(<SiteHeader items={items} renderLink={renderLink} />)
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('data-router')
    expect(renderLink).toHaveBeenCalledWith(items[1], expect.objectContaining({ children: 'Ecosystem', 'aria-current': undefined }))
  })

  it('opens a drawer with the same items and actions, exposes only its nav, and closes on navigation', async () => {
    const user = userEvent.setup()
    render(<SiteHeader items={items} actions={<button type="button">Join</button>} />)
    const trigger = screen.getByRole('button', { name: 'Open menu' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Menu' })
    // The modal drawer hides the rest of the page, so there is still a single navigation landmark.
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
    const nav = within(dialog).getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page')
    expect(within(dialog).getByRole('button', { name: 'Join' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument()
    await user.click(within(nav).getByRole('link', { name: 'Ecosystem' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('closes the drawer on a plain action button, not on a button that opens a popup', async () => {
    const user = userEvent.setup()
    const actions = (
      <>
        <button type="button" aria-haspopup="menu">
          Language
        </button>
        <button type="button">Join</button>
      </>
    )
    render(<SiteHeader items={items} actions={actions} />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    const dialog = await screen.findByRole('dialog', { name: 'Menu' })
    await user.click(within(dialog).getByRole('button', { name: 'Language' }))
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Join' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('takes a custom logo, sticky=false and no menu button without items or actions', () => {
    render(<SiteHeader logo={<a href="/">Home</a>} sticky={false} />)
    expect(screen.getByRole('banner')).not.toHaveClass('sticky')
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('keeps pinnedActions in the bar at every width and out of the drawer', async () => {
    const user = userEvent.setup()
    render(<SiteHeader items={items} actions={<button type="button">Join</button>} pinnedActions={<button type="button">Theme</button>} />)
    const pinned = screen.getByRole('button', { name: 'Theme' })
    const menuButton = screen.getByRole('button', { name: 'Open menu' })
    // Not inside a breakpoint-hidden wrapper, and before the menu button.
    expect(pinned.closest('.hidden')).toBeNull()
    expect(pinned.compareDocumentPosition(menuButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Join' }).closest('div')).toHaveClass('hidden', 'lg:flex')
    await user.click(menuButton)
    const dialog = await screen.findByRole('dialog', { name: 'Menu' })
    expect(within(dialog).getByRole('button', { name: 'Join' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Theme' })).not.toBeInTheDocument()
  })

  it('shows no menu button with only pinnedActions', () => {
    render(<SiteHeader pinnedActions={<button type="button">Theme</button>} />)
    expect(screen.getByRole('button', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
  })

  it('renders items with duplicate hrefs without key warnings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<SiteHeader items={[{ href: '#', label: 'Events' }, { href: '#', label: 'Grants' }]} />)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('uses the dialog close label for the drawer unless closeMenu is set', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <LabelsProvider labels={{ dialog: { close: 'Schließen' } }}>
        <SiteHeader items={items} />
      </LabelsProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(await screen.findByRole('button', { name: 'Schließen' })).toBeInTheDocument()
    unmount()
    render(<SiteHeader items={items} labels={{ closeMenu: 'Close menu' }} />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(await screen.findByRole('button', { name: 'Close menu' })).toBeInTheDocument()
  })

  it('reads strings from labels and the provider', async () => {
    const user = userEvent.setup()
    render(
      <LabelsProvider labels={{ siteHeader: { nav: 'Hauptmenü' } }}>
        <SiteHeader items={items} labels={{ openMenu: 'Menü öffnen', menu: 'Menü' }} />
      </LabelsProvider>,
    )
    expect(screen.getByRole('navigation', { name: 'Hauptmenü' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Menü öffnen' }))
    expect(await screen.findByRole('dialog', { name: 'Menü' })).toBeInTheDocument()
  })
})
