'use client'

import { Upload, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { useFieldControlProps } from './field'
import { Button, type ButtonProps } from './button'
import { IconButton } from './icon-button'
import { useControlled } from './internal/use-controlled'
import { useLabels } from './labels'
import { cn } from './utils'

/** A file that is already on the server, or on its way there. */
export interface FileUploadItem {
  id: string
  name: string
  size?: number
  /** Makes the name a link (a download or preview). */
  href?: string
  /** 0 to 100 while it uploads (shows a progress bar); leave out when done. */
  progress?: number
  /** Shown in red under the name when its upload failed. */
  error?: string
}

export type FileRejection = { file: File; reason: 'type' | 'size' | 'count' }

export interface FileUploadProps {
  accept?: string
  multiple?: boolean
  maxBytes?: number
  maxFiles?: number
  value?: File[]
  defaultValue?: File[]
  onValueChange?: (files: File[]) => void
  onReject?: (rejections: FileRejection[]) => void
  disabled?: boolean
  invalid?: boolean
  name?: string
  'aria-label'?: string
  className?: string
  /** `dropzone` (default): a drop area with the file list. `button`: one Button that opens the file dialog, for actions such as "Import CSV". */
  variant?: 'dropzone' | 'button'
  /** `button` mode: shows a spinner on the trigger, sets `aria-busy` and disables it, e.g. while the picked CSV uploads. */
  loading?: boolean
  /** Look of the trigger in `button` mode (`outline`, `md` by default). */
  buttonProps?: Pick<ButtonProps, 'variant' | 'size'>
  /** List the chosen files below. Default: yes for `dropzone`, no for `button` (the app usually consumes the file at once). */
  showFiles?: boolean
  /** Files that are already uploaded or uploading, listed above the picked ones with a link, a progress bar or an error each. */
  uploads?: FileUploadItem[]
  /** Called with the item when its remove button is pressed; without it the list has no remove buttons. */
  onRemoveUpload?: (item: FileUploadItem) => void
  labels?: Partial<{
    uploading: (name: string) => string
    prompt: string
    hint: string
    remove: (name: string) => string
    rejected: (file: string, reason: FileRejection['reason']) => string
  }>
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  const units = ['KB', 'MB', 'GB']
  let i = -1
  do {
    n /= 1024
    i++
  } while (n >= 1024 && i < units.length - 1)
  return `${n.toFixed(n < 10 ? 1 : 0)} ${units[i]}`
}

// accept is a comma list of `.ext`, `type/*` or `type/sub`.
function matchesAccept(file: File, accept?: string) {
  if (!accept) return true
  return accept.split(',').some((raw) => {
    const t = raw.trim().toLowerCase()
    if (t.startsWith('.')) return file.name.toLowerCase().endsWith(t)
    if (t.endsWith('/*')) return file.type.toLowerCase().startsWith(t.slice(0, -1))
    return file.type.toLowerCase() === t
  })
}

/** Dropzone on a real `<input type="file">`: the input stays focusable, the drop area is its label. Inside a Field it is labelled and wired automatically. */
export function FileUpload({
  accept,
  multiple,
  maxBytes,
  maxFiles,
  value,
  defaultValue,
  onValueChange,
  onReject,
  invalid,
  className,
  variant = 'dropzone',
  buttonProps,
  loading,
  showFiles,
  uploads,
  onRemoveUpload,
  labels: labelOverrides,
  ...props
}: FileUploadProps) {
  const labels = useLabels('fileUpload', labelOverrides)
  const f = useFieldControlProps({ ...props, 'aria-invalid': invalid || undefined } as {
    id?: string
    name?: string
    disabled?: boolean
    required?: boolean
    'aria-label'?: string
    'aria-describedby'?: string
    'aria-invalid'?: boolean
  })
  const autoId = useId()
  const id = f.id ?? autoId
  const [files, setFiles] = useControlled(value, defaultValue ?? [], onValueChange)
  const [rejections, setRejections] = useState<FileRejection[]>([])
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  // Keep the native input in step with `files` (also when a controlled parent changes them) so a surrounding <form> submits what is shown.
  useEffect(() => {
    if (!input.current || typeof DataTransfer === 'undefined') return
    const dt = new DataTransfer()
    files.forEach((x) => dt.items.add(x))
    input.current.files = dt.files
  }, [files, rejections]) // rejections: a rejected pick leaves `files` unchanged but the browser already set the input

  function add(incoming: File[]) {
    const next = multiple ? [...files] : []
    const rejected: FileRejection[] = []
    for (const file of multiple ? incoming : incoming.slice(0, 1)) {
      if (!matchesAccept(file, accept)) rejected.push({ file, reason: 'type' })
      else if (maxBytes !== undefined && file.size > maxBytes) rejected.push({ file, reason: 'size' })
      else if (maxFiles !== undefined && next.length >= maxFiles) rejected.push({ file, reason: 'count' })
      else next.push(file)
    }
    setRejections(rejected)
    if (rejected.length) onReject?.(rejected)
    // Single mode: keep the current file when nothing valid replaces it.
    const result = !multiple && next.length === 0 ? files : next
    setFiles(result)
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    add(Array.from(e.target.files ?? []))
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    if (!f.disabled) add(Array.from(e.dataTransfer.files))
  }

  function remove(file: File) {
    const next = files.filter((x) => x !== file)
    setFiles(next)
    setRejections([])
  }

  const asButton = variant === 'button'
  const listFiles = showFiles ?? !asButton
  const hiddenInput = (
    <input
      ref={input}
      id={id}
      type="file"
      className={asButton ? 'hidden' : 'sr-only'}
      accept={accept}
      multiple={multiple}
      name={f.name}
      disabled={f.disabled}
      required={f.required && files.length === 0}
      aria-describedby={f['aria-describedby']}
      aria-invalid={f['aria-invalid']}
      onChange={onChange}
    />
  )

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {asButton ? (
        <div className="flex">
          <Button
            variant={buttonProps?.variant ?? 'secondary'}
            size={buttonProps?.size}
            disabled={f.disabled}
            loading={loading}
            aria-invalid={f['aria-invalid']}
            aria-describedby={f['aria-describedby']}
            onClick={() => input.current?.click()}
          >
            {!loading && <Upload aria-hidden="true" className="size-4" />}
            {f['aria-label'] ?? labels.prompt}
          </Button>
          {hiddenInput}
        </div>
      ) : (
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault()
          if (!f.disabled) setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-1 rounded-control border border-dashed border-input bg-surface-2 px-4 py-6 text-center text-sm text-fg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
          over && 'border-solid border-accent bg-surface-hover',
          f['aria-invalid'] && 'border-tone-danger',
          f.disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <Upload aria-hidden="true" className="size-5 text-fg-muted" />
        <span className="font-medium text-fg-strong">{f['aria-label'] ?? labels.prompt}</span>
        <span className="text-fg-muted">{labels.hint}</span>
        {hiddenInput}
      </label>
      )}
      {uploads && uploads.length > 0 && (
        <ul className="flex flex-col gap-1">
          {uploads.map((item) => (
            <li key={item.id} className="flex flex-col gap-1 rounded-control border border-input px-3 py-1.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                {item.href ? (
                  <a href={item.href} className="min-w-0 truncate text-fg-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                    {item.name}
                  </a>
                ) : (
                  <span className="min-w-0 truncate text-fg-strong">{item.name}</span>
                )}
                {item.size !== undefined && <span className="shrink-0 text-fg-muted tabular-nums">{formatBytes(item.size)}</span>}
                {onRemoveUpload && (
                  <IconButton size="xs" variant="ghost" aria-label={labels.remove(item.name)} disabled={f.disabled} onClick={() => onRemoveUpload(item)}>
                    <X aria-hidden="true" />
                  </IconButton>
                )}
              </div>
              {item.progress !== undefined && (
                <progress value={Math.min(100, Math.max(0, item.progress))} max={100} aria-label={labels.uploading(item.name)} className="h-1.5 w-full overflow-hidden rounded-pill accent-[var(--t1-accent)] motion-reduce:transition-none" />
              )}
              {item.error && (
                <p role="alert" className="text-xs text-tone-danger">
                  {item.error}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {listFiles && files.length > 0 && (
        <ul className="flex flex-col gap-1">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center justify-between gap-2 rounded-control border border-input px-3 py-1.5 text-sm">
              <span className="min-w-0 truncate text-fg-strong">{file.name}</span>
              <span className="shrink-0 text-fg-muted tabular-nums">{formatBytes(file.size)}</span>
              <IconButton
                size="xs"
                variant="ghost"
                aria-label={labels.remove(file.name)}
                disabled={f.disabled}
                onClick={() => remove(file)}
              >
                <X aria-hidden="true" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      {rejections.length > 0 && (
        <div role="alert" className="flex flex-col text-sm text-tone-danger">
          {rejections.map((r, i) => (
            <p key={i}>{labels.rejected(r.file.name, r.reason)}</p>
          ))}
        </div>
      )}
    </div>
  )
}
