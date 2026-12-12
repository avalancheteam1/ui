import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Poll } from '../src/poll'

const options = [
  { id: 'a', label: 'Yes', votes: 3 },
  { id: 'b', label: 'No', votes: 1 },
]

describe('Poll', () => {
  it('single choice: radios in a named group, with share, votes and total', async () => {
    const onValueChange = vi.fn()
    render(<Poll legend="Ship it?" options={options} onValueChange={onValueChange} className="extra" />)
    const group = screen.getByRole('group', { name: 'Ship it?' })
    expect(group).toHaveClass('extra')
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('4 votes in total')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /No/ }))
    expect(onValueChange).toHaveBeenCalledWith('b')
  })
  it('multiple choice: checkboxes toggle ids in a controlled value', async () => {
    const onValueChange = vi.fn()
    render(<Poll multiple legend="Pick" options={options} value={['a']} onValueChange={onValueChange} />)
    expect(screen.getByRole('checkbox', { name: /Yes/ })).toBeChecked()
    await userEvent.click(screen.getByRole('checkbox', { name: /No/ }))
    expect(onValueChange).toHaveBeenCalledWith(['a', 'b'])
    await userEvent.click(screen.getByRole('checkbox', { name: /Yes/ }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })
  it('showResults={false} hides counts; bad vote counts are 0; the choice submits under name', () => {
    const { container } = render(<Poll legend="Q" name="vote" showResults={false} defaultValue="a" options={[{ id: 'a', label: 'A', votes: NaN }, { id: 'b', label: 'B', votes: -2 }]} />)
    expect(screen.queryByText(/vote/)).not.toBeInTheDocument()
    expect(container.querySelector('input[name="vote"]:checked')).toHaveAttribute('value', 'a')
  })
  it('zero total shows 0% instead of NaN', () => {
    render(<Poll legend="Q" options={[{ id: 'a', label: 'A' }]} />)
    expect(screen.getByText('0%')).toBeInTheDocument()
  })
})
