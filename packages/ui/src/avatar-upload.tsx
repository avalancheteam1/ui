'use client'

import { useRef, useState } from 'react'
import { Avatar, type AvatarProps } from './avatar'
import { Button } from './button'
import { ImageCropDialog } from './image-crop-dialog'
import { useLabels, type Team1Labels } from './labels'

export interface AvatarUploadProps extends Pick<AvatarProps, 'src' | 'name' | 'size'> {
  /** Receives the cropped image. Reject to show the error. */
  onUpload: (blob: Blob) => Promise<unknown>
  onRemove?: () => Promise<unknown>
  labels?: Partial<Team1Labels['avatarUpload']>
}


/** Avatar with a Change button: pick an image, crop it round (needs the optional peer `react-easy-crop`), upload. */
export function AvatarUpload({ src, name, size = 'xl', onUpload, onRemove, labels: l }: AvatarUploadProps) {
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
    } catch {
      setFailed(labels.error) // the crop dialog closes so the error below is visible
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar src={src} name={name} size={size} />
      <div className="flex flex-col items-start gap-2">
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" loading={pending} onClick={() => input.current?.click()}>
            {labels.change}
          </Button>
          {onRemove && src && (
            <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(onRemove)}>
              {labels.remove}
            </Button>
          )}
        </div>
        {failed && (
          <p role="alert" className="text-sm text-tone-danger">
            {failed}
          </p>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          setFailed(null)
          setFile(e.target.files?.[0] ?? null)
          e.target.value = ''
        }}
      />
      <ImageCropDialog file={file} cropShape="round" onClose={() => setFile(null)} onError={setFailed} onCropped={(f) => run(() => onUpload(f))} />
    </div>
  )
}
