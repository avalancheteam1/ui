'use client'

import { Menu } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Drawer } from './drawer'
import { IconButton } from './icon-button'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { Team1Wordmark } from './team1-logo'
import { cn } from './utils'

export interface SiteHeaderItem {
  href: string
  label: string
  /** The current page: marked with `aria-current="page"` and an underline. */
  active?: boolean
}

/** Props to spread onto your router link in `renderLink`. */
export type SiteHeaderLinkProps = Pick<ComponentProps<'a'>, 'className' | 'children' | 'aria-current'>

export interface SiteHeaderProps extends Omit<ComponentProps<'header'>, 'children'> {
  /** Left-hand brand, usually a link home. Default: the team1 wordmark (not a link; pass your own `<Link>` around a logo). */
  logo?: ReactNode
  /** Primary navigation. Inline from `lg` up (scrolls sideways if it still does not fit), in the menu drawer below. */
  items?: SiteHeaderItem[]
  /** Render a router link: `(item, props) => <Link to={item.href} {...props} />`. Default is a plain `<a>`. */
  renderLink?: (item: SiteHeaderItem, props: SiteHeaderLinkProps) => ReactNode
  /** Call to action, sign-in button. In the header from `lg` up, at the bottom of the menu drawer below, where a click on a link or a plain button closes the drawer. */
  actions?: ReactNode
  /** Actions that stay in the header bar at every width (ThemeToggle, UserMenu): after `actions`, before the menu button. */
  pinnedActions?: ReactNode
  /** Stick to the top of the viewport with a translucent background. Default true. */
  sticky?: boolean
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'siteHeader'>
}

const defaultRenderLink = (item: SiteHeaderItem, props: SiteHeaderLinkProps) => <AppLink href={item.href} {...props} />

function NavLinks({ items, renderLink, vertical }: { items: SiteHeaderItem[]; renderLink: NonNullable<SiteHeaderProps['renderLink']>; vertical?: boolean }) {
  return (
    // Inline: p-1 leaves room for the focus ring inside the nav's scroll box.
    <ul className={cn('flex', vertical ? 'flex-col gap-1' : 'items-center gap-1 p-1')}>
      {items.map((item) => (
        <li key={`${item.href}|${item.label}`}>
          {renderLink(item, {
            'aria-current': item.active ? 'page' : undefined,
            className: cn(
              'relative flex min-h-control-md items-center rounded-control px-3 text-sm text-fg-muted transition-colors duration-(--t1-duration) ease-t1 motion-reduce:transition-none hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              // Active: stronger text plus a bar (under the link inline, at its start in the drawer), not colour alone.
              item.active &&
                cn(
                  'font-medium text-fg-strong after:absolute after:rounded-pill after:bg-accent forced-colors:after:bg-[CanvasText]',
                  vertical ? 'bg-surface-2 after:inset-y-1.5 after:start-0 after:w-0.5' : 'after:inset-x-3 after:bottom-1 after:h-0.5',
                ),
              vertical ? 'py-2' : 'whitespace-nowrap',
            ),
            children: item.label,
          })}
        </li>
      ))}
    </ul>
  )
}

/**
 * Top bar of a public site: logo, primary navigation, actions. Below `lg` the navigation and actions move into
 * a drawer behind a menu button, so each layout exposes exactly one navigation landmark.
 */
export function SiteHeader({
  logo,
  items = [],
  renderLink = defaultRenderLink,
  actions,
  pinnedActions,
  sticky = true,
  labels,
  className,
  ...props
}: SiteHeaderProps) {
  const l = useLabels('siteHeader', labels)
  const [open, setOpen] = useState(false)
  const hasMenu = items.length > 0 || actions != null

  return (
    <header
      {...props}
      className={cn(
        'border-b border-border',
        sticky ? 'sticky top-0 z-(--t1-z-bar) bg-surface-glass backdrop-blur-xl' : 'bg-surface',
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <div className="flex shrink-0 items-center">{logo ?? <Team1Wordmark />}</div>
        {/* `hidden` is display:none, so below lg this nav is out of the accessibility tree; the drawer has the only one.
            It scrolls sideways rather than running under the actions when long or translated labels do not fit. */}
        {items.length > 0 && (
          <nav aria-label={l.nav} className="hidden min-w-0 overflow-x-auto lg:flex">
            <NavLinks items={items} renderLink={renderLink} />
          </nav>
        )}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          {actions != null && <div className="hidden items-center gap-2 lg:flex">{actions}</div>}
          {pinnedActions}
          {hasMenu && (
            <IconButton variant="ghost" aria-label={l.openMenu} aria-expanded={open} onClick={() => setOpen(true)} className="lg:hidden">
              <Menu aria-hidden="true" className="size-5" />
            </IconButton>
          )}
        </div>
      </div>
      {hasMenu && (
        <Drawer open={open} onOpenChange={setOpen} side="end" title={l.menu} labels={{ close: l.closeMenu }}>
          {/* Following a link or pressing an action button closes the drawer; a button that opens a popup (a menu, a dialog) keeps it. */}
          <div role="presentation" className="flex flex-col gap-6" onClick={(e) => (e.target as HTMLElement).closest('a, button:not([aria-haspopup])') && setOpen(false)}>
            {items.length > 0 && (
              <nav aria-label={l.nav}>
                <NavLinks items={items} renderLink={renderLink} vertical />
              </nav>
            )}
            {actions != null && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </Drawer>
      )}
    </header>
  )
}
