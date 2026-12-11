import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CheckboxList } from '../src/checkbox-list'
import { Heading } from '../src/heading'
import { TileGroup } from '../src/tile-group'

describe('group error messages', () => {
  it('CheckboxList links its error to the group', () => {
    render(<CheckboxList aria-label="Sessions" options={[{ value: 'a', label: 'A' }]} value={[]} onValueChange={() => {}} error="Pick one" />)
    const group = screen.getByRole('group', { name: 'Sessions' })
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(group.getAttribute('aria-describedby')!)).toHaveTextContent('Pick one')
  })

  it('TileGroup links its error to the radio group', () => {
    render(<TileGroup aria-label="Track" options={[{ value: 'defi', title: 'DeFi' }]} error="Choose a track" />)
    const group = screen.getByRole('radiogroup', { name: 'Track' })
    expect(document.getElementById(group.getAttribute('aria-describedby')!)).toHaveTextContent('Choose a track')
  })
})

describe('Heading full stop', () => {
  it('adds the red stop, but not after a question mark', () => {
    const { container } = render(
      <>
        <Heading>Members</Heading>
        <Heading>Remove Lena?</Heading>
      </>,
    )
    const [a, b] = container.querySelectorAll('h2')
    expect(a!.textContent).toBe('Members.')
    expect(b!.textContent).toBe('Remove Lena?')
  })
})
