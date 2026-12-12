import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Banner } from '../src/banner'
import { LabelsProvider } from '../src/labels'

const name = () => screen.getByRole('button').getAttribute('aria-label')

describe('label precedence (defaults < LabelsProvider < labels < flat prop)', () => {
  it('applies each layer over the previous one', () => {
    const { rerender } = render(<Banner onDismiss={() => {}}>x</Banner>)
    expect(name()).toBe('Dismiss')

    rerender(
      <LabelsProvider labels={{ banner: { dismiss: 'provider' } }}>
        <Banner onDismiss={() => {}}>x</Banner>
      </LabelsProvider>,
    )
    expect(name()).toBe('provider')

    rerender(
      <LabelsProvider labels={{ banner: { dismiss: 'provider' } }}>
        <Banner onDismiss={() => {}} labels={{ dismiss: 'labels' }}>x</Banner>
      </LabelsProvider>,
    )
    expect(name()).toBe('labels')

    rerender(
      <LabelsProvider labels={{ banner: { dismiss: 'provider' } }}>
        <Banner onDismiss={() => {}} labels={{ dismiss: 'labels' }} dismissLabel="flat">
          x
        </Banner>
      </LabelsProvider>,
    )
    expect(name()).toBe('flat')
  })

  it('an undefined flat prop does not erase a labels value', () => {
    render(
      <Banner onDismiss={() => {}} labels={{ dismiss: 'labels' }} dismissLabel={undefined}>
        x
      </Banner>,
    )
    expect(name()).toBe('labels')
  })
})
