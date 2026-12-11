'use client'

import { ZoomIn } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import 'react-easy-crop/react-easy-crop.css'
import { Dialog } from './dialog'
import { useLabels, type Team1Labels } from './labels'
import { ModalFooter } from './modal-footer'
import { Slider } from './slider'
import { Spinner } from './spinner'

type Labels = Team1Labels['imageCropDialog']

export interface ImageCropDialogProps {
  /** Defaults to `file !== null`, so setting and clearing the file opens and closes it. */
  open?: boolean
  /** The picked file to crop. The dialog owns the object-URL lifecycle. */
  file: File | null
  onClose: () => void
  /**
   * Receives the cropped, downscaled and re-encoded file. If it returns a Promise the confirm button shows a
   * spinner until it settles and the dialog then closes. If it rejects, the dialog stays open so the caller can
   * surface the error. Returning (or resolving to) `false` also keeps it open, e.g. when the upload reported a
   * handled failure.
   */
  onCropped: (file: File) => void | boolean | Promise<void | boolean>
  /** Width / height of the crop frame. */
  aspect?: number
  cropShape?: 'round' | 'rect'
  /** Longest side of the output in px. */
  maxDimension?: number
  maxBytes?: number
  outputType?: 'image/jpeg' | 'image/webp'
  outputFileName?: string
  minZoom?: number
  maxZoom?: number
  title?: string
  hint?: string
  confirmLabel?: string
  cancelLabel?: string
  zoomLabel?: string
  /** Image-load and processing failures (wire to a toast or an error banner). */
  onError?: (message: string) => void
  /** Texts and error messages; the flat `title`, `hint`, `confirmLabel`, `cancelLabel`, `zoomLabel` props override these. */
  labels?: Partial<Labels>
}

function loadImage(src: string, error: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(error))
    img.src = src
  })
}

// Render the chosen region to a canvas at the exact requested aspect (so a strict server-side check cannot trip on
// rounding), longest side capped at maxDimension, then encode stepping quality down to fit maxBytes.
async function createCroppedBlob(
  src: string,
  area: Area,
  opts: { aspect: number; maxDimension: number; maxBytes: number; type: string; labels: Labels },
): Promise<Blob> {
  const img = await loadImage(src, opts.labels.loadError)
  const { aspect, maxDimension, maxBytes, type } = opts

  const longest = Math.min(Math.round(Math.max(area.width, area.height)), maxDimension)
  const outW = aspect >= 1 ? longest : Math.round(longest * aspect)
  const outH = aspect >= 1 ? Math.round(longest / aspect) : longest

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error(opts.labels.canvasError)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, outW, outH)

  let blob: Blob | null = null
  for (const quality of [0.9, 0.8, 0.7, 0.6]) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
    if (blob && blob.size <= maxBytes) return blob
  }
  if (blob) return blob // smallest achievable; the caller checks the hard limit
  throw new Error(opts.labels.processError)
}

/** Crop, zoom and re-encode a picked image (react-easy-crop) inside a Dialog. */
export function ImageCropDialog({
  file,
  open = file !== null,
  onClose,
  onCropped,
  aspect = 1,
  cropShape = 'round',
  maxDimension = 1000,
  maxBytes = 1024 * 1024,
  outputType = 'image/jpeg',
  outputFileName = 'image.jpg',
  minZoom = 1,
  maxZoom = 3,
  title,
  hint,
  confirmLabel,
  cancelLabel,
  zoomLabel,
  onError,
  labels: labelOverrides,
}: ImageCropDialogProps) {
  const l = useLabels('imageCropDialog', {
    ...labelOverrides,
    title: title ?? labelOverrides?.title,
    hint: hint ?? labelOverrides?.hint,
    confirm: confirmLabel ?? labelOverrides?.confirm,
    cancel: cancelLabel ?? labelOverrides?.cancel,
    zoom: zoomLabel ?? labelOverrides?.zoom,
  })
  // `loaded` carries the file it was produced for, so a stale image is never shown while a new one decodes.
  const [loaded, setLoaded] = useState<{ file: File; src: string; w: number; h: number } | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [areaPixels, setAreaPixels] = useState<Area | null>(null)
  const [busy, setBusy] = useState(false)

  // Latest-callback refs so the async load effect does not re-run when the parent passes fresh inline handlers.
  const onCloseRef = useRef(onClose)
  const onErrorRef = useRef(onError)
  useEffect(() => {
    onCloseRef.current = onClose
    onErrorRef.current = onError
  })

  useEffect(() => {
    if (!open || !file) return
    const url = URL.createObjectURL(file)
    let active = true
    loadImage(url, l.loadError)
      .then((img) => {
        if (!active) return
        setLoaded({ file, src: url, w: img.naturalWidth, h: img.naturalHeight })
        setCrop({ x: 0, y: 0 })
        setZoom(1)
        setAreaPixels(null)
      })
      .catch(() => {
        if (!active) return
        onErrorRef.current?.(l.readError)
        onCloseRef.current()
      })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, file])

  const onCropComplete = useCallback((_area: Area, areaInPixels: Area) => setAreaPixels(areaInPixels), [])

  const ready = open && loaded && loaded.file === file

  async function save() {
    if (!ready || !areaPixels || busy) return
    setBusy(true)
    try {
      const blob = await createCroppedBlob(loaded.src, areaPixels, { aspect, maxDimension, maxBytes, type: outputType, labels: l })
      if (blob.size > maxBytes) throw new Error(l.sizeError)
      // blob.type: a browser that cannot encode WebP returns PNG.
      if ((await onCropped(new File([blob], outputFileName, { type: blob.type || outputType }))) === false) return
      onClose()
    } catch (err) {
      // Stay open so the user can retry or cancel.
      onError?.(err instanceof Error ? err.message : l.processError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose()
      }}
      title={l.title}
      description={l.hint}
    >
      <div className="flex justify-center">
        {ready ? (
          <div
            className="relative overflow-hidden rounded-control bg-surface-2"
            style={{
              aspectRatio: `${loaded.w} / ${loaded.h}`,
              width: `min(100%, ${loaded.w}px, calc(60vh * ${loaded.w / loaded.h}))`,
            }}
          >
            <Cropper
              image={loaded.src}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              cropShape={cropShape}
              // 'contain' keeps the whole image selectable at min zoom, including small images.
              objectFit="contain"
              showGrid={false}
              minZoom={minZoom}
              maxZoom={maxZoom}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
        ) : (
          <Spinner />
        )}
      </div>
      <div className="flex items-center gap-3">
        <ZoomIn aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        <Slider
          aria-label={l.zoom}
          min={minZoom}
          max={maxZoom}
          step={0.01}
          value={zoom}
          disabled={!ready}
          onValueChange={(next) => setZoom(typeof next === 'number' ? next : (next[0] ?? minZoom))}
          className="w-full"
        />
      </div>
      <ModalFooter
        onCancel={onClose}
        cancelLabel={l.cancel}
        confirmLabel={l.confirm}
        onConfirm={save}
        loading={busy}
        confirmDisabled={!ready || !areaPixels}
      />
    </Dialog>
  )
}
