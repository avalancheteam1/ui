import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '../src/confirm-dialog'

describe('ConfirmDialog async onConfirm', () => {
  it('ignores a second click while pending, then closes', async () => {
    const user = userEvent.setup()
    let resolve!: () => void
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<ConfirmDialog defaultOpen title="Sure?" confirmLabel="Go" onConfirm={onConfirm} />)
    const go = await screen.findByRole('button', { name: 'Go' })
    await user.click(go)
    await user.click(go)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    resolve()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })

  it('stays open and calls onError when onConfirm rejects', async () => {
    const user = userEvent.setup()
    const boom = new Error('boom')
    const onError = vi.fn()
    render(<ConfirmDialog defaultOpen title="Sure?" confirmLabel="Go" onConfirm={() => Promise.reject(boom)} onError={onError} />)
    await user.click(await screen.findByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onError).toHaveBeenCalledWith(boom))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Go' })).toBeEnabled())
  })

  it('rethrows the rejection when no onError is given, and stays open', async () => {
    const user = userEvent.setup()
    const boom = new Error('boom')
    const seen = vi.fn()
    // Vitest fails the run on unhandled rejections; swap its listeners out for this test.
    const saved = process.listeners('unhandledRejection')
    process.removeAllListeners('unhandledRejection')
    process.on('unhandledRejection', seen)
    try {
      render(<ConfirmDialog defaultOpen title="Sure?" confirmLabel="Go" onConfirm={() => Promise.reject(boom)} />)
      await user.click(await screen.findByRole('button', { name: 'Go' }))
      await waitFor(() => expect(seen).toHaveBeenCalledWith(boom, expect.anything()))
      expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    } finally {
      process.removeListener('unhandledRejection', seen)
      saved.forEach((l) => process.on('unhandledRejection', l))
    }
  })
})

describe('ConfirmDialog tone', () => {
  it('maps success to the success button', async () => {
    render(<ConfirmDialog defaultOpen title="Sure?" confirmLabel="Go" tone="success" onConfirm={() => {}} />)
    expect((await screen.findByRole('button', { name: 'Go' })).className).toContain('bg-tone-success')
  })
})
