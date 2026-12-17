import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommentThread } from '../src/comment-thread'

const comments = [{ id: '1', author: { name: 'Ada' }, body: 'Hello', createdAt: new Date(), canDelete: true }]

describe('CommentThread', () => {
  it('posts a reply with the parent id and deletes after confirming; shows error on reject', async () => {
    const user = userEvent.setup()
    const onReply = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue(undefined)
    const onDelete = vi.fn()
    render(<CommentThread comments={comments} onReply={onReply} onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: 'Reply' }))
    await user.type(screen.getByRole('textbox', { name: 'Write a reply…' }), 'Thanks')
    await user.click(screen.getAllByRole('button', { name: 'Post' })[1]!)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not post')
    await user.click(screen.getAllByRole('button', { name: 'Post' })[1]!)
    await waitFor(() => expect(onReply).toHaveBeenLastCalledWith('1', 'Thanks', { internal: false }))
    await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Write a reply…' })).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith('1'))
  })
})

it('keeps the posted draft read-only until posting finishes', async () => {
  let finish!: () => void
  render(<CommentThread comments={[]} onReply={() => new Promise<void>((resolve) => { finish = resolve })} />)
  const input = screen.getByRole('textbox')
  await userEvent.type(input, 'First')
  await userEvent.click(screen.getByRole('button', { name: 'Post' }))
  await userEvent.type(input, 'Second')
  expect(input).toHaveValue('First')
  await act(async () => finish())
  expect(input).toHaveValue('')
  await userEvent.type(input, 'Second')
  expect(input).toHaveValue('Second')
})

describe('CommentThread badge and closed', () => {
  it('shows a badge after the author and rich body nodes', () => {
    render(<CommentThread comments={[{ id: '1', author: { name: 'Ada' }, badge: <span>Team</span>, body: <strong>Bold</strong>, createdAt: new Date() }]} onReply={vi.fn()} />)
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(screen.getByText('Bold').tagName).toBe('STRONG')
  })

  it('closed hides the composer and reply buttons and says so', () => {
    render(<CommentThread closed comments={comments} onReply={vi.fn()} />)
    expect(screen.getByText('Discussion is closed')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reply' })).not.toBeInTheDocument()
  })
})
