import { Button } from '@avalancheteam1/ui/button'
import { MenuLinkItem, MenuSeparator } from '@avalancheteam1/ui/menu'
import { UserMenu } from '@avalancheteam1/ui/user-menu'
import { LayoutDashboard, Shield, UserRound } from 'lucide-react'
import { useState } from 'react'

export const meta = {
  group: 'Navigation',
  name: 'UserMenu',
  description: 'Avatar button that opens the signed-in user’s account menu with sign out.',
}

export function UserMenuExample() {
  const [signedIn, setSignedIn] = useState(true)
  if (!signedIn) {
    return <Button onClick={() => setSignedIn(true)}>Sign in</Button>
  }
  return (
    <UserMenu name="Ada Lovelace" email="ada@team1.network" onSignOut={() => new Promise<void>((resolve) => setTimeout(resolve, 800)).then(() => setSignedIn(false))}>
      <MenuLinkItem href="#/user-menu">
        <LayoutDashboard aria-hidden="true" className="size-4" />
        Dashboard
      </MenuLinkItem>
      <MenuLinkItem href="#/user-menu">
        <UserRound aria-hidden="true" className="size-4" />
        Your profile
      </MenuLinkItem>
      <MenuSeparator />
      <MenuLinkItem href="#/user-menu">
        <Shield aria-hidden="true" className="size-4" />
        Admin
      </MenuLinkItem>
    </UserMenu>
  )
}

/** Sign out fails: the menu stays open with an announced error. */
export function SignOutErrorExample() {
  return <UserMenu name="Grace Hopper" image="https://invalid.invalid/grace.png" onSignOut={() => new Promise((_, reject) => setTimeout(() => reject(new Error('Network error')), 800))} />
}
