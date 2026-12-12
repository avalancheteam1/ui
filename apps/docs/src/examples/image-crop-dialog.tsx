import { useMemo, useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { ImageCropDialog } from '@avalancheteam1/ui/image-crop-dialog'

export const meta = {
  group: 'Overlays',
  name: 'ImageCropDialog',
  description:
    'Crop, zoom and re-encode a picked image inside a Dialog. The dialog owns the object URL; onCropped can be async (confirm button shows a spinner). Needs the optional peer react-easy-crop.',
}

// A generated sample so the demo works without a file picker.
function sampleFile(name: string) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
    '<rect width="800" height="600" fill="midnightblue"/><circle cx="260" cy="230" r="130" fill="tomato"/>' +
    '<rect x="420" y="250" width="260" height="260" fill="gold"/></svg>'
  return new File([svg], name, { type: 'image/svg+xml' })
}

function useDemo(fileName: string) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const file = useMemo(() => sampleFile(fileName), [fileName])
  return { open, setOpen, result, setResult, error, setError, file }
}

function Result({ result, error }: { result: string | null; error: string | null }) {
  return (
    <>
      {result && (
        <p role="status" className="text-sm text-fg-muted">
          {result}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-tone-danger">
          {error}
        </p>
      )}
    </>
  )
}

export function AvatarExample() {
  const d = useDemo('avatar.svg')
  return (
    <div className="flex flex-col items-start gap-3">
      <Button onClick={() => d.setOpen(true)}>Crop avatar</Button>
      <ImageCropDialog
        open={d.open}
        file={d.file}
        onClose={() => d.setOpen(false)}
        onCropped={(f) => d.setResult(`Got ${f.name}, ${f.type}, ${f.size} bytes.`)}
        onError={d.setError}
      />
      <Result result={d.result} error={d.error} />
    </div>
  )
}

export function BannerExample() {
  const d = useDemo('banner.svg')
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" onClick={() => d.setOpen(true)}>
        Crop banner (16:9)
      </Button>
      <ImageCropDialog
        open={d.open}
        file={d.file}
        onClose={() => d.setOpen(false)}
        onCropped={(f) => d.setResult(`Got ${f.name}, ${f.size} bytes.`)}
        onError={d.setError}
        aspect={16 / 9}
        cropShape="rect"
        outputType="image/webp"
        outputFileName="banner.webp"
        title="Crop banner"
        labels={{ confirm: "Use banner" }}
      />
      <Result result={d.result} error={d.error} />
    </div>
  )
}

// Slow async save: the confirm button shows a spinner and the dialog cannot be dismissed meanwhile.
export function SavingExample() {
  const d = useDemo('saving.svg')
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" onClick={() => d.setOpen(true)}>
        Slow upload
      </Button>
      <ImageCropDialog
        open={d.open}
        file={d.file}
        onClose={() => d.setOpen(false)}
        onCropped={async () => {
          await new Promise((resolve) => setTimeout(resolve, 2000))
          d.setResult('Uploaded.')
        }}
        onError={d.setError}
      />
      <Result result={d.result} error={d.error} />
    </div>
  )
}

// A file that is not an image: the dialog closes and reports through onError.
export function ErrorExample() {
  const d = useDemo('broken.png')
  const broken = useMemo(() => new File(['not an image'], 'broken.png', { type: 'image/png' }), [])
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" onClick={() => (d.setError(null), d.setOpen(true))}>
        Open a broken file
      </Button>
      <ImageCropDialog open={d.open} file={broken} onClose={() => d.setOpen(false)} onCropped={() => {}} onError={d.setError} />
      <Result result={d.result} error={d.error} />
    </div>
  )
}
