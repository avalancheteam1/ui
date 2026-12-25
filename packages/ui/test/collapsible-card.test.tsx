import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CollapsibleCard } from '../src/collapsible-card'

describe('CollapsibleCard', () => {
  it('toggles with the keyboard from a button in a heading; actions are separate', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    const { container } = render(<CollapsibleCard title="Week 1" headingLevel="h2" className="extra" actions={<button onClick={onDelete}>Delete</button>}>body</CollapsibleCard>)
    const header = screen.getByRole('button', { name: 'Week 1' })
    expect(container.firstElementChild).toHaveClass('extra', 'rounded-card')
    expect(screen.getByRole('heading', { level: 2, name: 'Week 1' })).toContainElement(header)
    expect(header).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalled()
    expect(screen.getByText('body')).toBeInTheDocument()
    header.focus()
    await user.keyboard('{Enter}')
    expect(header).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('body')).not.toBeInTheDocument()
  })

  it('works controlled', async () => {
    const onOpenChange = vi.fn()
    render(<CollapsibleCard title="Week 1" open={false} onOpenChange={onOpenChange}>body</CollapsibleCard>)
    await userEvent.click(screen.getByRole('button', { name: 'Week 1' }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByText('body')).not.toBeInTheDocument()
  })

  it('keepMounted keeps field values while closed', async () => {
    const user = userEvent.setup()
    render(<CollapsibleCard title="Week 1" keepMounted><input aria-label="Name" /></CollapsibleCard>)
    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.click(screen.getByRole('button', { name: 'Week 1' }))
    await user.click(screen.getByRole('button', { name: 'Week 1' }))
    expect(screen.getByLabelText('Name')).toHaveValue('Ada')
  })
})
