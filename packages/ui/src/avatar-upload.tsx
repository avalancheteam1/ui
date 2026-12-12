'use client'

import { Camera } from 'lucide-react'
import { useRef, useState } from 'react'
import { Avatar, type AvatarProps } from './avatar'
import { Button } from './button'
import { ImageCropDialog, type ImageCropDialogProps } from './image-crop-dialog'
import { useLabels, type Team1Labels } from './labels'

export interface AvatarUploadProps extends Pick<AvatarProps, 'src' | 'name' | 'size'> {
  /** Receives the cropped image. Reject to show the error. */
  onUpload: (blob: Blob) => Promise<unknown>
  onRemove?: () => Promise<unknown>
  /** Image types the picker accepts and the pre-crop check allows (an `accept` list). Default `image/*`. */
  accept?: string
  /** Largest source file in bytes, checked before the crop dialog opens. Default: no limit. */
  maxSourceBytes?: number
  /** Texts and output of the crop dialog: `title`, `hint`, `confirmLabel` ("Save photo"), `maxDimension`, `maxBytes`, ... */
  cropProps?: Partial<Pick<ImageCropDialogProps, 'title' | 'hint' | 'confirmLabel' | 'cancelLabel' | 'zoomLabel' | 'maxDimension' | 'maxBytes' | 'labels'>>
  labels?: Partial<Team1Labels['avatarUpload']>
}


// `accept` is a comma list of `.ext`, `type/*` or `type/sub`.
function matchesAccept(file: File, accept: string) {
  return accept.split(',').some((raw) => {
    const t = raw.trim().toLowerCase()
    if (t.startsWith('.')) return file.name.toLowerCase().endsWith(t)
    if (t.endsWith('/*')) return file.type.toLowerCase().startsWith(t.slice(0, -1))
    return file.type.toLowerCase() === t
  })
}

/** Clickable avatar with a camera overlay on hover and focus: pick an image, crop it round (needs the optional peer `react-easy-crop`), upload. */
export function AvatarUpload({ src, name, size = 'xl', onUpload, onRemove, accept = 'image/*', maxSourceBytes, cropProps, labels: l }: AvatarUploadProps) {
  const labels = useLabels('avatarUpload', l)
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>) {
    setPending(true)
    setFailed(null)
    try {
      await action()
    } catch (e) {
      // The server's own message wins over the generic one (the crop dialog closes so the error below is visible).
      setFailed(typeof e === 'string' && e ? e : e instanceof Error && e.message ? e.message : labels.error)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative inline-flex shrink-0">
        <Avatar src={src} name={name} size={size} aria-hidden="true" />
        <Button
          variant="plain"
          aria-label={labels.change}
          aria-busy={pending || undefined}
          disabled={pending}
          onClick={() => input.current?.click()}
          className="group absolute inset-0 rounded-full after:absolute after:-inset-3 disabled:opacity-100"
        >
          {/* Hover and focus reveal the camera; while uploading it becomes a spinner. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center rounded-full bg-background/60 text-fg-strong opacity-0 transition-opacity duration-(--t1-duration) ease-t1 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-busy:opacity-100 motion-reduce:transition-none"
          >
            {pending ? (
              <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
            ) : (
              <Camera className="size-5" />
            )}
          </span>
          {/* Touch screens have no hover: a small badge always says the photo can be changed. */}
          <span
            aria-hidden="true"
            className="absolute -end-0.5 -bottom-0.5 hidden items-center justify-center rounded-full border border-border bg-surface p-1 text-fg-strong pointer-coarse:flex"
          >
            <Camera className="size-3.5" />
          </span>
        </Button>
      </div>
      <div className="flex flex-col items-start gap-2">
        {onRemove && src && (
          <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(onRemove)}>
            {labels.remove}
          </Button>
        )}
        {failed && (
          <p role="alert" className="text-sm text-tone-danger">
            {failed}
          </p>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const picked = e.target.files?.[0] ?? null
          e.target.value = ''
          setFile(null)
          if (!picked) return setFailed(null)
          if (!picked.type.startsWith('image/') || !matchesAccept(picked, accept)) return setFailed(labels.notAnImage)
          if (maxSourceBytes !== undefined && picked.size > maxSourceBytes) return setFailed(labels.tooLarge(Math.round((maxSourceBytes / 1048576) * 10) / 10))
          setFailed(null)
          setFile(picked)
        }}
      />
      <ImageCropDialog {...cropProps} file={file} cropShape="round" onClose={() => setFile(null)} onError={setFailed} onCropped={(f) => run(() => onUpload(f))} />
    </div>
  )
}
