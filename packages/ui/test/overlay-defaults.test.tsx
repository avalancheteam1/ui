import { render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toast } from '../src/toast'
import { Turnstile } from '../src/turnstile'

describe('Turnstile theme', () => {
  afterEach(() => {
    delete window.turnstile
  })
  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    [undefined, 'dark'],
  ])('data-theme %s resolves to %s', async (attr, expected) => {
    const renderWidget = vi.fn(() => 'id')
    window.turnstile = { render: renderWidget, remove: vi.fn(), reset: vi.fn() }
    const { container } = render(
      <div {...(attr ? { 'data-theme': attr } : {})}>
        <Turnstile siteKey="k" onVerify={() => {}} />
      </div>,
    )
    await waitFor(() => expect(renderWidget).toHaveBeenCalled())
    expect((renderWidget.mock.calls[0] as unknown[])[1]).toMatchObject({ theme: expected })
    expect(container).toBeTruthy()
  })
})

describe('toast.error', () => {
  it('is a function that still exposes sonner helpers', () => {
    expect(typeof toast.error).toBe('function')
    expect(typeof toast.success).toBe('function')
  })
})
