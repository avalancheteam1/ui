import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TileGroup } from '../src/tile-group'

const options = [
  { value: 'a', title: 'Alpha' },
  { value: 'b', title: 'Beta', description: 'Second' },
  { value: 'c', title: 'Gamma' },
]

describe('TileGroup', () => {
  it('single choice stays a radio group', async () => {
    const onValueChange = vi.fn()
    render(<TileGroup aria-label="Plan" options={options} defaultValue="a" onValueChange={onValueChange} />)
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Beta' }))
    expect(onValueChange).toHaveBeenCalledWith('b')
  })

  it('multiple turns the tiles into checkboxes with a list value', async () => {
    const onValueChange = vi.fn()
    render(<TileGroup multiple aria-label="Topics" options={options} defaultValue={['a']} onValueChange={onValueChange} />)
    expect(screen.getByRole('group', { name: 'Topics' })).toBeInTheDocument()
    const boxes = screen.getAllByRole('checkbox')
    expect(boxes).toHaveLength(3)
    expect(screen.getByRole('checkbox', { name: 'Alpha' })).toBeChecked()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Beta' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['b'])
  })

  it('multiple is controllable, keyboard operable and keeps the tile description', async () => {
    const { rerender } = render(<TileGroup multiple aria-label="Topics" options={options} value={['c']} />)
    expect(screen.getByRole('checkbox', { name: 'Gamma' })).toBeChecked()
    rerender(<TileGroup multiple aria-label="Topics" options={options} value={['b']} />)
    expect(screen.getByRole('checkbox', { name: 'Gamma' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Beta' })).toHaveAccessibleDescription('Second')
    screen.getByRole('checkbox', { name: 'Alpha' }).focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('checkbox', { name: 'Beta' })).toBeChecked() // still controlled
  })

  it('shows the error and links it to the group in multiple mode', () => {
    render(<TileGroup multiple aria-label="Topics" options={options} error="Pick one" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Pick one')
    expect(screen.getByRole('group', { name: 'Topics' })).toHaveAttribute('aria-describedby', screen.getByRole('alert').id)
  })
})
