import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShareDialog } from '../src/share-dialog'

const url = 'https://team1.network/x'

describe('ShareDialog', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('hides native share when navigator.share is missing', async () => {
    render(<ShareDialog defaultOpen url={url} />)
    expect(await screen.findByRole('textbox', { name: 'Link' })).toHaveValue(url)
    expect(screen.queryByRole('button', { name: 'Share…' })).not.toBeInTheDocument()
  })

  it('calls navigator.share with the url', async () => {
    const user = userEvent.setup()
    const share = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, share })
    render(<ShareDialog defaultOpen url={url} shareTitle="Event" />)
    await user.click(await screen.findByRole('button', { name: 'Share…' }))
    expect(share).toHaveBeenCalledWith({ title: 'Event', text: undefined, url })
  })

  it('loads the QR panel on demand, and not at all with qr={false}', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<ShareDialog defaultOpen url={url} />)
    const toggle = await screen.findByRole('button', { name: 'QR code' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(await screen.findByRole('tab', { name: 'Light' })).toBeInTheDocument()
    unmount()
    render(<ShareDialog defaultOpen url={url} qr={false} />)
    await screen.findByRole('textbox', { name: 'Link' })
    expect(screen.queryByRole('button', { name: 'QR code' })).not.toBeInTheDocument()
  })
})
