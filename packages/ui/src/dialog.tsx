'use client'

import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { Heading } from './heading'
import { IconButton } from './icon-button'
import { aboveKeyboard } from './internal/above-keyboard'
import { warnOnce } from './internal/dev'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { DialogCloseRequest, ModalFooter } from './modal-footer'
import { cn } from './utils'

export type DialogSide = 'center' | 'left' | 'right' | 'start' | 'end' | 'bottom'

const sizeClasses = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl', '2xl': 'max-w-5xl' }
// `fullscreen`: edge to edge, no radius, no padding; the content brings its own top bar. Dialog only (a Drawer ignores it).
const fullscreenClasses = 'inset-x-0 top-(--keyboard-top,0px) h-(--keyboard-height,100dvh) max-h-none w-full max-w-none rounded-none p-0 data-[ending-style]:scale-100 data-[starting-style]:scale-100'
export type DialogSize = keyof typeof sizeClasses | 'fullscreen'

const backdropClasses =
  'fixed inset-0 z-(--t1-z-overlay) bg-overlay transition-opacity duration-(--t1-duration) ease-t1 motion-reduce:transition-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0'

const popupBase =
  'fixed z-(--t1-z-overlay) flex flex-col gap-4 overflow-hidden border border-border bg-surface p-6 text-fg shadow-overlay outline-none transition duration-(--t1-duration) ease-t1 motion-reduce:transition-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0'

const popupBySide: Record<DialogSide, string> = {
  center:
    'top-(--keyboard-center,50%) left-1/2 max-h-[calc(var(--keyboard-height,100dvh)-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-card data-[ending-style]:scale-95 data-[starting-style]:scale-95',
  left: 'top-(--keyboard-top,0px) bottom-(--keyboard-bottom,0px) left-0 max-w-[85vw] rounded-r-card data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full',
  right:
    'top-(--keyboard-top,0px) bottom-(--keyboard-bottom,0px) right-0 max-w-[85vw] rounded-l-card data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full',
  start:
    'top-(--keyboard-top,0px) bottom-(--keyboard-bottom,0px) start-0 max-w-[85vw] rounded-e-card data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full rtl:data-[ending-style]:translate-x-full rtl:data-[starting-style]:translate-x-full',
  end: 'top-(--keyboard-top,0px) bottom-(--keyboard-bottom,0px) end-0 max-w-[85vw] rounded-s-card data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full rtl:data-[ending-style]:-translate-x-full rtl:data-[starting-style]:-translate-x-full',
  bottom:
    'inset-x-0 bottom-(--keyboard-bottom,0px) max-h-[calc(var(--keyboard-height,100dvh)*0.85)] rounded-t-card pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
}

// Width of a left/right drawer by `size` (sm is the original 20rem).
const drawerWidth: Partial<Record<DialogSize, string>> = { sm: 'w-80', md: 'w-96', lg: 'w-[32rem]' }

export interface DialogPanelProps {
  /** Visible heading that names the dialog. Leave it out only for headless content (a preview, a palette) and pass `aria-label` instead. */
  title?: ReactNode
  /** Accessible name when there is no `title`. */
  'aria-label'?: string
  description?: ReactNode
  /** Where the panel sits. Dialog uses `center`, Drawer the others: `start` and `end` follow the reading direction, `left` and `right` are physical. */
  side?: DialogSide
  /** Max width of a centred dialog: `fullscreen` fills the screen (edge to edge, no padding: give it its own top bar and an `aria-label`), `sm` 28rem, `md` 32rem (default), `lg` 42rem, `xl` 48rem, `2xl` 64rem. For side drawers: `sm` 20rem, `md` 24rem, `lg` 32rem. */
  size?: DialogSize
  /** Accessible name of the close button. @deprecated Use `labels.close`. */
  closeLabel?: string
  /** Per-instance strings (`close`, and the `discard*` texts of a `dirty` Dialog). */
  labels?: LabelsOf<'dialog'>
  /** Leave out the top-right close button, e.g. when the content has its own `DialogClose`. Escape still closes. */
  hideCloseButton?: boolean
  /** Work that must not be interrupted (a save) is running: Escape, the backdrop, the close button, `DialogClose` and a footer Cancel do nothing. */
  busy?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Portal, backdrop and popup with title, description and close button. Shared by Dialog,
 * ConfirmDialog and Drawer; render it inside a Base UI Dialog or AlertDialog root.
 */
export function DialogPanel({
  title,
  'aria-label': ariaLabel,
  description,
  side = 'center',
  size = 'md',
  closeLabel,
  labels: labelOverrides,
  hideCloseButton = false,
  busy = false,
  className,
  children,
}: DialogPanelProps) {
  const l = useLabels('dialog', labelOverrides, { close: closeLabel })
  if (!title && !ariaLabel) warnOnce('dialog-name', 'Dialog needs a `title` or an `aria-label` so it has an accessible name.')
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdropClasses} />
      <BaseDialog.Popup
        data-side={side}
        aria-label={title ? undefined : ariaLabel}
        className={cn(
          popupBase,
          side === 'center' && size === 'fullscreen' ? fullscreenClasses : popupBySide[side],
          side === 'center' ? size !== 'fullscreen' && sizeClasses[size] : side !== 'bottom' && (drawerWidth[size] ?? drawerWidth.lg),
          className,
        )}
      >
        {title && <BaseDialog.Title render={<Heading as="h2" className="min-w-0 shrink-0 pe-8 text-xl break-words" />}>{title}</BaseDialog.Title>}
        {description && <BaseDialog.Description className="-mt-2 shrink-0 text-sm text-fg-muted">{description}</BaseDialog.Description>}
        {/* The negative margin and padding leave room for focus rings, which the scroll box would clip. */}
        {/* Only the body scrolls: title, description and close stay put; a ModalFooter sticks to its bottom. */}
        <div ref={aboveKeyboard} data-modal-body="" className="-mx-1 -mt-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-1 pt-1">{children}</div>
        {/* Last in DOM so initial focus lands on the first control in the content; positioned top-right. */}
        {!hideCloseButton && (
          <BaseDialog.Close
            render={<IconButton variant="ghost" size="sm" aria-label={l.close} disabled={busy} className={cn('absolute end-4', (side === 'center' && size !== 'fullscreen') || side === 'bottom' ? 'top-4' : 'top-[calc(1rem+env(safe-area-inset-top,0px))]')} />}
          >
            <X aria-hidden="true" className="size-5" />
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

/** Closes the surrounding Dialog (through the `dirty` guard). Pass `render={<Button />}` to style it. */
export const DialogClose = BaseDialog.Close

export interface DialogDiscardLabels {
  title: string
  description: string
  confirm: string
  cancel: string
}

export interface DialogProps extends Omit<DialogPanelProps, 'side'> {
  /** Element that opens the dialog, e.g. `<Button>Open</Button>`. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Unsaved changes: closing (Escape, backdrop, close button, `DialogClose`) asks to discard them first. */
  dirty?: boolean
  /** Runs when the user confirms discarding, before the dialog closes: reset a draft that lives outside the dialog. */
  onDiscard?: () => void
  /** @deprecated Use `labels.discardTitle`, `discardDescription`, `discardConfirm`, `discardCancel`. */
  discardLabels?: Partial<DialogDiscardLabels>
}

/** Modal dialog: focus moves in and is trapped, Escape closes and focus returns to the trigger. */
export function Dialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dirty = false,
  onDiscard,
  discardLabels,
  children,
  ...panel
}: DialogProps & { side?: DialogSide }) {
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange)
  const [confirming, setConfirming] = useState(false)
  // What to run once a close that had to be confirmed has happened (a ModalFooter Cancel's `onCancel`).
  const afterClose = useRef<(() => void) | null>(null)
  const requestClose = (then?: () => void) => {
    if (panel.busy) return
    if (dirty) {
      afterClose.current = then ?? null
      setConfirming(true)
    } else {
      setOpen(false)
      then?.()
    }
  }
  const l = useLabels('dialog', panel.labels, {
    close: panel.closeLabel,
    discardTitle: discardLabels?.title,
    discardDescription: discardLabels?.description,
    discardConfirm: discardLabels?.confirm,
    discardCancel: discardLabels?.cancel,
  })

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next) => {
        // Root is always controlled here, so not calling setOpen keeps the dialog open.
        if (!next && panel.busy) return
        if (!next && dirty) return setConfirming(true)
        setOpen(next)
      }}
    >
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <DialogPanel {...panel}>
        <DialogCloseRequest value={requestClose}>{children}</DialogCloseRequest>
        {(dirty || confirming) && (
          <AlertDialog.Root open={confirming} onOpenChange={setConfirming}>
            <DialogPanel title={l.discardTitle} description={l.discardDescription} size="sm" labels={{ close: l.close }}>
              <ModalFooter>
                <AlertDialog.Close render={<Button variant="secondary" />}>{l.discardCancel}</AlertDialog.Close>
                <Button
                  variant="danger"
                  onClick={() => {
                    setConfirming(false)
                    onDiscard?.()
                    setOpen(false)
                    afterClose.current?.()
                    afterClose.current = null
                  }}
                >
                  {l.discardConfirm}
                </Button>
              </ModalFooter>
            </DialogPanel>
          </AlertDialog.Root>
        )}
      </DialogPanel>
    </BaseDialog.Root>
  )
}
