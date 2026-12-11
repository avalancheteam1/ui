import { readFileSync } from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Team1Symbol, Team1Wordmark } from '../src/team1-logo'
import { SYMBOLS_SQUARED, WORDMARKS } from '../src/team1-logo/logos'

describe('Team1 logos', () => {
  it('renders both theme defaults, switched by the theme custom properties', () => {
    render(<Team1Wordmark />)
    const logo = screen.getByRole('img', { name: 'team1' })
    const svgs = logo.querySelectorAll('svg')
    expect([...svgs].map((s) => s.dataset.logo)).toEqual(['text/SVG/Team1_MAIN_WHITE.svg', 'text/SVG/Team1_BLACK_MAIN.svg'])
    expect(svgs[0]!.getAttribute('style')).toContain('--t1-logo-on-dark')
    expect(svgs[1]!.getAttribute('style')).toContain('--t1-logo-on-light')
  })

  it('renders one official variant with its original fills', () => {
    render(<Team1Wordmark variant="RED_ALTERNATIVE" />)
    const paths = screen.getByRole('img').querySelectorAll('path')
    expect([...paths].map((p) => p.getAttribute('fill'))).toEqual(WORDMARKS.RED_ALTERNATIVE.paths.map((p) => p.fill))
  })

  it('symbol supports squared variants, labels and decorative use', () => {
    const { container } = render(
      <>
        <Team1Symbol squared variant="White" title="" />
        <Team1Wordmark label="Hub" title="team1 Hub" />
      </>,
    )
    expect(container.querySelector('[aria-hidden="true"] svg')!.getAttribute('viewBox')).toBe(SYMBOLS_SQUARED.White.viewBox)
    expect(screen.getByRole('img', { name: 'team1 Hub' })).toBeInTheDocument()
    expect(screen.getByText('Hub')).toBeInTheDocument()
  })

  it('theme.css defines the switch for both themes', () => {
    const css = readFileSync(path.join(__dirname, '../src/theme.css'), 'utf8')
    expect(css.match(/--t1-logo-on-dark:\s*(\w+)/g)).toEqual(['--t1-logo-on-dark: inline', '--t1-logo-on-dark: none'])
  })
})

describe('Team1AppIcon', () => {
  it('renders the official favicon frame and transform verbatim', async () => {
    const { Team1AppIcon } = await import('../src/team1-logo')
    const { APP_ICON } = await import('../src/team1-logo/logos')
    render(<Team1AppIcon />)
    const svg = screen.getByRole('img', { name: 'team1' }).querySelector('svg')!
    expect(svg.querySelector('rect')!.getAttribute('rx')).toBe(APP_ICON.frame!.rx)
    expect(svg.querySelector('g')!.getAttribute('transform')).toBe(APP_ICON.frame!.transform)
    expect(svg.querySelectorAll('path')).toHaveLength(2)
  })
})
