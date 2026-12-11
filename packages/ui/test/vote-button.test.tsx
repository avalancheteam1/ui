import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { VoteButton } from '../src/vote-button'

it('is a pressed toggle that calls onToggle', async () => {
  const onToggle = vi.fn()
  render(<VoteButton count={3} voted onToggle={onToggle} />)
  const b = screen.getByRole('button', { name: 'Upvote 3' })
  expect(b).toHaveAttribute('aria-pressed', 'true')
  await userEvent.setup().click(b)
  expect(onToggle).toHaveBeenCalledOnce()
})
