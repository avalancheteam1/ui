'use client'

import { Dialog, type DialogProps } from './dialog'

export interface DrawerProps extends Omit<DialogProps, 'size'> {
  /** Edge the drawer slides in from. */
  side?: 'left' | 'right' | 'start' | 'end' | 'bottom'
  /** Width of a side drawer: `sm` 20rem (default), `md` 24rem, `lg` 32rem. Ignored for `bottom`. */
  size?: 'sm' | 'md' | 'lg'
}

/** Side or bottom sheet: Dialog (focus, Escape, `dirty` guard) docked to an edge. */
export function Drawer({ side = 'right', size = 'sm', ...props }: DrawerProps) {
  return <Dialog {...props} side={side} size={size} />
}
