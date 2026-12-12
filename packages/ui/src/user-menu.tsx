'use client'

import { LogOut } from 'lucide-react'
import { Children, useState, type ComponentProps, type ReactNode } from 'react'
import { Avatar } from './avatar'
import { Button } from './button'
import { useLabels, type LabelsOf } from './labels'
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from './menu'
import { Spinner } from './spinner'
import { cn } from './utils'

/** Other props (`ref`, `id`, `data-*`, handlers) go to the trigger button. */
export interface UserMenuProps extends Omit<ComponentProps<'button'>, 'children' | 'name'> {
  /** The signed-in user's name: shown in the menu, source of the avatar initials and of the button's name. */
  name: string
  email?: string | null
  /** Avatar image URL; initials of `name` when missing or broken. */
  image?: string | null
  /** Account items between the user and Sign out: `MenuLinkItem` (with `render` for a router link), `MenuItem`, `MenuSeparator`. */
  children?: ReactNode
  /** Adds a Sign out item. While a returned promise runs the item shows a spinner; a rejection shows an error in the menu. */
  onSignOut?: () => void | Promise<unknown>
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'userMenu'>
  /** Classes of the trigger button. */
  className?: string
}

/** Avatar button that opens the signed-in user's account menu. For signed-out visitors render a sign-in Button instead. */
export function UserMenu({ name, email, image, children, onSignOut, labels, className, ...props }: UserMenuProps) {
  const l = useLabels('userMenu', labels)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  function change(next: boolean) {
    if (next) setFailed(false)
    setOpen(next)
  }

  async function signOut() {
    if (pending || !onSignOut) return
    setPending(true)
    setFailed(false)
    try {
      await onSignOut()
      setOpen(false)
    } catch {
      // ponytail: shown and announced beside the menu (role="alert"), like AvatarUpload; apps log in their own onSignOut.
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <Menu open={open} onOpenChange={change}>
      <MenuTrigger
        {...props}
        render={<Button variant="plain" />}
        className={cn('size-control-md shrink-0 items-center justify-center rounded-pill', className)}
      >
        <Avatar src={image} name={name} alt="" size="sm" aria-hidden="true" />
        {/* Name as content, not aria-label: an aria-label without the visible initials fails "label in name" (WCAG 2.5.3). */}
        <span key={l.trigger(name)} className="sr-only">
          {l.trigger(name)}
        </span>
      </MenuTrigger>
      <MenuContent
        align="end"
        className="w-64 max-w-[calc(100vw-2rem)]"
        // The sign-out error sits under the popup, outside role="menu" (which may only own items).
        after={
          failed && (
            <p role="alert" className="w-64 max-w-[calc(100vw-2rem)] rounded-control border border-border bg-surface-2 px-3 py-2 text-xs text-tone-danger shadow-overlay">
              {l.signOutError}
            </p>
          )
        }
      >
            <MenuGroup>
              <MenuLabel className="flex flex-col gap-0.5 text-sm font-normal">
                <span translate="no" className="truncate font-medium text-fg-strong" title={name}>{name}</span>
                {email && <span translate="no" dir="ltr" className="truncate text-xs text-fg-muted" title={email}>{email}</span>}
              </MenuLabel>
              {Children.toArray(children).length > 0 && <MenuSeparator />}
              {children}
            </MenuGroup>
            {onSignOut && (
              <>
                <MenuSeparator />
                <MenuItem closeOnClick={false} onClick={signOut} aria-busy={pending || undefined}>
                  {pending ? <Spinner size="sm" aria-hidden="true" /> : <LogOut aria-hidden="true" className="size-4" />}
                  <span key={pending ? l.signingOut : l.signOut}>{pending ? l.signingOut : l.signOut}</span>
                </MenuItem>
              </>
            )}
      </MenuContent>
    </Menu>
  )
}
