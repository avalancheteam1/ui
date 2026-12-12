import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CodeBlock, InlineCode } from '../src/code-block'

describe('CodeBlock and InlineCode', () => {
  it('CodeBlock is a labelled, focusable, untranslated region with a copy button', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<CodeBlock code="pnpm add x" label="Install command" className="extra" />)
    const region = screen.getByRole('region', { name: 'Install command' })
    expect(region).toHaveAttribute('translate', 'no')
    expect(region).toHaveAttribute('dir', 'ltr')
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveClass('extra')
    await userEvent.click(screen.getByRole('button', { name: 'Install command' }))
    expect(writeText).toHaveBeenCalledWith('pnpm add x')
  })
  it('CodeBlock without copyable has no button, with the default label otherwise', () => {
    const { rerender } = render(<CodeBlock code="x" copyable={false} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    rerender(<CodeBlock code="x" />)
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument()
  })
  it('InlineCode is plain by default and gets a copy button with copyable', () => {
    const { rerender } = render(<InlineCode>abc</InlineCode>)
    expect(screen.getByText('abc')).toHaveAttribute('translate', 'no')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    rerender(<InlineCode copyable>abc</InlineCode>)
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument()
  })
})
