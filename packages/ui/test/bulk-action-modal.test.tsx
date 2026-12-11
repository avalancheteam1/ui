import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BulkActionModal } from '../src/bulk-action-modal'

describe('BulkActionModal', () => {
  it('pluralises the summary', async () => {
    const { rerender } = render(<BulkActionModal defaultOpen title="Assign" count={1} noun="link" onApply={() => {}} />)
    expect(await screen.findByText(/selected link\.$/)).toBeInTheDocument()
    rerender(<BulkActionModal defaultOpen title="Assign" count={3} noun="link" onApply={() => {}} />)
    expect(await screen.findByText(/selected links\.$/)).toBeInTheDocument()
  })

  it('closes once onApply resolves', async () => {
    const user = userEvent.setup()
    let resolve!: () => void
    const onApply = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<BulkActionModal defaultOpen title="Assign" count={2} onApply={onApply} />)
    await user.click(await screen.findByRole('button', { name: 'Apply' }))
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    resolve()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(onApply).toHaveBeenCalledTimes(1)
  })

  it('stays open with an error when onApply rejects', async () => {
    const user = userEvent.setup()
    const boom = new Error('boom')
    const onError = vi.fn()
    render(<BulkActionModal defaultOpen title="Assign" count={2} onApply={() => Promise.reject(boom)} onError={onError} />)
    await user.click(await screen.findByRole('button', { name: 'Apply' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not apply')
    expect(onError).toHaveBeenCalledWith(boom)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
