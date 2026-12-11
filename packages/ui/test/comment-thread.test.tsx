import { render, screen, waitFor, within } from '@testing-library/react'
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
    await waitFor(() => expect(onReply).toHaveBeenLastCalledWith('1', 'Thanks'))
    await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Write a reply…' })).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith('1'))
  })
})
