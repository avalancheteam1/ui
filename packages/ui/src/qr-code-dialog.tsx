'use client'

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactElement, type ReactNode } from 'react'
import { Checkbox } from './checkbox'
import { Dialog } from './dialog'
import { ImageExportButtons } from './image-export-buttons'
import { useLabels, type LabelsOf } from './labels'
import { buildQrSvg, toDataUri, type QrMode } from './qr-code-dialog/qr'
import { Spinner } from './spinner'
import { Tabs, TabsList, TabsPanel, TabsTab } from './tabs'

export interface QrCodeDialogLabels {
  light: string
  dark: string
  transparent: string
  loading: string
  /** Shown instead of the code when the content is empty or too long to encode. */
  tooLong: string
  /** Alt text of the code; `{value}` is replaced with the encoded content. */
  alt: string
  /** Shown when the PNG cannot be created. Defaults to `imageExportButtons.pngFailed`. */
  downloadError?: string
}

export interface QrCodeDialogProps {
  /** Encoded content. Must be non-empty. */
  value: string
  /** Download base name, without extension. */
  filename: string
  title?: string
  /** Element that opens the dialog. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Initial colour mode of the code. The user switches it with the tabs; it is independent of the site theme. */
  defaultMode?: QrMode
  /** Raster size in px of the SVG attributes and the PNG download. */
  size?: number
  /** Centre logo as a data: URI or same-origin URL. Defaults to the built-in Team1 symbol. */
  logoSrc?: string
  /** Colour of the built-in symbol's top part (any SVG colour; it ends up in downloads). Defaults to the trimmed `--t1-accent`, then `red`. */
  logoColor?: string
  labels?: LabelsOf<'qrCodeDialog'>
  /** Extra content below the downloads, e.g. a link to a full QR generator. */
  children?: ReactNode
}

const MODES: QrMode[] = ['light', 'dark']

const noSubscribe = () => () => {}
const themeAccent = () => getComputedStyle(document.documentElement).getPropertyValue('--t1-accent').trim() || 'red'

/** QR code dialog: Light/Dark tabs, optional transparent background, PNG and SVG download and copy as PNG. */
export function QrCodeDialog({
  value,
  filename,
  title,
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  defaultMode = 'light',
  size = 2000,
  logoSrc,
  logoColor,
  labels,
  children,
}: QrCodeDialogProps) {
  const l = useLabels('qrCodeDialog', labels)
  return (
    <Dialog trigger={trigger} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} title={title ?? l.title}>
      <QrCodePanel
        value={value}
        filename={filename}
        defaultMode={defaultMode}
        size={size}
        logoSrc={logoSrc}
        logoColor={logoColor}
        labels={labels}
      />
      {children}
    </Dialog>
  )
}

export type QrCodePanelProps = Pick<
  QrCodeDialogProps,
  'value' | 'filename' | 'defaultMode' | 'size' | 'logoSrc' | 'logoColor' | 'labels'
>

/**
 * The dialog's body on its own, for a page or another dialog (e.g. a share dialog). It builds the code on mount, so
 * mount it only while visible; the dialog mounts it on open, which also fetches the logo and reads the theme colour then.
 */
export function QrCodePanel({
  value,
  filename,
  defaultMode = 'light',
  size = 2000,
  logoSrc,
  logoColor,
  labels: labelOverrides,
}: QrCodePanelProps) {
  const labels = useLabels('qrCodeDialog', labelOverrides)
  const [mode, setMode] = useState<QrMode>(defaultMode)
  const [transparent, setTransparent] = useState(false)

  // Keyed by source so a stale fetch never applies; null while pending or after a failed fetch.
  const [logo, setLogo] = useState<{ src: string; uri: string | null } | null>(null)
  useEffect(() => {
    if (!logoSrc) return
    let cancelled = false
    void toDataUri(logoSrc).then((uri) => {
      if (!cancelled) setLogo({ src: logoSrc, uri })
    })
    return () => {
      cancelled = true
    }
  }, [logoSrc])
  const pending = !!logoSrc && logo?.src !== logoSrc
  const logoImage = logoSrc && logo?.src === logoSrc ? (logo.uri ?? undefined) : undefined

  // Read outside render: the server snapshot is 'red', the client's the theme accent.
  const accent = useSyncExternalStore(noSubscribe, themeAccent, () => 'red')
  const color = logoColor ?? accent
  // Empty or over-capacity content makes the encoder throw: show an error instead of crashing the page.
  const built = useMemo(() => {
    if (pending) return { svg: '', failed: false }
    try {
      return { svg: buildQrSvg(value, { size, mode, logoImage, logoColor: color, transparent }), failed: false }
    } catch {
      return { svg: '', failed: true }
    }
  }, [pending, value, size, mode, logoImage, color, transparent])
  const svg = built.svg
  const downloadName = `${filename}-${mode}${transparent ? '-transparent' : ''}`

  const preview = svg ? (
    <img
      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
      alt={labels.alt.replace('{value}', value)}
      className="mx-auto aspect-square w-full max-w-96 rounded-card border border-border"
      // Checkerboard so a transparent code stays visible.
      style={
        transparent
          ? { background: 'repeating-conic-gradient(var(--t1-border) 0 25%, var(--t1-surface-hover) 0 50%) 0 0 / 20px 20px' }
          : undefined
      }
    />
  ) : (
    <div className="mx-auto flex aspect-square w-full max-w-96 items-center justify-center rounded-card border border-border p-4 text-center">
      {built.failed ? (
        <p role="alert" className="text-sm text-tone-danger">
          {labels.tooLong}
        </p>
      ) : (
        <Spinner label={labels.loading} />
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={mode} onValueChange={(next) => setMode(next as QrMode)}>
        <TabsList>
          {MODES.map((m) => (
            <TabsTab key={m} value={m}>
              {labels[m]}
            </TabsTab>
          ))}
        </TabsList>
        {MODES.map((m) => (
          <TabsPanel key={m} value={m}>
            {preview}
          </TabsPanel>
        ))}
      </Tabs>
      <p translate="no" dir="ltr" className="text-center text-xs break-all text-fg-muted">{value}</p>
      <div className="flex justify-center">
        <Checkbox label={labels.transparent} checked={transparent} onCheckedChange={setTransparent} />
      </div>
      <ImageExportButtons
        svg={svg}
        filename={downloadName}
        pngWidth={size}
        labels={{ pngFailed: labels.downloadError }}
        className="justify-center text-center"
      />
    </div>
  )
}
