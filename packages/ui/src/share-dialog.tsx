'use client'

import { QrCode, Share2 } from 'lucide-react'
import { lazy, Suspense, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { CopyField } from './copy-field'
import { Dialog } from './dialog'
import { useLabels } from './labels'
import type { QrCodeDialogLabels } from './qr-code-dialog'
import { Spinner } from './spinner'

// ponytail: loaded on first "QR code" click, so `qrcode` stays out of the initial bundle.
const QrCodePanel = lazy(() => import('./qr-code-dialog').then((m) => ({ default: m.QrCodePanel })))

export interface ShareDialogLabels {
  /** Accessible name of the link field. */
  link: string
  copy: string
  copied: string
  copyFailed: string
  share: string
  qr: string
  loadingQr: string
}

export interface ShareDialogProps {
  /** The link to share. */
  url: string
  title?: ReactNode
  /** Below the title, e.g. a note about the referral code in the link. */
  description?: ReactNode
  /** Element that opens the dialog. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Title and text handed to the native share sheet (`navigator.share`). */
  shareTitle?: string
  shareText?: string
  /** Offer the inline QR code (needs the optional peer `qrcode`). Default true. */
  qr?: boolean
  /** QR download base name, without extension. */
  filename?: string
  labels?: Partial<ShareDialogLabels>
  qrLabels?: Partial<QrCodeDialogLabels>
  /** Extra content below the actions. */
  children?: ReactNode
}

/** Share a link: copy field, the native share sheet where the browser has one, and an inline QR code. */
export function ShareDialog({
  url,
  title,
  description,
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  labels,
  ...body
}: ShareDialogProps) {
  const l = useLabels('shareDialog', labels)
  return (
    <Dialog
      trigger={trigger}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      title={title ?? l.title}
      description={description}
      size="lg"
    >
      <ShareBody url={url} labels={labels} {...body} />
    </Dialog>
  )
}

/** Mounted only while open, so the QR toggle resets on close. */
function ShareBody({
  url,
  shareTitle,
  shareText,
  qr = true,
  filename = 'qr-code',
  labels: labelOverrides,
  qrLabels,
  children,
}: Omit<ShareDialogProps, 'title' | 'description' | 'trigger' | 'open' | 'defaultOpen' | 'onOpenChange'>) {
  const labels = useLabels('shareDialog', labelOverrides)
  const [showQr, setShowQr] = useState(false)
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  return (
    <>
      <CopyField value={url} labels={{ value: labels.link, copy: labels.copy }} copiedLabel={labels.copied} failedLabel={labels.copyFailed} />
      {(canShare || qr) && (
        <div className="flex flex-wrap gap-2">
          {canShare && (
            // Rejects when the user cancels the sheet; nothing to report.
            <Button variant="secondary" onClick={() => navigator.share({ title: shareTitle, text: shareText, url }).catch(() => {})}>
              <Share2 aria-hidden="true" className="size-4" /> {labels.share}
            </Button>
          )}
          {qr && (
            <Button variant="secondary" aria-expanded={showQr} onClick={() => setShowQr((s) => !s)}>
              <QrCode aria-hidden="true" className="size-4" /> {labels.qr}
            </Button>
          )}
        </div>
      )}
      {qr && showQr && (
        <Suspense
          fallback={
            <div className="flex justify-center">
              <Spinner label={labels.loadingQr} />
            </div>
          }
        >
          <QrCodePanel value={url} filename={filename} labels={qrLabels} />
        </Suspense>
      )}
      {children}
    </>
  )
}
