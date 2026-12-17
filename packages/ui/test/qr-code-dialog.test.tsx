import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QrCodePanel } from '../src/qr-code-dialog'

describe('QrCodePanel downloads', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('downloads the SVG under the mode-specific name', async () => {
    const names: string[] = []
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() }))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download)
    })
    render(<QrCodePanel value="https://team1.network" filename="invite" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Download SVG' }))
    expect(names).toEqual(['invite-light.svg'])
  })

  it('still shows the legacy downloadError label when the PNG fails', async () => {
    vi.stubGlobal(
      'Image',
      class {
        onerror: (() => void) | null = null
        set src(_: string) {
          queueMicrotask(() => this.onerror?.())
        }
      },
    )
    render(<QrCodePanel value="https://team1.network" filename="invite" labels={{ downloadError: 'PNG kaputt' }} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Download PNG' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('PNG kaputt')
  })

  it('shows an error instead of crashing when the content is too long to encode', () => {
    render(<QrCodePanel value={'x'.repeat(5000)} filename="invite" />)
    expect(screen.getByRole('alert')).toHaveTextContent('too long')
    expect(screen.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
  })
})

describe('QrCodePanel variants', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('shows one tab per variant with its own mode, logo colour and download name', async () => {
    const names: string[] = []
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() }))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download)
    })
    const onVariantChange = vi.fn()
    render(
      <QrCodePanel
        value="https://team1.network"
        filename="invite"
        onVariantChange={onVariantChange}
        variants={[
          { id: 'light', label: 'Light', mode: 'light' },
          { id: 'dark-red', label: 'Dark red', mode: 'dark', logoColor: '#123456' },
        ]}
      />,
    )
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Light', 'Dark red'])
    await userEvent.click(screen.getByRole('tab', { name: 'Dark red' }))
    expect(onVariantChange).toHaveBeenCalledWith('dark-red')
    const svg = decodeURIComponent((await screen.findByRole('img')).getAttribute('src')!)
    expect(svg).toContain('#123456')
    await userEvent.click(screen.getByRole('button', { name: 'Download SVG' }))
    expect(names).toEqual(['invite-dark-red.svg'])
  })
})
