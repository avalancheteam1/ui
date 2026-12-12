import { Button } from '@avalancheteam1/ui/button'
import { MenuLinkItem } from '@avalancheteam1/ui/menu'
import { SiteHeader } from '@avalancheteam1/ui/site-header'
import { Team1Wordmark } from '@avalancheteam1/ui/team1-logo'
import { ThemeToggle } from '@avalancheteam1/ui/theme-toggle'
import { UserMenu } from '@avalancheteam1/ui/user-menu'
import { useState } from 'react'

export const meta = {
  group: 'Navigation',
  name: 'SiteHeader',
  description: 'Top bar of a public site: logo, primary navigation, actions; a menu drawer on phones.',
}

const pages = [
  { href: '/events', label: 'Events' },
  { href: '/education', label: 'Education' },
  { href: '/ecosystem', label: 'Ecosystem' },
  { href: '/grants', label: 'Grants' },
]

export function SiteHeaderExample() {
  const [path, setPath] = useState('/events')
  const [signedIn, setSignedIn] = useState(true)
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setPath(href)
  }
  return (
    <div className="w-full overflow-hidden rounded-card border border-border">
      <SiteHeader
        sticky={false}
        logo={
          <a href="/" onClick={go('/')} aria-label="team1 Hub, home" className="rounded-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <Team1Wordmark title="" label="Hub" />
          </a>
        }
        items={pages.map((p) => ({ ...p, active: path === p.href }))}
        renderLink={(item, props) => <a href={item.href} {...props} onClick={go(item.href)} />}
        actions={
          <Button size="sm" variant="primary">
            Join
          </Button>
        }
        // Stay in the bar on phones too; `actions` move into the menu drawer.
        pinnedActions={
          <>
            <ThemeToggle storageKey="t1-docs-theme" />
            {signedIn ? (
              <UserMenu name="Ada Lovelace" email="ada@team1.network" onSignOut={() => setSignedIn(false)}>
                <MenuLinkItem href="/dashboard" onClick={go('/dashboard')}>
                  Dashboard
                </MenuLinkItem>
                <MenuLinkItem href="/profile" onClick={go('/profile')}>
                  Your profile
                </MenuLinkItem>
              </UserMenu>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setSignedIn(true)}>
                Sign in
              </Button>
            )}
          </>
        }
      />
      <p className="p-6 text-sm text-fg-muted">
        Current page: <span translate="no">{path}</span>
      </p>
    </div>
  )
}
