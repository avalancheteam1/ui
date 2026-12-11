import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { GroupedSelect } from '../src/grouped-select'

const options = [
  { value: 'a', label: 'Alpha', group: 'First', description: 'The first one' },
  { value: 'b', label: 'Beta', group: 'Second' },
]

describe('GroupedSelect', () => {
  it('selects from a grouped list and clears', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<GroupedSelect aria-label="Pick" options={options} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Pick' }))
    expect(await screen.findByText('First')).toBeInTheDocument()
    expect(screen.getByText('The first one')).toBeInTheDocument()
    await user.click(screen.getByRole('option', { name: /Beta/ }))
    expect(onValueChange).toHaveBeenLastCalledWith('b')
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })
})
