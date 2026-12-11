import { render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  delete window.turnstile
  document.head.querySelectorAll('script').forEach((s) => s.remove())
  vi.resetModules()
})

it('appends a fresh script after a failed download and renders on the retry', async () => {
  const { Turnstile } = await import('../src/turnstile')
  const onError = vi.fn()
  const { rerender } = render(<Turnstile siteKey="k" onVerify={() => {}} onError={onError} resetKey={1} />)
  const first = document.head.querySelector('script')!
  first.dispatchEvent(new Event('error'))
  await waitFor(() => expect(onError).toHaveBeenCalled())
  expect(document.head.contains(first)).toBe(false)
  rerender(<Turnstile siteKey="k" onVerify={() => {}} onError={onError} resetKey={2} />)
  const second = document.head.querySelector('script')!
  expect(second).not.toBe(first)
  const renderWidget = vi.fn(() => 'w')
  window.turnstile = { render: renderWidget, remove: vi.fn(), reset: vi.fn() }
  second.dispatchEvent(new Event('load'))
  await waitFor(() => expect(renderWidget).toHaveBeenCalled())
})

it('does not remove a host-page script but still retries with its own', async () => {
  const { Turnstile } = await import('../src/turnstile')
  const host = document.createElement('script')
  host.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  document.head.append(host)
  const onError = vi.fn()
  const { rerender } = render(<Turnstile siteKey="k" onVerify={() => {}} onError={onError} resetKey={1} />)
  host.dispatchEvent(new Event('error'))
  await waitFor(() => expect(onError).toHaveBeenCalled())
  expect(document.head.contains(host)).toBe(true)
  rerender(<Turnstile siteKey="k" onVerify={() => {}} onError={onError} resetKey={2} />)
  expect(document.head.querySelectorAll('script').length).toBe(2)
})
