import { useState } from 'react'
import { AvatarUpload } from '@avalancheteam1/ui/avatar-upload'

export const meta = { group: 'Forms', name: 'AvatarUpload', description: 'Avatar with Change: pick, crop round, upload. Needs the optional peer react-easy-crop.' }

export function AvatarUploadExample() {
  const [src, setSrc] = useState<string | undefined>()
  return (
    <AvatarUpload
      name="Ada Lovelace"
      src={src}
      onUpload={async (blob) => setSrc(URL.createObjectURL(blob))}
      onRemove={async () => setSrc(undefined)}
    />
  )
}
