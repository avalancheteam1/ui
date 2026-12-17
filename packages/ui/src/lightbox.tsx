'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import { IconButton } from './icon-button'
import { numberFormat } from './internal/number-format'
import { useControlled } from './internal/use-controlled'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn, isRtl } from './utils'

export interface LightboxImage {
  src: string
  /** Required: read by screen readers and shown when the image fails to load. */
  alt: string
  /** Shown under the image. */
  caption?: ReactNode
  /** Intrinsic size, so the browser reserves the right aspect ratio while loading. */
  width?: number
  height?: number
}

export interface LightboxProps {
  images: LightboxImage[]
  /** Index of the image shown (0-based); clamped to the list. Pass it with `onIndexChange` to control it. */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Element that opens the viewer at the current index, e.g. a thumbnail `<Button variant="plain">`. For a grid, control `index` and `open` instead. */
  trigger?: ReactElement
  /** Per-instance strings: `title`, `close`, `previous`, `next`, `position(current, total)`, `announcement(current, total, alt)`, `zoom`, `error`. */
  labels?: LabelsOf<'lightbox'>
  className?: string
}

// Distance in px a touch must travel sideways to count as a swipe.
const SWIPE = 40

/**
 * Full-screen image viewer on Base UI Dialog: focus is trapped and returns to what opened it, Escape closes.
 * Previous/next wrap around; ArrowLeft/ArrowRight follow the reading direction, Home/End jump; touch swipes step.
 * Zoom toggles between fit-to-screen and the image's natural size, panned by scrolling.
 */
export function Lightbox({
  images,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  labels,
  className,
}: LightboxProps) {
  const l = useLabels('lightbox', labels)
  const locale = useLocale()
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange)
  const [rawIndex, setIndex] = useControlled(indexProp, defaultIndex, onIndexChange)
  // The src that is zoomed: another image, a close or a broken image shows the next one fitted.
  const [zoomedSrc, setZoomedSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ id: number; x: number } | null>(null)

  const total = images.length
  // Emptied while open: close through the normal path, so a refill does not pop the viewer open again.
  useEffect(() => {
    if (total === 0 && open) setOpen(false)
  })
  if (!open && zoomedSrc !== null) setZoomedSrc(null)
  if (total === 0) return null
  const index = Math.min(Math.max(Number.isFinite(rawIndex) ? Math.trunc(rawIndex) : 0, 0), total - 1)
  const image = images[index]!
  const many = total > 1
  const broken = failed === image.src
  const zoomed = !broken && zoomedSrc === image.src
  const toggleZoom = () => setZoomedSrc(zoomed ? null : image.src)

  const go = (next: number) => {
    const target = ((next % total) + total) % total
    if (target !== index) setIndex(target)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Zoomed: arrows and Home/End pan the focused image area natively. Modified keys (Alt+ArrowLeft is "back") stay with the browser.
    if (!many || e.altKey || e.ctrlKey || e.metaKey || (zoomed && e.target === stageRef.current)) return
    const forward = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight'
    const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
    const target = e.key === forward ? index + 1 : e.key === back ? index - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : null
    if (target === null) return
    e.preventDefault()
    go(target)
  }

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    if (start?.id !== e.pointerId) return
    swipe.current = null
    const dx = e.clientX - start.x
    if (Math.abs(dx) < SWIPE) return
    // Swiping towards the reading start shows the next image.
    go(index + ((dx < 0) !== isRtl(e.currentTarget) ? 1 : -1))
  }

  const fmt = numberFormat(locale)
  const current = fmt.format(index + 1)
  const position = l.position(current, fmt.format(total))
  const announcement = l.announcement(current, fmt.format(total), image.alt)

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Popup
          aria-label={l.title}
          onKeyDown={onKeyDown}
          className={cn(
            'fixed inset-0 z-(--t1-z-overlay) flex flex-col bg-background text-fg outline-none transition-opacity duration-(--t1-duration) ease-t1 motion-reduce:transition-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0',
            className,
          )}
        >
          <div className="flex shrink-0 items-center gap-2 p-2">
            {/* Visible position for sighted users (hidden for a single image); the live region also says what the image is. */}
            <p aria-hidden="true" className={cn('min-w-0 flex-1 ps-2 text-sm text-fg-muted tabular-nums', !many && 'invisible')}>
              <span key={position}>{position}</span>
            </p>
            <p aria-live="polite" className="sr-only">
              <span key={announcement}>{announcement}</span>
            </p>
            {/* Stays rendered (aria-disabled) on a broken image so focus does not fall out of the dialog. */}
            <IconButton
              variant="secondary"
              aria-label={l.zoom}
              aria-pressed={zoomed}
              aria-disabled={broken || undefined}
              onClick={() => !broken && toggleZoom()}
            >
              {zoomed ? <ZoomOut aria-hidden="true" className="size-5" /> : <ZoomIn aria-hidden="true" className="size-5" />}
            </IconButton>
            <BaseDialog.Close render={<IconButton variant="secondary" aria-label={l.close} />}>
              <X aria-hidden="true" className="size-5" />
            </BaseDialog.Close>
          </div>
          <div className="relative flex min-h-0 flex-1">
            <div
              ref={stageRef}
              role="group"
              // Scrollable only when zoomed, and then reachable by keyboard for panning.
              tabIndex={zoomed ? 0 : undefined}
              className={cn(
                'flex min-h-0 flex-1 p-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                zoomed ? 'overflow-auto' : 'touch-pan-y overflow-hidden',
              )}
              onPointerDown={(e) => {
                // Only the first touch counts: a second finger (a pinch) cancels the swipe.
                swipe.current = swipe.current || !e.isPrimary || e.pointerType === 'mouse' || zoomed || !many ? null : { id: e.pointerId, x: e.clientX }
              }}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                swipe.current = null
              }}
            >
              {broken ? (
                <div key={image.src} className="m-auto flex max-w-md flex-col items-center gap-2 text-center text-fg-muted">
                  <ImageOff aria-hidden="true" className="size-10" />
                  <span>{image.alt}</span>
                  <span role="alert" className="text-sm">
                    {l.error}
                  </span>
                </div>
              ) : (
                // m-auto (not flex centring) keeps the whole zoomed image reachable by scrolling.
                // Clicking the image is a mouse shortcut for the Zoom button, which is the keyboard and screen reader path.
                <img
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  draggable={false}
                  onError={() => setFailed(image.src)}
                  // Touch swipes instead.
                  onClick={(e) => (e.nativeEvent as globalThis.PointerEvent).pointerType !== 'touch' && toggleZoom()}
                  className={cn(
                    'm-auto select-none',
                    zoomed ? 'max-w-none cursor-zoom-out' : 'h-auto max-h-full w-auto max-w-full cursor-zoom-in object-contain',
                  )}
                />
              )}
            </div>
            {many && (
              <>
                <IconButton variant="secondary" aria-label={l.previous} onClick={() => go(index - 1)} className="absolute top-1/2 start-2 -translate-y-1/2">
                  <ChevronLeft aria-hidden="true" className="size-5 rtl:-scale-x-100" />
                </IconButton>
                <IconButton variant="secondary" aria-label={l.next} onClick={() => go(index + 1)} className="absolute top-1/2 end-2 -translate-y-1/2">
                  <ChevronRight aria-hidden="true" className="size-5 rtl:-scale-x-100" />
                </IconButton>
              </>
            )}
          </div>
          {image.caption != null && (
            <div key={index} className="shrink-0 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm text-fg">
              {image.caption}
            </div>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
