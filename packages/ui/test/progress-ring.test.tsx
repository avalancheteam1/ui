import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { ProgressRing } from '../src/progress-ring'

const arc = (c: HTMLElement) => c.querySelectorAll('circle')[1]

describe('ProgressRing', () => {
  it('shows the rounded percentage as text and draws the arc', () => {
    const { container } = render(<ProgressRing value={42.4} className="extra" />)
    expect(screen.getByText('42%')).toBeInTheDocument()
    expect(arc(container)).toHaveAttribute('stroke-dasharray', '42.4 100')
    expect(container.firstElementChild).toHaveClass('extra')
  })

  it('clamps out-of-range values', () => {
    const { container } = render(<ProgressRing value={140} />)
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(arc(container)).toHaveAttribute('stroke-dasharray', '100 100')
  })

  it.each([null, undefined, NaN])('shows the empty label and no arc for %s', (value) => {
    const { container } = render(<ProgressRing value={value} />)
    expect(screen.getByText('–')).toBeInTheDocument()
    expect(arc(container)).toBeUndefined()
  })

  it('formats with the locale and takes labels', () => {
    render(
      <LabelsProvider locale="de-DE">
        <ProgressRing value={50} />
        <ProgressRing value={null} labels={{ empty: 'n/a' }} />
      </LabelsProvider>,
    )
    expect(screen.getByText('50 %')).toBeInTheDocument()
    expect(screen.getByText('n/a')).toBeInTheDocument()
  })
})
