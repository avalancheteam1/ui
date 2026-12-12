import { ImageExportButtons } from '@avalancheteam1/ui/image-export-buttons'

export const meta = { group: 'Display', name: 'ImageExportButtons', description: 'Download PNG, download SVG and copy-image actions for a generated SVG.' }

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160">' +
  '<rect width="320" height="160" fill="crimson"/>' +
  '<text x="160" y="96" font-family="sans-serif" font-size="40" fill="white" text-anchor="middle">Team1</text>' +
  '</svg>'

export function BasicExample() {
  return (
    <div className="flex flex-col gap-3">
      <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt="" className="w-40 rounded-card border border-border" />
      <ImageExportButtons svg={svg} filename="team1-badge" pngWidth={1280} />
    </div>
  )
}

export function DisabledExample() {
  return <ImageExportButtons svg={svg} filename="team1-badge" pngWidth={1280} disabled />
}
