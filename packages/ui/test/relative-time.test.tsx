import { act, render, screen } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LabelsProvider } from '../src/labels'
import { RelativeTime } from '../src/relative-time'

const NOW = Date.parse('2026-03-10T12:00:30Z')
const MIN = 60_000

describe('RelativeTime', () => {
  beforeEach(() => vi.useFakeTimers({ now: NOW }))
  afterEach(() => vi.useRealTimers())

  it('shows the relative text, the machine date and the full date in the title', () => {
    render(<RelativeTime date={NOW - 180 * MIN} className="extra" />)
    const el = screen.getByText('3 hours ago').closest('time')!
    expect(el).toHaveClass('extra')
    expect(el).toHaveAttribute('datetime', '2026-03-10T09:00:30.000Z')
    expect(el.title).toContain('2026')
  })

  it('updates itself with one shared timer, which stops with the last instance', () => {
    const { unmount } = render(<><RelativeTime date={NOW} /><RelativeTime date={NOW - 5 * MIN} /></>)
    expect(screen.getByText('now')).toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(1)
    act(() => vi.advanceTimersByTime(2 * MIN))
    expect(screen.getByText('2 minutes ago')).toBeInTheDocument()
    expect(screen.getByText('7 minutes ago')).toBeInTheDocument()
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('never calls something that just happened the future', () => {
    render(<RelativeTime date={NOW + 20_000} />)
    expect(screen.getByText('now')).toBeInTheDocument()
  })

  it('shows the date from maxDays on, and nothing for an invalid date', () => {
    const { container } = render(<><RelativeTime date={NOW - 6 * 1440 * MIN} maxDays={7} /><RelativeTime date={NOW - 7 * 1440 * MIN} maxDays={7} /><RelativeTime date="nope" /></>)
    expect([...container.querySelectorAll('time')].map((t) => t.textContent)).toEqual(['6 days ago', 'Mar 3, 2026', ''])
  })

  it('follows the provider locale', () => {
    render(<LabelsProvider locale="de-DE"><RelativeTime date={NOW - 180 * MIN} /></LabelsProvider>)
    expect(screen.getByText('vor 3 Stunden')).toBeInTheDocument()
  })

  it('hydrates without a mismatch, then turns relative', async () => {
    const ui = <RelativeTime date={NOW - 180 * MIN} />
    const host = document.createElement('div')
    host.innerHTML = renderToString(ui)
    expect(host.textContent).toBe('Mar 10, 2026')
    const onRecoverableError = vi.fn()
    const root = await act(async () => hydrateRoot(host, ui, { onRecoverableError }))
    expect(host.textContent).toBe('3 hours ago')
    expect(onRecoverableError).not.toHaveBeenCalled()
    act(() => root.unmount())
  })
})
