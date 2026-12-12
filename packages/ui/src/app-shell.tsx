'use client'

import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { Drawer } from './drawer'
import { useControlled } from './internal/use-controlled'
import { IconButton } from './icon-button'
import { cn } from './utils'
import { useLabels } from './labels'

const CollapsedContext = createContext(false)

export interface SidebarNavItem {
  href: string
  label: string
  icon?: ReactNode
  /** Short count or status shown at the end; hidden in the collapsed rail. */
  badge?: ReactNode
  active?: boolean
}

export interface SidebarNavSection {
  title?: string
  items: SidebarNavItem[]
}

/** Props to spread onto your router link in `renderLink`. */
export type SidebarNavLinkProps = Pick<ComponentProps<'a'>, 'className' | 'children' | 'aria-current' | 'title'>

export interface SidebarNavProps {
  sections: SidebarNavSection[]
  /** Render a router link: `(item, props) => <Link to={item.href} {...props} />`. Default is a plain `<a>`. */
  renderLink?: (item: SidebarNavItem, props: SidebarNavLinkProps) => ReactNode
  'aria-label'?: string
}

/** Sections of links with an accent bar on the active one. Shrinks to icons inside a collapsed AppShell. */
export function SidebarNav({ sections, renderLink = (item, props) => <a href={item.href} {...props} />, 'aria-label': label = 'Main' }: SidebarNavProps) {
  const collapsed = useContext(CollapsedContext)
  return (
    <nav aria-label={label} className="flex flex-col gap-4">
      {sections.map((s, n) => (
        <div key={s.title ?? n} className="flex flex-col gap-1">
          {s.title && (
            <div className={cn('px-3 text-xs font-medium tracking-wide text-fg-muted uppercase', collapsed && 'sr-only')}>{s.title}</div>
          )}
          {s.items.map((item) => (
            <div key={item.href}>
              {renderLink(item, {
                'aria-current': item.active ? 'page' : undefined,
                title: collapsed ? item.label : undefined,
                className: cn(
                  'relative flex h-control-md cursor-pointer items-center gap-3 rounded-control px-3 text-sm text-fg-muted transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-2 hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  item.active && 'bg-surface-2 text-fg-strong before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-pill before:bg-accent',
                  collapsed && 'justify-center px-0',
                ),
                children: (
                  <>
                    {item.icon && <span aria-hidden="true" className="shrink-0 [&_svg]:size-5">{item.icon}</span>}
                    <span className={cn('min-w-0 flex-1 truncate', collapsed && 'sr-only')}>{item.label}</span>
                    {item.badge != null && !collapsed && <span className="shrink-0 text-xs text-fg-muted">{item.badge}</span>}
                  </>
                ),
              })}
            </div>
          ))}
        </div>
      ))}
    </nav>
  )
}

export interface AppShellLabels {
  menu: string
  collapse: string
  expand: string
}


export interface AppShellProps {
  /** Sidebar content, usually a `SidebarNav`. Shown in the sidebar from md up and in the drawer below. */
  sidebar: ReactNode
  /** Top bar content next to the mobile menu button. */
  header?: ReactNode
  /** Pinned to the bottom of the sidebar, e.g. a user menu. */
  footer?: ReactNode
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  labels?: Partial<AppShellLabels>
  /** Page content; this area scrolls. */
  children?: ReactNode
}

/** App layout: collapsible sidebar (off-canvas drawer on mobile), header and footer slots, scrolling main area. */
export function AppShell({ sidebar, header, footer, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, labels, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useControlled(collapsedProp, defaultCollapsed, onCollapsedChange)
  const [drawer, setDrawer] = useState(false)
  const l = useLabels('appShell', labels)

  const toggle = () => setCollapsed(!collapsed)

  return (
    <div className="flex h-dvh bg-surface text-fg">
      <aside
        className={cn(
          'hidden shrink-0 flex-col gap-4 border-e border-border p-3 transition-[width] duration-(--t1-duration) ease-t1 md:flex',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        <CollapsedContext.Provider value={collapsed}>
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">{sidebar}</div>
          {footer && <div className="shrink-0 overflow-hidden">{footer}</div>}
        </CollapsedContext.Provider>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={collapsed ? l.expand : l.collapse}
          aria-expanded={!collapsed}
          onClick={toggle}
          className="self-end"
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
        </IconButton>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          <IconButton variant="ghost" aria-label={l.menu} onClick={() => setDrawer(true)} className="md:hidden">
            <Menu aria-hidden="true" className="size-5" />
          </IconButton>
          {header}
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
      <Drawer open={drawer} onOpenChange={setDrawer} side="start" title={l.menu}>
        {/* Navigating closes the drawer. */}
        <div role="presentation" className="flex flex-col gap-4" onClick={(e) => (e.target as HTMLElement).closest('a') && setDrawer(false)}>
          {sidebar}
          {footer}
        </div>
      </Drawer>
    </div>
  )
}
