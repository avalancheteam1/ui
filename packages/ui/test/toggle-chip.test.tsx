import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ToggleChip } from '../src/toggle-chip'

describe('ToggleChip as a toggle', () => {
  it('toggles aria-pressed and reports the change', async () => {
    const onPressedChange = vi.fn()
    render(<ToggleChip onPressedChange={onPressedChange}>Defi</ToggleChip>)
    const chip = screen.getByRole('button', { name: 'Defi' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(chip).toHaveAttribute('data-pressed')
    expect(onPressedChange.mock.calls[0]?.[0]).toBe(true)
  })

  it('toggles with the keyboard', async () => {
    render(<ToggleChip>Defi</ToggleChip>)
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Defi' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('ToggleChip as a link', () => {
  it('renders an anchor with href and no aria-pressed', () => {
    render(<ToggleChip href="?category=defi">Defi</ToggleChip>)
    const link = screen.getByRole('link', { name: 'Defi' })
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '?category=defi')
    expect(link).not.toHaveAttribute('aria-pressed')
    expect(link).not.toHaveAttribute('aria-current')
    expect(link).not.toHaveAttribute('data-pressed')
  })

  it('marks the active link with aria-current="page" and the pressed look', () => {
    render(
      <ToggleChip href="?category=defi" active>
        Defi
      </ToggleChip>,
    )
    const link = screen.getByRole('link', { name: 'Defi' })
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toHaveAttribute('data-pressed')
    expect(link).not.toHaveAttribute('aria-pressed')
    // The check mark is the non-colour cue.
    expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  })

  it('lets aria-current be overridden for multi-select links', () => {
    render(
      <ToggleChip href="?" active aria-current="true">
        Defi
      </ToggleChip>,
    )
    expect(screen.getByRole('link', { name: 'Defi' })).toHaveAttribute('aria-current', 'true')
  })

  it('passes its props to a custom router link through render', () => {
    const RouterLink = vi.fn(({ to, ...props }: ComponentProps<'a'> & { to: string }) => <a {...props} href={to} />)
    render(
      <ToggleChip render={<RouterLink to="/hub?category=defi" />} active className="extra">
        Defi
      </ToggleChip>,
    )
    const link = screen.getByRole('link', { name: 'Defi' })
    expect(link).toHaveAttribute('href', '/hub?category=defi')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toHaveClass('extra', 'rounded-pill')
    expect(RouterLink.mock.calls[0]?.[0]).toMatchObject({ to: '/hub?category=defi', 'aria-current': 'page' })
  })

  it('rejects toggle props on a link chip at the type level', () => {
    // @ts-expect-error a link chip has no pressed state
    void (<ToggleChip href="?" pressed />)
    // @ts-expect-error active belongs to link chips only
    void (<ToggleChip active />)
  })
})
