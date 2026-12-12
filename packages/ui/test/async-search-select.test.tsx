import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AsyncSearchSelect } from '../src/async-search-select'

const people = [
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'alan', label: 'Alan Turing' },
  { value: 'grace', label: 'Grace Hopper' },
]
const byQuery = async (q: string) => people.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))

describe('AsyncSearchSelect', () => {
  it('loads the first list on open, then searches by callback after the delay', async () => {
    const load = vi.fn(byQuery)
    const user = userEvent.setup()
    render(<AsyncSearchSelect aria-label="Member" loadOptions={load} searchDelay={10} />)
    await user.click(screen.getByRole('combobox', { name: 'Member' }))
    expect(await screen.findByRole('option', { name: 'Grace Hopper' })).toBeInTheDocument()
    expect(load).toHaveBeenCalledWith('', expect.any(AbortSignal))
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'gra')
    await waitFor(() => expect(load).toHaveBeenLastCalledWith('gra', expect.any(AbortSignal)))
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Ada Lovelace' })).not.toBeInTheDocument())
    expect(screen.getByRole('option', { name: 'Grace Hopper' })).toBeInTheDocument()
  })

  it('shows the loading text while a search runs', async () => {
    let resolve!: (v: typeof people) => void
    const load = vi.fn((q: string) => (q === '' ? Promise.resolve([]) : new Promise<typeof people>((r) => (resolve = r))))
    const user = userEvent.setup()
    render(<AsyncSearchSelect aria-label="Member" loadOptions={load} searchDelay={0} />)
    await user.click(screen.getByRole('combobox', { name: 'Member' }))
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'a')
    expect(await screen.findByText('Searching…')).toBeInTheDocument()
    await act(async () => resolve(people))
    expect(await screen.findByRole('option', { name: 'Ada Lovelace' })).toBeInTheDocument()
  })

  it('drops a response that arrives after a newer search (aborted)', async () => {
    const pending: Record<string, (v: typeof people) => void> = {}
    const signals: AbortSignal[] = []
    const load = (q: string, signal: AbortSignal) => {
      signals.push(signal)
      return new Promise<typeof people>((r) => (pending[q] = r))
    }
    const user = userEvent.setup()
    render(<AsyncSearchSelect aria-label="Member" loadOptions={load} searchDelay={0} />)
    await user.click(screen.getByRole('combobox', { name: 'Member' }))
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'g')
    await waitFor(() => expect(pending.g).toBeDefined())
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'r')
    await waitFor(() => expect(pending.gr).toBeDefined())
    expect(signals.find((s) => s.aborted)).toBeDefined()
    await act(async () => pending.gr!([people[2]!]))
    await act(async () => pending.g!(people)) // late, older response
    expect(await screen.findByRole('option', { name: 'Grace Hopper' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Ada Lovelace' })).not.toBeInTheDocument()
  })

  it('shows an error text when loading fails', async () => {
    const user = userEvent.setup()
    render(<AsyncSearchSelect aria-label="Member" loadOptions={() => Promise.reject(new Error('boom'))} />)
    await user.click(screen.getByRole('combobox', { name: 'Member' }))
    expect(await screen.findByText('Could not load results. Try again.')).toBeInTheDocument()
  })

  it('keeps the chosen option on the trigger when a later search does not return it', async () => {
    const user = userEvent.setup()
    render(<AsyncSearchSelect aria-label="Member" loadOptions={byQuery} searchDelay={0} selectedOption={people[0]} defaultValue="ada" />)
    expect(screen.getByRole('combobox', { name: 'Member' })).toHaveTextContent('Ada Lovelace')
    await user.click(screen.getByRole('combobox', { name: 'Member' }))
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'gra')
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Alan Turing' })).not.toBeInTheDocument())
    await user.keyboard('{Escape}')
    expect(screen.getByRole('combobox', { name: 'Member' })).toHaveTextContent('Ada Lovelace')
  })
})
