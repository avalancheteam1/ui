import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from '../src/avatar'

describe('Avatar', () => {
  it('is round by default and shows initials', () => {
    render(<Avatar name="Ada Lovelace" />)
    const avatar = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(avatar).toHaveClass('rounded-full')
    expect(avatar).toHaveTextContent('AL')
  })

  it('shape="square" uses a themed corner radius that grows with the size, never rounded-full', () => {
    const { rerender } = render(<Avatar name="Lumen Labs" shape="square" size="xs" />)
    expect(screen.getByRole('img')).toHaveClass('rounded-chip')
    expect(screen.getByRole('img')).not.toHaveClass('rounded-full')
    rerender(<Avatar name="Lumen Labs" shape="square" size="md" />)
    expect(screen.getByRole('img')).toHaveClass('rounded-control')
    rerender(<Avatar name="Lumen Labs" shape="square" size="xl" />)
    expect(screen.getByRole('img')).toHaveClass('rounded-card')
  })

  it('keeps the className override on a square avatar', () => {
    render(<Avatar name="Lumen Labs" shape="square" className="rounded-none" />)
    expect(screen.getByRole('img')).toHaveClass('rounded-none')
    expect(screen.getByRole('img')).not.toHaveClass('rounded-control')
  })
})
