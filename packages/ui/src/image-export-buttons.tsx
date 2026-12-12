'use client'

import { Check, Copy, Download } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { Button } from './button'
import { canCopyImage, copyPng, downloadPng, downloadSvg } from './internal/image-export'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface ImageExportButtonsProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** SVG markup to export. Empty disables the actions (e.g. while it is generated). */
  svg: string
  /** Download base name, without extension. */
  filename: string
  /** Width in px of the PNG download and copy; the height keeps the SVG's aspect ratio. */
  pngWidth: number
  /** Widest image the copy action writes, in px. The clipboard refuses very large PNGs, so the copy is scaled down to this; the download keeps `pngWidth`. Default 2000. */
  copyMaxWidth?: number
  disabled?: boolean
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'imageExportButtons'>
}

type Pending = 'png' | 'copy' | null
type Failure = 'pngFailed' | 'copyFailed' | 'copyUnsupported' | null

/** Download PNG, download SVG and copy-image actions for a generated SVG. Pending, copied and failed states are shown and announced. */
export function ImageExportButtons({ svg, filename, pngWidth, copyMaxWidth = 2000, disabled, labels, className, ...props }: ImageExportButtonsProps) {
  const l = useLabels('imageExportButtons', labels)
  const [pending, setPending] = useState<Pending>(null)
  const [failure, setFailure] = useState<Failure>(null)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  // One export at a time: a second click would overwrite the first one's pending and error state.
  const off = disabled || !svg || pending !== null

  async function run(kind: 'png' | 'copy') {
    setFailure(null)
    setCopied(false)
    clearTimeout(timer.current)
    if (kind === 'copy' && !canCopyImage()) return setFailure('copyUnsupported')
    setPending(kind)
    try {
      if (kind === 'png') await downloadPng(svg, pngWidth, `${filename}.png`)
      else {
        await copyPng(svg, Math.min(pngWidth, copyMaxWidth))
        if (!mounted.current) return
        setCopied(true)
        timer.current = setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      if (mounted.current) setFailure(kind === 'png' ? 'pngFailed' : 'copyFailed')
    } finally {
      if (mounted.current) setPending(null)
    }
  }

  return (
    <div {...props} className={cn('flex flex-wrap items-center gap-2', className)}>
      <Button variant="secondary" size="sm" disabled={off} loading={pending === 'png'} onClick={() => void run('png')}>
        <Download aria-hidden="true" className="size-4" />
        {l.downloadPng}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        disabled={off}
        onClick={() => {
          setFailure(null)
          downloadSvg(svg, `${filename}.svg`)
        }}
      >
        <Download aria-hidden="true" className="size-4" />
        {l.downloadSvg}
      </Button>
      <Button variant="secondary" size="sm" disabled={off} loading={pending === 'copy'} onClick={() => void run('copy')}>
        {copied ? (
          <Check aria-hidden="true" className="size-4 text-tone-success" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
        {copied ? l.copied : l.copy}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied && <span key="copied">{l.copied}</span>}
      </span>
      {failure && (
        <p key={failure} role="alert" className="w-full text-sm text-tone-danger">
          {l[failure]}
        </p>
      )}
    </div>
  )
}
