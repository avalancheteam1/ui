import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommandPalette } from '../src/command-palette'

const make = () => {
  const a = vi.fn()
  const b = vi.fn()
  const items = [
    { id: 'a', label: 'New project', group: 'Create', onSelect: a },
    { id: 'b', label: 'Open settings', group: 'Go to', keywords: ['preferences'], onSelect: b },
  ]
  return { a, b, items }
}

describe('CommandPalette', () => {
  it('opens with Ctrl+K, filters by keyword, runs with Enter and closes', async () => {
    const user = userEvent.setup()
    const { b, items } = make()
    render(<CommandPalette items={items} />)
    await user.keyboard('{Control>}k{/Control}')
    const input = await screen.findByRole('combobox')
    await user.type(input, 'prefer')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')
    expect(b).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('moves with arrow keys and shows the empty state', async () => {
    const user = userEvent.setup()
    const { a, b, items } = make()
    render(<CommandPalette open items={items} />)
    const input = await screen.findByRole('combobox')
    await user.keyboard('{ArrowDown}')
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Open settings' }).id)
    await user.type(input, 'zzz')
    expect(screen.getByText('No results found.')).toBeVisible()
    expect(a).not.toHaveBeenCalled()
    expect(b).not.toHaveBeenCalled()
  })
})

it('Enter during IME composition does not run the command', () => {
  const { a, items } = make()
  render(<CommandPalette open items={items} />)
  const input = screen.getByRole('combobox')
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
  expect(a).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(a).toHaveBeenCalledOnce()
})

it('href items are links: plain click runs onSelect, Ctrl+click and Ctrl+Enter leave it to a new tab', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  render(<CommandPalette open items={[{ id: 'a', label: 'Alpha', href: '/alpha', onSelect }]} />)
  const option = await screen.findByRole('option', { name: 'Alpha' })
  expect(option).toHaveAttribute('href', '/alpha')

  await user.keyboard('{Control>}')
  await user.click(option)
  await user.keyboard('{/Control}')
  expect(onSelect).not.toHaveBeenCalled()

  // Focus stayed in the search field, so Ctrl+Enter still reaches the palette.
  await user.keyboard('{Control>}{Enter}{/Control}')
  expect(open).toHaveBeenCalledWith('/alpha', '_blank', 'noopener')
  expect(onSelect).not.toHaveBeenCalled()

  await user.click(option)
  expect(onSelect).toHaveBeenCalledOnce()
  open.mockRestore()
})
