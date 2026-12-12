/** SVG export helpers: download as SVG or PNG, copy as PNG. Browser-only; call them from event handlers. */

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Rasterise an SVG `width` px wide (keeping its aspect ratio) to a PNG blob. Rejects when the browser cannot render it. */
export function svgToPngBlob(svg: string, width: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      // Inside a try: a tainted canvas throws from drawImage/toBlob, and an uncaught throw here would leave the promise pending.
      try {
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = img.naturalWidth && img.naturalHeight ? Math.round((width * img.naturalHeight) / img.naturalWidth) : width
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Canvas unavailable'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))), 'image/png')
      } catch (error) {
        reject(error)
      }
    }
    img.onerror = () => reject(new Error('Could not render the image'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

/** `filename` includes the extension. */
export function downloadSvg(svg: string, filename: string) {
  downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), filename)
}

/** Rasterise the SVG `width` px wide and download it as PNG. */
export async function downloadPng(svg: string, width: number, filename: string) {
  downloadBlob(await svgToPngBlob(svg, width), filename)
}

/** True when the browser can write images to the clipboard. */
export function canCopyImage(): boolean {
  return typeof ClipboardItem !== 'undefined' && typeof navigator !== 'undefined' && !!navigator.clipboard?.write
}

/**
 * Copy the SVG to the clipboard as PNG. The ClipboardItem gets the blob as a promise, created synchronously in the
 * click, so Safari keeps the user gesture. Rejects when unsupported or blocked.
 */
export function copyPng(svg: string, width: number): Promise<void> {
  if (!canCopyImage()) return Promise.reject(new Error('Image copy is not supported'))
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(svg, width) })])
}
