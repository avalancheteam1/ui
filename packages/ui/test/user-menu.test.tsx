import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MenuLinkItem } from '../src/menu'
import { UserMenu } from '../src/user-menu'

function deferred() {
  let resolve!: () => void
  let reject!: (e: unknown) => void
  const promise = new Promise<void>((res, rej) => ((resolve = res), (reject = rej)))
  return { promise, resolve, reject }
}

describe('UserMenu', () => {
  it('names the trigger after the user, shows initials, name, email and the items', async () => {
    const user = userEvent.setup()
    render(
      <UserMenu name="Ada Lovelace" email="ada@example.com" className="extra">
        <MenuLinkItem href="/profile">Profile</MenuLinkItem>
      </UserMenu>,
    )
    const trigger = screen.getByRole('button', { name: 'Account menu for Ada Lovelace' })
    expect(trigger).toHaveClass('extra')
    expect(trigger).toHaveTextContent('AL')
    await user.click(trigger)
    const menu = await screen.findByRole('menu')
    expect(within(menu).getByRole('group', { name: /Ada Lovelace/ })).toBeInTheDocument()
    expect(within(menu).getByText('ada@example.com')).toHaveAttribute('translate', 'no')
    expect(within(menu).getByText('Ada Lovelace')).toHaveAttribute('translate', 'no')
    expect(within(menu).getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('href', '/profile')
    expect(within(menu).queryByRole('menuitem', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  it('shows a pending sign out and closes when it resolves', async () => {
    const user = userEvent.setup()
    const d = deferred()
    render(<UserMenu name="Ada" onSignOut={() => d.promise} />)
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
    const item = screen.getByRole('menuitem', { name: /Signing out…/ })
    expect(item).toHaveAttribute('aria-busy', 'true')
    d.resolve()
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('announces a failed sign out and clears it on reopen', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn().mockRejectedValue(new Error('network'))
    render(<UserMenu name="Ada" onSignOut={onSignOut} />)
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign out. Try again.')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).not.toHaveAttribute('aria-busy')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await screen.findByRole('menu')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('runs sign out once while pending, however often it is activated', async () => {
    const user = userEvent.setup()
    const d = deferred()
    const onSignOut = vi.fn(() => d.promise)
    render(<UserMenu name="Ada" onSignOut={onSignOut} />)
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    const item = await screen.findByRole('menuitem', { name: 'Sign out' })
    await user.click(item)
    await user.click(item)
    await user.keyboard('{Enter}')
    expect(onSignOut).toHaveBeenCalledTimes(1)
    d.resolve()
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('retries after an error: the second attempt clears the error and closes on success', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(undefined)
    render(<UserMenu name="Ada" onSignOut={onSignOut} />)
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders the sign out error outside role="menu", which may only own items', async () => {
    const user = userEvent.setup()
    render(<UserMenu name="Ada" onSignOut={() => Promise.reject(new Error('x'))} />)
    await user.click(screen.getByRole('button', { name: 'Account menu for Ada' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
    const alert = await screen.findByRole('alert')
    expect(alert.closest('[role="menu"]')).toBeNull()
    expect(alert.closest('[aria-hidden="true"]')).toBeNull()
  })

  it('passes other props and ref to the trigger and draws no separator for empty children', async () => {
    const user = userEvent.setup()
    const ref = { current: null as HTMLButtonElement | null }
    render(
      <UserMenu name="Ada" ref={ref} id="account" data-testid="trigger">
        {false}
        {null}
      </UserMenu>,
    )
    const trigger = screen.getByTestId('trigger')
    expect(trigger).toHaveAttribute('id', 'account')
    expect(ref.current).toBe(trigger)
    await user.click(trigger)
    const menu = await screen.findByRole('menu')
    expect(within(menu).queryByRole('separator')).not.toBeInTheDocument()
  })

  it('reads strings from labels', async () => {
    const user = userEvent.setup()
    render(<UserMenu name="Ada" onSignOut={() => {}} labels={{ trigger: (n) => `Konto von ${n}`, signOut: 'Abmelden' }} />)
    await user.click(screen.getByRole('button', { name: 'Konto von Ada' }))
    expect(await screen.findByRole('menuitem', { name: 'Abmelden' })).toBeInTheDocument()
  })
})
