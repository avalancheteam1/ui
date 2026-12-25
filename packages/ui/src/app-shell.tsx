'use client'

import { ChevronRight, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { Drawer } from './drawer'
import { useControlled } from './internal/use-controlled'
import { IconButton } from './icon-button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { AppLink } from './link-provider'
import { cn, isRtl } from './utils'
import { useLabels, type LabelsOf } from './labels'

const CollapsedContext = createContext(false)

/** True while the AppShell sidebar is the icon rail. Lets sidebar content (logo, app switcher) adapt without a controlled `collapsed` prop. */
export function useSidebarCollapsed(): boolean {
  return useContext(CollapsedContext)
}

/** A link nested under a `SidebarNavItem` (one level). */
export interface SidebarNavChild {
  href: string
  label: string
  /** Optional; without one the label stays aligned with the parent's label. */
  icon?: ReactNode
  /** Short count or status shown at the end. */
  badge?: ReactNode
  active?: boolean
  /** `'no'` keeps browser page translation away from the label: for user data such as chapter names. UI labels stay translatable. */
  translate?: 'no'
}

export interface SidebarNavItem extends SidebarNavChild {
  /** Nested links. The parent stays a link to its own `href`; a separate button opens and closes the group. A child may share the parent's `href`. */
  children?: SidebarNavChild[]
  /** Initial open state of the group. Default: open when the item or one of its children is `active`. */
  defaultOpen?: boolean
}

export interface SidebarNavSection {
  title?: string
  items: SidebarNavItem[]
  /** The title becomes a button that shows or hides the section (a long knowledge-base sidebar). Needs a `title`. In the icon rail every section stays visible. */
  collapsible?: boolean
  /** Start closed. Ignored while an item of the section is active. */
  defaultCollapsed?: boolean
}

/** Props to spread onto your router link in `renderLink`. */
export type SidebarNavLinkProps = Pick<ComponentProps<'a'>, 'className' | 'children' | 'aria-current' | 'title'>

export interface SidebarNavProps {
  sections: SidebarNavSection[]
  /** Render a router link: `(item, props) => <Link to={item.href} {...props} />`. Default is a plain `<a>`. */
  renderLink?: (item: SidebarNavItem, props: SidebarNavLinkProps) => ReactNode
  /** `compact` shrinks rows (36px top level, 32px sub-items), roomier section gaps and a closer title, so long navs fit. Default `default`. */
  density?: 'default' | 'compact'
  /** Hrefs of the open groups (controlled). */
  openItems?: string[]
  /** Hrefs of the groups open at first (uncontrolled). Overrides each item's `defaultOpen` and the active-item rule. */
  defaultOpenItems?: string[]
  onOpenItemsChange?: (hrefs: string[]) => void
  labels?: LabelsOf<'appShell'>
  'aria-label'?: string
}

const isActive = (item: SidebarNavItem) => !!item.active || !!item.children?.some((c) => c.active)

/** Sections of links with an accent bar on the active one, optional collapsible groups. Shrinks to icons inside a collapsed AppShell. */
export function SidebarNav({
  sections,
  renderLink = (item, props) => <AppLink href={item.href} {...props} />,
  density = 'default',
  openItems,
  defaultOpenItems,
  onOpenItemsChange,
  labels: labelOverrides,
  'aria-label': ariaLabel,
}: SidebarNavProps) {
  const l = useLabels('appShell', labelOverrides)
  const collapsed = useContext(CollapsedContext)
  const uid = useId()
  const compact = density === 'compact'
  const groups = sections.flatMap((s) => s.items).filter((i) => i.children?.length)
  // Titles of the collapsible sections the user has closed; a section with the active item starts open.
  const [shut, setShut] = useState<string[]>(() => sections.filter((s) => s.collapsible && s.title && s.defaultCollapsed && !s.items.some(isActive)).map((s) => s.title!))
  const [open, setOpen] = useControlled(openItems, defaultOpenItems ?? groups.filter((g) => g.defaultOpen ?? isActive(g)).map((g) => g.href), onOpenItemsChange)

  // The user's toggle wins until navigation makes a closed group's item active again.
  const activeKey = sections.flatMap((s) => s.items.flatMap((i) => [i.active ? i.href : '', ...(i.children ?? []).map((c) => (c.active ? c.href : ''))])).join('\n')
  const seen = useRef(activeKey)
  useEffect(() => {
    if (seen.current === activeKey) return
    seen.current = activeKey
    const closed = groups.filter((g) => isActive(g) && !open.includes(g.href)).map((g) => g.href)
    if (closed.length) setOpen([...open, ...closed])
  })

  const toggle = (href: string, next: boolean) => setOpen(next ? [...open.filter((h) => h !== href), href] : open.filter((h) => h !== href))
  const rowGap = compact ? 'gap-0.5' : 'gap-1'
  const rowBase =
    'relative flex cursor-pointer items-center rounded-control text-sm text-fg-muted transition-colors duration-(--t1-duration) ease-t1 motion-reduce:transition-none hover:bg-surface-2 hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
  const activeBar = 'bg-surface-2 text-fg-strong before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-pill before:bg-accent'
  const topHeight = compact ? 'h-control-sm' : 'h-control-md'
  const childHeight = compact ? 'h-control-xs' : 'h-control-sm'

  const label = (item: SidebarNavChild, hidden: boolean) => (
    <span translate={item.translate} className={cn('min-w-0 flex-1 truncate', hidden && 'sr-only')}>
      {item.label}
    </span>
  )

  return (
    <nav aria-label={ariaLabel ?? l.mainNav} className={cn('flex flex-col', 'gap-4')}>
      {sections.map((s, n) => (
        <div key={s.title ?? n} className={cn('flex flex-col', rowGap)}>
          {s.title && s.collapsible && !collapsed ? (
            <button
              type="button"
              aria-expanded={!shut.includes(s.title)}
              aria-controls={`${uid}-s${n}`}
              onClick={() => setShut(shut.includes(s.title!) ? shut.filter((t) => t !== s.title) : [...shut, s.title!])}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-2 rounded-control px-3 text-start text-xs font-medium tracking-wide text-fg-muted uppercase hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                compact ? 'pb-1' : 'py-1',
              )}
            >
              <span>{s.title}</span>
              <ChevronRight aria-hidden="true" className={cn('size-3.5 shrink-0 transition-transform duration-(--t1-duration) ease-t1 motion-reduce:transition-none rtl:-scale-x-100', !shut.includes(s.title) && 'rotate-90 rtl:-rotate-90')} />
            </button>
          ) : (
            s.title && <div className={cn('px-3 text-xs font-medium tracking-wide text-fg-muted uppercase', compact && 'pb-1', collapsed && 'sr-only')}>{s.title}</div>
          )}
          <div id={`${uid}-s${n}`} hidden={!collapsed && !!s.collapsible && !!s.title && shut.includes(s.title)} className={cn('flex flex-col', rowGap)}>
          {s.items.map((item) => {
            const children = item.children ?? []
            const hasChildren = children.length > 0
            const isOpen = hasChildren && open.includes(item.href)
            const panelId = `${uid}-${groups.indexOf(item)}`
            const linkClass = cn(
              rowBase,
              topHeight,
              'gap-3 px-3',
              item.active ? activeBar : hasChildren && children.some((c) => c.active) && 'text-fg-strong',
              hasChildren && !collapsed && (compact ? 'pe-9' : 'pe-11'),
              collapsed && 'justify-center px-0',
            )
            const content = (
              <>
                {item.icon && <span aria-hidden="true" className="shrink-0 [&_svg]:size-5">{item.icon}</span>}
                {label(item, collapsed)}
                {item.badge != null && !collapsed && <span className="shrink-0 text-xs text-fg-muted">{item.badge}</span>}
              </>
            )

            if (collapsed && hasChildren) {
              return (
                <RailFlyout key={item.href} item={item} renderLink={renderLink} triggerClass={linkClass} rowBase={rowBase} activeBar={activeBar} childHeight={childHeight} rowGap={rowGap}>
                  {content}
                </RailFlyout>
              )
            }

            return (
              <div key={item.href}>
                <div className="relative">
                  {renderLink(item, {
                    'aria-current': item.active ? 'page' : undefined,
                    title: collapsed ? item.label : undefined,
                    className: linkClass,
                    children: content,
                  })}
                  {hasChildren && (
                    <IconButton
                      variant="ghost"
                      size={compact ? 'xs' : 'sm'}
                      aria-label={isOpen ? l.collapseItem(item.label) : l.expandItem(item.label)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(item.href, !isOpen)}
                      onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
                        // ArrowRight opens and ArrowLeft closes, mirrored in right-to-left.
                        const openKey = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight'
                        const closeKey = openKey === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight'
                        if (e.key === openKey && !isOpen) toggle(item.href, true)
                        else if (e.key === closeKey && isOpen) toggle(item.href, false)
                        else return
                        e.preventDefault()
                      }}
                      className="absolute end-1 top-1/2 -translate-y-1/2"
                    >
                      <ChevronRight
                        aria-hidden="true"
                        className={cn('size-4 transition-transform duration-(--t1-duration) ease-t1 motion-reduce:transition-none rtl:-scale-x-100', isOpen && 'rotate-90 rtl:-rotate-90')}
                      />
                    </IconButton>
                  )}
                </div>
                {hasChildren && (
                  <ul id={panelId} hidden={!isOpen} className={cn('m-0 list-none flex-col p-0', compact ? 'my-0.5' : 'mt-1', isOpen ? 'flex' : 'hidden', rowGap)}>
                    {children.map((child) => (
                      <li key={child.href}>
                        {renderLink(child, {
                          'aria-current': child.active ? 'page' : undefined,
                          className: cn(rowBase, childHeight, 'gap-2 pe-3', item.icon ? 'ps-11' : 'ps-6', child.active && activeBar),
                          children: (
                            <>
                              {child.icon && <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">{child.icon}</span>}
                              {label(child, false)}
                              {child.badge != null && <span className="shrink-0 text-xs text-fg-muted">{child.badge}</span>}
                            </>
                          ),
                        })}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
          </div>
        </div>
      ))}
    </nav>
  )
}

/**
 * Rail entry of a group: children do not fit inline, so the icon opens a flyout with the parent link and its children.
 * Hover opens it for a pointer; Enter, Space or the arrow towards the content open it from the keyboard (focus moves
 * into it, so every link stays reachable, which opening on plain focus would not guarantee).
 */
function RailFlyout({
  item,
  renderLink,
  triggerClass,
  rowBase,
  activeBar,
  childHeight,
  rowGap,
  children,
}: {
  item: SidebarNavItem
  renderLink: NonNullable<SidebarNavProps['renderLink']>
  triggerClass: string
  rowBase: string
  activeBar: string
  childHeight: string
  rowGap: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        openOnHover
        delay={100}
        render={<button type="button" />}
        title={item.label}
        className={triggerClass}
        onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
          if (e.key === (isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight')) {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        side="inline-end"
        align="start"
        sideOffset={4}
        className={cn('flex w-56 flex-col p-1', rowGap)}
        // Navigating closes the flyout.
        onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
      >
        {renderLink(item, {
          'aria-current': item.active ? 'page' : undefined,
          className: cn(rowBase, 'h-control-sm gap-2 px-3 font-medium', item.active && activeBar),
          children: <span translate={item.translate} className="min-w-0 flex-1 truncate">{item.label}</span>,
        })}
        {item.children?.map((child) => (
          <div key={child.href}>
            {renderLink(child, {
              'aria-current': child.active ? 'page' : undefined,
              className: cn(rowBase, childHeight, 'gap-2 px-3', child.active && activeBar),
              children: (
                <>
                  {child.icon && <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">{child.icon}</span>}
                  <span translate={child.translate} className="min-w-0 flex-1 truncate">{child.label}</span>
                  {child.badge != null && <span className="shrink-0 text-xs text-fg-muted">{child.badge}</span>}
                </>
              ),
            })}
          </div>
        ))}
      </PopoverContent>
    </Popover>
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
  labels?: LabelsOf<'appShell'>
  /** Page content; this area scrolls. */
  children?: ReactNode
}

/**
 * App layout: collapsible sidebar (off-canvas drawer on mobile), header and footer slots, scrolling main area.
 * The header, sidebar and drawer keep clear of the notch and home indicator (`env(safe-area-inset-*)`), so a PWA with
 * `viewportFit: 'cover'` does not draw under the iOS status bar.
 */
export function AppShell({ sidebar, header, footer, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, labels, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useControlled(collapsedProp, defaultCollapsed, onCollapsedChange)
  const [drawer, setDrawer] = useState(false)
  const l = useLabels('appShell', labels)

  const toggle = () => setCollapsed(!collapsed)

  return (
    <div className="flex h-dvh bg-background text-fg">
      <aside
        className={cn(
          'hidden shrink-0 flex-col gap-4 border-e border-border pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] transition-[width] duration-(--t1-duration) ease-t1 motion-reduce:transition-none md:flex',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        <CollapsedContext.Provider value={collapsed}>
          {/* The padding sits inside the scroll container, so its scrollbar is flush with the aside's border. */}
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3">{sidebar}</div>
          {footer && <div className="shrink-0 overflow-hidden px-3">{footer}</div>}
        </CollapsedContext.Provider>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={collapsed ? l.expand : l.collapse}
          aria-expanded={!collapsed}
          onClick={toggle}
          className="mx-3 self-end"
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
        </IconButton>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center gap-3 border-b border-border px-4 pt-[env(safe-area-inset-top,0px)]">
          <IconButton variant="ghost" aria-label={l.menu} onClick={() => setDrawer(true)} className="md:hidden">
            <Menu aria-hidden="true" className="size-5" />
          </IconButton>
          {header}
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
      <Drawer
        open={drawer}
        onOpenChange={setDrawer}
        side="start"
        title={l.menu}
        className="bg-background pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
      >
        {/* Navigating closes the drawer. */}
        <div role="presentation" className="flex flex-col gap-4" onClick={(e) => (e.target as HTMLElement).closest('a') && setDrawer(false)}>
          {sidebar}
          {footer}
        </div>
      </Drawer>
    </div>
  )
}
