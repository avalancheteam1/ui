import { Button } from '@avalancheteam1/ui/button'
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuSeparator,
  MenuTrigger,
} from '@avalancheteam1/ui/menu'
import { useState } from 'react'

export const meta = { group: 'Overlays', name: 'Menu', description: 'Dropdown menu. Arrow keys move, Enter selects, Escape closes.' }

export function DefaultExample() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem>Edit</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}

export function GroupsAndLinksExample() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Account</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Signed in</MenuLabel>
          <MenuLinkItem href="#/menu">Profile</MenuLinkItem>
          <MenuLinkItem href="#/menu">Settings</MenuLinkItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem>Sign out</MenuItem>
      </MenuContent>
    </Menu>
  )
}

export function CheckboxItemsExample() {
  const [email, setEmail] = useState(true)
  const [push, setPush] = useState(false)
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Notifications</MenuTrigger>
      <MenuContent>
        <MenuCheckboxItem checked={email} onCheckedChange={setEmail}>
          Email
        </MenuCheckboxItem>
        <MenuCheckboxItem checked={push} onCheckedChange={setPush}>
          Push
        </MenuCheckboxItem>
      </MenuContent>
    </Menu>
  )
}

export function DisabledExample() {
  return (
    <div className="flex flex-wrap gap-4">
      <Menu>
        <MenuTrigger render={<Button variant="secondary" disabled />}>Disabled menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Edit</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger render={<Button variant="secondary" />}>Disabled item</MenuTrigger>
        <MenuContent>
          <MenuItem>Edit</MenuItem>
          <MenuItem disabled>Archive (not allowed)</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  )
}

export function RadioAndSubmenuExample() {
  const [sort, setSort] = useState('newest')
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>View</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Sort by</MenuLabel>
          <MenuRadioGroup value={sort} onValueChange={(value: string) => setSort(value)}>
            <MenuRadioItem value="newest">Newest</MenuRadioItem>
            <MenuRadioItem value="oldest">Oldest</MenuRadioItem>
            <MenuRadioItem value="name">Name</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuSubmenu>
          <MenuSubmenuTrigger>Export</MenuSubmenuTrigger>
          <MenuContent side="inline-end" align="start" sideOffset={4}>
            <MenuItem>CSV</MenuItem>
            <MenuItem>JSON</MenuItem>
          </MenuContent>
        </MenuSubmenu>
      </MenuContent>
    </Menu>
  )
}
