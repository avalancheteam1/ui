import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CopyButton } from '../src/copy-button'
import { DetailItem, DetailList } from '../src/detail-list'
import { ErrorBanner } from '../src/error-banner'
import { LoadError } from '../src/load-error'
import { Markdown } from '../src/markdown'
import { ProgressBar } from '../src/progress-bar'
import { detectSocialPlatform } from '../src/social-icon'
import { SocialLink } from '../src/social-link'

describe('detectSocialPlatform', () => {
  it('matches hosts with or without scheme and subdomain', () => {
    expect(detectSocialPlatform('https://www.github.com/acme')).toBe('github')
    expect(detectSocialPlatform('twitter.com/acme')).toBe('x')
    expect(detectSocialPlatform('https://m.youtube.com/@acme')).toBe('youtube')
    expect(detectSocialPlatform('bsky.app/profile/acme')).toBe('bluesky')
  })

  it('returns null for unknown or lookalike hosts and junk', () => {
    expect(detectSocialPlatform('https://example.com')).toBeNull()
    expect(detectSocialPlatform('https://notgithub.com/acme')).toBeNull()
    expect(detectSocialPlatform('')).toBeNull()
    expect(detectSocialPlatform(null)).toBeNull()
  })

  it('SocialLink picks the platform from the URL when omitted', () => {
    render(<SocialLink url="https://x.com/acme" />)
    expect(screen.getByRole('link').textContent).toBe('acme')
  })

  it('SocialLink shows a stored handle without an @', () => {
    render(<SocialLink platform="x" value="acme" />)
    expect(screen.getByRole('link').textContent).toBe('acme')
  })
})

describe('Markdown links', () => {
  it('opens off-site links in a new tab and keeps relative ones in the tab', () => {
    render(<Markdown content="[out](https://example.com) [in](/members) [hash](#top)" />)
    const out = screen.getByRole('link', { name: 'out' })
    expect(out.getAttribute('target')).toBe('_blank')
    expect(out.getAttribute('rel')).toContain('nofollow')
    expect(screen.getByRole('link', { name: 'in' }).hasAttribute('target')).toBe(false)
    expect(screen.getByRole('link', { name: 'hash' }).hasAttribute('target')).toBe(false)
  })
})

describe('ProgressBar', () => {
  it('shows the rounded percentage and keeps the real value while minPercent widens the fill', () => {
    render(<ProgressBar aria-label="Import" value={1} max={300} showValue minPercent={5} />)
    const bar = screen.getByRole('progressbar', { name: 'Import' })
    expect(bar.getAttribute('aria-valuenow')).toBe('1')
    expect((bar.firstElementChild as HTMLElement).style.width).toBe('5%')
    expect(screen.getByText('0%')).toBeTruthy()
  })
})

describe('feedback states', () => {
  it('ErrorBanner renders nothing without a message', () => {
    const { container } = render(<ErrorBanner>{null}</ErrorBanner>)
    expect(container.firstChild).toBeNull()
  })

  it('LoadError compact is one alert line with a retry button', () => {
    const retry = vi.fn()
    render(<LoadError compact title="Failed to load" message="Timeout" onRetry={retry} />)
    expect(screen.getByRole('alert').textContent).toBe('Failed to load: Timeout Try again')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()
  })
})

describe('DetailList', () => {
  it('renders items and DetailItem children as dt/dd pairs', () => {
    const { container } = render(
      <DetailList layout="grid" items={[{ label: 'City', value: 'Vienna' }]}>
        <DetailItem label="Joined">2024</DetailItem>
      </DetailList>,
    )
    expect([...container.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['City', 'Joined'])
    expect([...container.querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['Vienna', '2024'])
  })
})

describe('CopyButton', () => {
  it('does not let the click reach a clickable parent', () => {
    const rowClick = vi.fn()
    render(
      <div onClick={rowClick}>
        <CopyButton value="x" writeText={() => Promise.resolve()} />
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(rowClick).not.toHaveBeenCalled()
  })

  it('keeps every text in place and only shows the current one, so the width does not change', async () => {
    render(<CopyButton value="x" writeText={() => Promise.resolve()}>pnpm add x</CopyButton>)
    const button = screen.getByRole('button', { name: 'pnpm add x' })
    const copied = screen.getByText('Copied')
    expect(copied).toHaveClass('invisible')
    fireEvent.click(button)
    expect(await screen.findByRole('button', { name: 'Copied' })).toBe(button)
    expect(copied).not.toHaveClass('invisible')
    expect(screen.getByText('pnpm add x')).toHaveClass('invisible')
    expect(button.querySelector('.lucide-check')).not.toBeNull()
  })
})
