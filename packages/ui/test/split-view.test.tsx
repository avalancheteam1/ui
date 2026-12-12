import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SplitView } from '../src/split-view'

describe('SplitView', () => {
  it('shows both panes as named regions and toggles the preview', async () => {
    const onOpenChange = vi.fn()
    render(<SplitView className="extra" editor={<p>form</p>} preview={<p>page</p>} onOpenChange={onOpenChange} />)
    expect(screen.getByRole('region', { name: 'Editor' })).toHaveTextContent('form')
    const preview = screen.getByRole('region', { name: 'Preview' })
    expect(preview).toHaveTextContent('page')
    expect(preview.parentElement!.parentElement).toHaveClass('extra')
    const toggle = screen.getByRole('button', { name: 'Hide preview' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAttribute('aria-controls', preview.id)
    await userEvent.click(toggle)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(preview).not.toBeVisible()
    expect(screen.getByRole('button', { name: 'Show preview' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays controlled and starts closed with defaultOpen={false}', async () => {
    const onOpenChange = vi.fn()
    const { unmount } = render(<SplitView open editor="e" preview="p" onOpenChange={onOpenChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Hide preview' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Hide preview' })).toBeInTheDocument()
    unmount()
    render(<SplitView defaultOpen={false} editor="e" preview="p" labels={{ show: 'Vorschau zeigen' }} />)
    expect(screen.getByRole('button', { name: 'Vorschau zeigen' })).toBeInTheDocument()
  })
})
