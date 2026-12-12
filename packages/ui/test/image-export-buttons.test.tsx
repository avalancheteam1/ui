import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { ImageExportButtons } from '../src/image-export-buttons'

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="5"></svg>'
const pngBlob = new Blob(['png'], { type: 'image/png' })

/** jsdom renders no images or canvases: fake a loading Image and a canvas that yields `pngBlob` (or null to fail). */
function mockRaster(blob: Blob | null | 'throw' = pngBlob) {
  class FakeImage {
    onload: (() => void) | null = null
    onerror: (() => void) | null = null
    naturalWidth = 10
    naturalHeight = 5
    set src(_: string) {
      queueMicrotask(() => this.onload?.())
    }
  }
  vi.stubGlobal('Image', FakeImage)
  const canvases: HTMLCanvasElement[] = []
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    const el = create(tag)
    if (tag === 'canvas') {
      const canvas = el as HTMLCanvasElement
      canvas.getContext = (() => ({ drawImage: vi.fn() })) as never
      canvas.toBlob = (cb: BlobCallback) => {
        // A tainted canvas throws a SecurityError instead of calling back.
        if (blob === 'throw') throw new DOMException('Tainted canvas', 'SecurityError')
        cb(blob)
      }
      canvases.push(canvas)
    }
    return el
  }) as typeof document.createElement)
  return canvases
}

let clicks: string[]
beforeEach(() => {
  clicks = []
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicks.push(this.download)
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function setClipboard(write?: (items: unknown[]) => Promise<void>, withItem = true) {
  Object.defineProperty(navigator, 'clipboard', { value: write ? { write } : undefined, configurable: true })
  if (withItem) vi.stubGlobal('ClipboardItem', class { constructor(public data: Record<string, Promise<Blob>>) {} })
  else vi.stubGlobal('ClipboardItem', undefined)
}

const setup = (props: Partial<Parameters<typeof ImageExportButtons>[0]> = {}) =>
  render(<ImageExportButtons svg={svg} filename="chart" pngWidth={200} {...props} />)

describe('ImageExportButtons', () => {
  it('shows the PNG error when the canvas throws, instead of spinning forever', async () => {
    mockRaster('throw')
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Download PNG' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('PNG')
    expect(screen.getByRole('button', { name: 'Download PNG' })).not.toHaveAttribute('aria-busy', 'true')
  })

  it('disables the other actions while one runs', async () => {
    mockRaster()
    let finish!: () => void
    setClipboard(() => new Promise<void>((r) => (finish = r)))
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Copy image' }))
    expect(screen.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Download SVG' })).toBeDisabled()
    await act(async () => finish())
    expect(screen.getByRole('button', { name: 'Download PNG' })).toBeEnabled()
  })

  it('merges className and spreads props on the wrapper', () => {
    const { container } = setup({ className: 'extra', id: 'w' })
    expect(container.firstChild).toHaveClass('extra')
    expect(container.firstChild).toHaveAttribute('id', 'w')
  })

  it('downloads the SVG as a blob and revokes the object URL', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Download SVG' }))
    expect(clicks).toEqual(['chart.svg'])
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0]![0] as Blob
    expect(blob.type).toBe('image/svg+xml')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x')
  })

  it('downloads a PNG rasterised at pngWidth, keeping the aspect ratio', async () => {
    const canvases = mockRaster()
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Download PNG' }))
    await vi.waitFor(() => expect(clicks).toEqual(['chart.png']))
    expect(canvases[0]).toMatchObject({ width: 200, height: 100 })
    expect(vi.mocked(URL.createObjectURL).mock.calls[0]![0]).toBe(pngBlob)
    expect(URL.revokeObjectURL).toHaveBeenCalled()
  })

  it('shows an announced error when the PNG cannot be created', async () => {
    mockRaster(null)
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Download PNG' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not create the PNG')
    expect(clicks).toEqual([])
  })

  it('copies a PNG ClipboardItem, shows and announces "copied", then resets', async () => {
    mockRaster()
    const write = vi.fn((_items: unknown[]) => Promise.resolve())
    setClipboard(write)
    setup()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      await userEvent.click(screen.getByRole('button', { name: 'Copy image' }))
      await screen.findByRole('button', { name: 'Image copied' })
      expect(screen.getByRole('status')).toHaveTextContent('Image copied')
      const item = write.mock.calls[0]![0][0] as { data: Record<string, Promise<Blob>> }
      await expect(item.data['image/png']).resolves.toBe(pngBlob)
      await act(() => vi.advanceTimersByTimeAsync(2000))
      expect(screen.getByRole('button', { name: 'Copy image' })).toBeInTheDocument()
      expect(screen.getByRole('status')).toBeEmptyDOMElement()
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows an announced error when the browser blocks the copy', async () => {
    mockRaster()
    setClipboard(() => Promise.reject(new DOMException('denied', 'NotAllowedError')))
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Copy image' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not copy the image')
    expect(screen.getByRole('button', { name: 'Copy image' })).toBeEnabled()
  })

  it('shows an announced error when ClipboardItem is missing', async () => {
    setClipboard(vi.fn(), false)
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Copy image' }))
    expect(screen.getByRole('alert')).toHaveTextContent('This browser cannot copy images')
  })

  it('disables every action when disabled or the SVG is empty', () => {
    const { rerender } = setup({ disabled: true })
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled()
    rerender(<ImageExportButtons svg="" filename="chart" pngWidth={200} />)
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled()
  })

  it('takes strings from the provider and the labels prop', () => {
    render(
      <LabelsProvider labels={{ imageExportButtons: { downloadSvg: 'SVG herunterladen' } }}>
        <ImageExportButtons svg={svg} filename="c" pngWidth={1} labels={{ copy: 'Bild kopieren' }} />
      </LabelsProvider>,
    )
    expect(screen.getByRole('button', { name: 'SVG herunterladen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bild kopieren' })).toBeInTheDocument()
  })
})
