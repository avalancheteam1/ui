import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SecretLinkField } from '../src/secret-link-field'

describe('SecretLinkField', () => {
  it('creates a link when none exists', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn().mockResolvedValue(undefined)
    render(<SecretLinkField url={null} onCreate={onCreate} onRegenerate={vi.fn()} onDisable={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Create link' }))
    expect(onCreate).toHaveBeenCalled()
  })

  it('confirms before regenerating and disabling', async () => {
    const user = userEvent.setup()
    const onRegenerate = vi.fn().mockResolvedValue(undefined)
    const onDisable = vi.fn().mockResolvedValue(undefined)
    render(<SecretLinkField url="https://example.com/s/abc" onCreate={vi.fn()} onRegenerate={onRegenerate} onDisable={onDisable} />)
    expect(screen.getByRole('textbox', { name: 'Secret link' })).toHaveValue('https://example.com/s/abc')
    await user.click(screen.getByRole('button', { name: 'Regenerate' }))
    expect(onRegenerate).not.toHaveBeenCalled()
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Regenerate' }))
    await waitFor(() => expect(onRegenerate).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Disable' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Disable' }))
    await waitFor(() => expect(onDisable).toHaveBeenCalledTimes(1))
  })
})
