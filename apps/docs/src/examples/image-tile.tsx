import { ImageTile } from '@avalancheteam1/ui/image-tile'

export const meta = { group: 'Display', name: 'ImageTile', description: 'Square image with an initial-letter fallback and an optional upload overlay.' }

export function SizesExample() {
  return (
    <div className="flex items-end gap-4">
      {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <ImageTile key={size} name="Acme Labs" size={size} />
      ))}
    </div>
  )
}

export function UploadExample() {
  return <ImageTile name="Northwind" size="xl" onUpload={(file) => console.log(file.name)} />
}

export function BusyExample() {
  return <ImageTile name="Acme" size="xl" onUpload={() => {}} busy />
}
