import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ModalFooter } from '../src/modal-footer'

describe('ModalFooter tone', () => {
  it.each(['success', 'warning'] as const)('styles confirm for %s', (tone) => {
    render(<ModalFooter confirmLabel="Go" tone={tone} />)
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain(`bg-tone-${tone}`)
  })
})
