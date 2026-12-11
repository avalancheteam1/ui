import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ColorPicker, normalizeHex } from '../src/color-picker'

function Harness({ onChange }: { onChange: (v: string) => void }) {
  const [v, setV] = useState('#3b82f6')
  return <ColorPicker value={v} onValueChange={(n) => (setV(n), onChange(n))} />
}

describe('ColorPicker', () => {
  it('normalises hex', () => {
    expect(normalizeHex('ABC')).toBe('#aabbcc')
    expect(normalizeHex('#E6212F')).toBe('#e6212f')
    expect(normalizeHex('#12')).toBeNull()
  })

  it('picks a swatch and accepts only valid hex typed', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: '#22c55e' }))
    expect(onChange).toHaveBeenLastCalledWith('#22c55e')
    expect(screen.getByRole('button', { name: '#22c55e' })).toHaveAttribute('aria-pressed', 'true')
    const input = screen.getByRole('textbox', { name: 'Hex colour' })
    await user.clear(input)
    await user.type(input, '#F0')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await user.type(input, 'A')
    expect(onChange).toHaveBeenLastCalledWith('#ff00aa')
  })
})
