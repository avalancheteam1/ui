import { NavTab, NavTabs } from '@avalancheteam1/ui/nav-tabs'

export const meta = { group: 'Navigation', name: 'NavTabs', description: 'Tab-styled links between pages. The active link gets aria-current="page".' }

export function DefaultExample() {
  return (
    <NavTabs aria-label="Admin sections" className="w-full max-w-md">
      <NavTab href="#/nav-tabs" active>
        Overview
      </NavTab>
      <NavTab href="#/nav-tabs">Members</NavTab>
      <NavTab href="#/nav-tabs">Settings</NavTab>
    </NavTabs>
  )
}

export function RouterLinkExample() {
  // Pass any link component through `render`; here a plain <a> stands in for a router link.
  return (
    <NavTabs aria-label="Account" className="w-full max-w-md">
      <NavTab render={<a href="#/nav-tabs" />}>Profile</NavTab>
      <NavTab render={<a href="#/nav-tabs" />} active>
        Security
      </NavTab>
    </NavTabs>
  )
}
