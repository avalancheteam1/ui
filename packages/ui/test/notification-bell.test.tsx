import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { NotificationBell } from '../src/notification-bell'

const items = [
  { id: '1', title: 'Paid', at: new Date(), read: false, href: '/p' },
  { id: '2', title: 'Seen', at: new Date(), read: true },
]

it('shows unread count, marks all read and selects items', async () => {
  const user = userEvent.setup()
  const onMarkAllRead = vi.fn()
  const onSelect = vi.fn()
  render(<NotificationBell items={items} onMarkAllRead={onMarkAllRead} onSelect={onSelect} renderLink={(i) => <a href={i.href} />} />)
  await user.click(screen.getByRole('button', { name: 'Notifications (1)' }))
  expect(screen.getByRole('link', { name: /Paid/ })).toHaveAttribute('href', '/p')
  await user.click(screen.getByRole('link', { name: /Paid/ }))
  expect(onSelect).toHaveBeenCalledWith(items[0])
  await user.click(screen.getByRole('button', { name: 'Mark all as read' }))
  expect(onMarkAllRead).toHaveBeenCalled()
})

it('shows the empty state', async () => {
  const user = userEvent.setup()
  render(<NotificationBell items={[]} />)
  await user.click(screen.getByRole('button', { name: 'Notifications' }))
  expect(screen.getByText('You are all caught up')).toBeInTheDocument()
})
