'use client'

import { Bell } from 'lucide-react'
import { cloneElement, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { EmptyState } from './empty-state'
import { IconButton } from './icon-button'
import { useLabels, useLocale, type Team1Labels } from './labels'
import { formatDateTime, toIso } from './utils'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

export interface NotificationItem {
  id: string
  title: ReactNode
  body?: ReactNode
  at: Date
  read: boolean
  href?: string
}

export interface NotificationBellProps {
  items: NotificationItem[]
  /** Controlled open state; pair with `onOpenChange`. Leave it out to let the bell manage it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onMarkAllRead?: () => void
  /** Called when an item is activated (also for items with an `href`). */
  onSelect?: (item: NotificationItem) => void
  /** Renders items with an `href` as links: `(item) => <a href={item.href} />` or a router link. */
  renderLink?: (item: NotificationItem) => ReactElement
  /** Unread total for the badge and the button name. Default: the unread items in `items`; set it when `items` is only a page of a longer list. */
  count?: number
  /** Content below the list, e.g. a "View all" link. */
  footer?: ReactNode
  labels?: Partial<Team1Labels['notificationBell']>
}

/** Bell button with an unread badge that opens a list of notifications. Polling and data stay in the app. */
export function NotificationBell({ items, open, onOpenChange, onMarkAllRead, onSelect, renderLink, count, footer, labels: l }: NotificationBellProps) {
  const labels = useLabels('notificationBell', l)
  const locale = useLocale()
  const listed = items.filter((i) => !i.read).length
  const unread = count !== undefined && Number.isFinite(count) ? Math.max(0, Math.floor(count)) : listed
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <span className="relative inline-flex">
        <PopoverTrigger
          render={
            <IconButton variant="ghost" aria-label={unread ? `${labels.bell} (${unread})` : labels.bell}>
              <Bell aria-hidden="true" className="size-5" />
            </IconButton>
          }
        />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 end-1 min-w-4 rounded-pill bg-accent px-1 text-center text-[10px] leading-4 font-semibold text-accent-fg"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </span>
      <PopoverContent align="end" className="flex w-80 flex-col gap-2 p-2">
        <div className="flex items-center justify-between gap-2 px-2">
          <h2 className="font-heading text-base font-medium text-fg-strong">{labels.title}</h2>
          {onMarkAllRead && (
            <Button variant="link" size="sm" disabled={!unread} onClick={onMarkAllRead}>
              {labels.markAllRead}
            </Button>
          )}
        </div>
        {items.length ? (
          <ul className="flex max-h-96 flex-col overflow-y-auto">
            {items.map((item) => {
              const cls =
                'flex w-full cursor-pointer flex-col gap-0.5 rounded-control px-2 py-2 text-start hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
              const content = (
                <>
                  <span className="flex items-center gap-2">
                    {!item.read && <span aria-hidden="true" className="size-2 shrink-0 rounded-pill bg-accent" />}
                    {!item.read && <span className="sr-only">{`${labels.unread}: `}</span>}
                    <span className={item.read ? 'text-fg' : 'font-semibold text-fg-strong'}>{item.title}</span>
                  </span>
                  {item.body && <span className="text-fg-muted">{item.body}</span>}
                  <time dateTime={toIso(item.at)} suppressHydrationWarning className="text-xs text-fg-muted">
                    {formatDateTime(item.at, { locale })}
                  </time>
                </>
              )
              return (
                <li key={item.id}>
                  {item.href && renderLink ? (
                    cloneElement(renderLink(item) as ReactElement<ComponentProps<'a'>>, { className: cls, onClick: () => onSelect?.(item) }, content)
                  ) : (
                    <button type="button" className={cls} onClick={() => onSelect?.(item)}>
                      {content}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState title={labels.empty} className="py-8" />
        )}
        {footer}
      </PopoverContent>
    </Popover>
  )
}
