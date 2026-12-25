'use client'

import { Upload } from 'lucide-react'
import { useRef, useState, type ComponentProps } from 'react'
import { cn } from './utils'
import { useLabels, type LabelsOf } from './labels'
import { Spinner } from './spinner'

const sizes = {
  sm: 'size-8 text-xs rounded-control',
  md: 'size-12 text-base rounded-control',
  lg: 'size-20 text-xl rounded-card',
  xl: 'size-32 text-3xl rounded-card',
}

export interface ImageTileProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'imageTile'>
  /** Image URL. Missing or failing to load shows the first letter of `name`. */
  src?: string | null
  name: string
  size?: keyof typeof sizes
  /** `cover` (default) crops the image to fill the tile; `contain` shows all of it, for a logo, on the tile's background. */
  fit?: 'cover' | 'contain'
  /** Shows an upload button over the tile; receives the picked image file. */
  onUpload?: (file: File) => void
  /** Dims the tile and shows a spinner (announced as loading) while an upload runs; the upload button is disabled. */
  busy?: boolean
  /**
   * @deprecated Use `labels.upload`.
   */
  uploadLabel?: string
}

/** Square image with an initial-letter fallback and an optional upload overlay. Use `Avatar` for round people images. */
export function ImageTile({ src, name, size = 'md', fit = 'cover', onUpload, busy = false, uploadLabel, labels: labelOverrides, className, ...props }: ImageTileProps) {
  const upload = useLabels('imageTile', labelOverrides, { upload: uploadLabel }).upload
  const [failed, setFailed] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const showImage = src && failed !== src
  return (
    <div
      {...props}
      aria-busy={busy || undefined}
      className={cn(
        'group relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-surface-hover align-middle font-medium text-fg-strong select-none',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt={name} onError={() => setFailed(src)} className={cn('size-full', fit === 'contain' ? 'object-contain p-1' : 'object-cover')} />
      ) : (
        <span role="img" aria-label={name} translate="no">
          {Array.from(name.trim())[0]?.toUpperCase()}
        </span>
      )}
      {onUpload && (
        <>
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) onUpload(file)
            }}
          />
          <button
            type="button"
            aria-label={upload}
            disabled={busy}
            onClick={() => input.current?.click()}
            className="absolute inset-0 flex cursor-pointer items-center justify-center bg-fg-strong/60 text-background opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none pointer-coarse:items-end pointer-coarse:justify-end pointer-coarse:bg-transparent pointer-coarse:opacity-100"
          >
            {/* Touch has no hover: a small mark in the corner instead of the overlay, so the image stays visible. */}
            <span className="flex size-1/3 items-center justify-center pointer-coarse:min-h-4 pointer-coarse:min-w-4 pointer-coarse:rounded-ss-chip pointer-coarse:bg-fg-strong/60 pointer-coarse:p-0.5">
              <Upload aria-hidden="true" className="size-full" />
            </span>
          </button>
        </>
      )}
      {busy && (
        <span className="absolute inset-0 flex items-center justify-center bg-fg-strong/60">
          <Spinner size={size === 'sm' ? 'sm' : 'md'} className="text-background" />
        </span>
      )}
    </div>
  )
}
