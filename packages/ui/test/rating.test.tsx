import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { LabelsProvider } from '../src/labels'
import { Rating } from '../src/rating'

describe('Rating', () => {
  it('is a radio group named by the Field; a click selects', async () => {
    const onValueChange = vi.fn()
    render(
      <Field label="Your rating">
        <Rating onValueChange={onValueChange} />
      </Field>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Your rating' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    await userEvent.click(screen.getByRole('radio', { name: '3 stars' }))
    expect(onValueChange).toHaveBeenCalledWith(3)
    expect(screen.getByRole('radio', { name: '3 stars' })).toBeChecked()
  })

  it('fills the stars up to the value (shape cue, not colour only)', () => {
    render(<Rating aria-label="Rating" defaultValue={2} />)
    const filled = screen.getAllByRole('radio').map((r) => r.querySelector('svg')!.getAttribute('class')!.includes('fill-accent'))
    expect(filled).toEqual([true, true, false, false, false])
  })

  it('a keyboard choice wins over a resting mouse hover', async () => {
    render(<Rating aria-label="Rating" defaultValue={4} />)
    const fourth = screen.getByRole('radio', { name: '4 stars' })
    fireEvent.pointerEnter(fourth, { pointerType: 'mouse' })
    fourth.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: '5 stars' }).querySelector('svg')!.getAttribute('class')).toContain('fill-accent')
  })

  it('moves with arrow keys', async () => {
    const onValueChange = vi.fn()
    render(<Rating aria-label="Rating" defaultValue={2} onValueChange={onValueChange} />)
    screen.getByRole('radio', { name: '2 stars' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenLastCalledWith(3)
  })

  it('stays controlled', async () => {
    const onValueChange = vi.fn()
    render(<Rating aria-label="Rating" value={1} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }))
    expect(onValueChange).toHaveBeenCalledWith(4)
    expect(screen.getByRole('radio', { name: '1 star' })).toBeChecked()
  })

  it('submits its value under `name`', async () => {
    const { container } = render(
      <form>
        <Rating aria-label="Rating" name="score" defaultValue={4} />
      </form>,
    )
    expect(new FormData(container.querySelector('form')!).get('score')).toBe('4')
  })

  it('marks invalid and disabled', () => {
    render(<Rating aria-label="Rating" invalid disabled />)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
    for (const r of screen.getAllByRole('radio')) expect(r).toHaveAttribute('data-disabled')
  })

  it('passes the remaining props and ref on, and marks invalid with more than colour', () => {
    const ref = { current: null as HTMLDivElement | null }
    const { rerender } = render(<Rating aria-label="Rating" id="r" data-x="1" ref={ref} invalid />)
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAttribute('id', 'r')
    expect(group).toHaveAttribute('data-x', '1')
    expect(ref.current).toBe(group)
    // Forced colours drop the danger colour: a dashed outline stays.
    expect(group).toHaveClass('forced-colors:aria-invalid:outline-dashed')
    rerender(<Rating readOnly value={3} id="r" data-x="1" ref={ref} />)
    expect(screen.getByRole('img')).toHaveAttribute('id', 'r')
    expect(ref.current).toBe(screen.getByRole('img'))
  })

  it('readOnly is one image with a localised name and partial stars', () => {
    render(
      <LabelsProvider locale="de-DE">
        <Rating readOnly value={4.3} max={5} className="extra" />
      </LabelsProvider>,
    )
    const img = screen.getByRole('img', { name: 'Rated 4,3 out of 5' })
    expect(img).toHaveClass('extra')
    expect(screen.queryByRole('radio')).toBeNull()
    const widths = [...img.querySelectorAll<HTMLElement>('span[style]')].map((s) => s.style.width)
    expect(widths.map((w) => Math.round(parseFloat(w)))).toEqual([100, 100, 100, 100, 30])
  })

  it('bad data renders a fallback', () => {
    render(<Rating readOnly value={Number.NaN} max={Number.NaN} />)
    expect(screen.getByRole('img', { name: 'Rated 0 out of 5' })).toBeInTheDocument()
  })

  it('takes custom labels', () => {
    render(<Rating aria-label="Bewertung" max={3} labels={{ star: (n) => `${n} Sterne` }} />)
    expect(screen.getByRole('radio', { name: '3 Sterne' })).toBeInTheDocument()
  })
})
