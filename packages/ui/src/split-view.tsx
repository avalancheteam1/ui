'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { Button } from './button'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface SplitViewProps extends Omit<ComponentProps<'div'>, 'children'> {
  editor: ReactNode
  preview: ReactNode
  /** Preview visible (controlled). */
  open?: boolean
  /** Default true. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  labels?: LabelsOf<'splitView'>
}

/** Editor and live preview side by side (from a 48rem container), stacked below that. The toggle hides the preview. */
export function SplitView({ editor, preview, open: openProp, defaultOpen = true, onOpenChange, labels, className, ...props }: SplitViewProps) {
  const l = useLabels('splitView', labels)
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange)
  const id = useId()
  return (
    <div {...props} className={cn('@container', className)}>
      <div className="mb-3 flex justify-end">
        <Button variant="secondary" size="sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          {open ? l.hide : l.show}
        </Button>
      </div>
      <div className={cn('grid gap-6', open && '@3xl:grid-cols-2')}>
        <section aria-label={l.editor} className="min-w-0">
          {editor}
        </section>
        {/* Scrolls on its own beside the editor, so it takes focus to be scrollable by keyboard. */}
        <section
          id={id}
          aria-label={l.preview}
          hidden={!open}
          tabIndex={0}
          className="min-w-0 rounded-card border border-border bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus @3xl:sticky @3xl:top-4 @3xl:max-h-[calc(100dvh-2rem)] @3xl:self-start @3xl:overflow-y-auto"
        >
          {preview}
        </section>
      </div>
    </div>
  )
}
