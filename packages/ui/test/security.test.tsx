import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Markdown, isImageAllowed } from '../src/markdown'
import { buildQrSvg } from '../src/qr-code-dialog/qr'

describe('QR SVG logo values', () => {
  it('escapes the logo colour so it cannot inject markup', () => {
    const svg = buildQrSvg('https://team1.network', { logoColor: 'red"/><script>alert(1)</script><x a="' })
    expect(svg).not.toContain('<script>')
    expect(svg).toContain('&quot;')
  })

  it('accepts only data:image logos and escapes them', () => {
    const ok = buildQrSvg('x', { logoImage: 'data:image/png;base64,AAA"onload="x' })
    expect(ok).toContain('href="data:image/png;base64,AAA&quot;onload=&quot;x"')
    const remote = buildQrSvg('x', { logoImage: 'https://evil.example/a.png' })
    expect(remote).not.toContain('evil.example')
    const script = buildQrSvg('x', { logoImage: 'javascript:alert(1)' })
    expect(script).not.toContain('javascript:')
  })
})

describe('Markdown images', () => {
  it('allows relative and data: images by default, blocks remote ones', () => {
    expect(isImageAllowed('/uploads/a.png')).toBe(true)
    expect(isImageAllowed('img/a.png')).toBe(true)
    expect(isImageAllowed('data:image/png;base64,AAA')).toBe(true)
    expect(isImageAllowed('https://tracker.example/p.gif')).toBe(false)
    expect(isImageAllowed('//tracker.example/p.gif')).toBe(false)
    expect(isImageAllowed('javascript:alert(1)')).toBe(false)
  })

  it('allows listed origins or everything with "all"', () => {
    expect(isImageAllowed('https://cdn.team1.network/a.png', ['https://cdn.team1.network'])).toBe(true)
    expect(isImageAllowed('https://cdn.team1.network.evil.example/a.png', ['https://cdn.team1.network'])).toBe(false)
    expect(isImageAllowed('https://any.example/a.png', 'all')).toBe(true)
  })

  it('renders a blocked image as a link instead of loading it', () => {
    const { container } = render(<Markdown content="![pixel](https://tracker.example/p.gif)" />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByRole('link', { name: 'pixel' })).toHaveAttribute('href', 'https://tracker.example/p.gif')
  })

  it('loads an allowed image', () => {
    const { container } = render(<Markdown content="![logo](https://cdn.team1.network/a.png)" allowImagesFrom={['https://cdn.team1.network']} />)
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn.team1.network/a.png')
  })
})
