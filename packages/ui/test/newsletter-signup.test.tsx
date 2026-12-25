import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NewsletterSignup } from '../src/newsletter-signup'

describe('NewsletterSignup', () => {
  it('rejects an invalid address next to the field without calling onSubscribe', async () => {
    const onSubscribe = vi.fn()
    render(<NewsletterSignup onSubscribe={onSubscribe} />)
    const input = screen.getByRole('textbox', { name: 'Email address' })
    await userEvent.type(input, 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(onSubscribe).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a valid email address.')
    expect(input).toHaveFocus()
    await userEvent.type(input, 'x')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('subscribes the trimmed address and moves focus to the success message', async () => {
    const onSubscribe = vi.fn().mockResolvedValue(undefined)
    render(<NewsletterSignup onSubscribe={onSubscribe} />)
    await userEvent.type(screen.getByRole('textbox'), ' ada@example.com {Enter}')
    expect(onSubscribe).toHaveBeenCalledWith('ada@example.com')
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('You are subscribed. Thank you!')
    expect(status).toHaveFocus()
  })

  it('asks to confirm with doubleOptIn', async () => {
    render(<NewsletterSignup doubleOptIn onSubscribe={() => {}} />)
    await userEvent.type(screen.getByRole('textbox'), 'ada@example.com{Enter}')
    expect(await screen.findByRole('status')).toHaveTextContent('check your inbox')
  })

  it('shows a rejection message and keeps the form', async () => {
    const { rerender } = render(<NewsletterSignup onSubscribe={() => Promise.reject(new Error('Already subscribed'))} />)
    await userEvent.type(screen.getByRole('textbox'), 'ada@example.com{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Already subscribed')
    rerender(<NewsletterSignup onSubscribe={() => Promise.reject(new Error(''))} />)
    await userEvent.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not subscribe. Try again.')
  })

  it('shows loading while pending', async () => {
    let resolve!: () => void
    render(<NewsletterSignup onSubscribe={() => new Promise<void>((r) => (resolve = r))} />)
    await userEvent.type(screen.getByRole('textbox'), 'ada@example.com{Enter}')
    expect(screen.getByRole('button', { name: /Subscribe/ })).toHaveAttribute('aria-busy', 'true')
    resolve()
    expect(await screen.findByRole('status')).toBeInTheDocument()
  })

  it('renders children before the button, disables and relabels', () => {
    render(
      <NewsletterSignup disabled hideLabel className="extra" onSubscribe={() => {}} labels={{ email: 'E-Mail', subscribe: 'Abonnieren' }}>
        <div>captcha</div>
      </NewsletterSignup>,
    )
    expect(screen.getByRole('textbox', { name: 'E-Mail' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Abonnieren' })).toBeDisabled()
    expect(screen.getByText('captcha').compareDocumentPosition(screen.getByRole('button'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.getByText('E-Mail').closest('label')).toHaveClass('sr-only')
    expect(screen.getByRole('textbox').closest('form')).toHaveClass('extra')
  })
})
