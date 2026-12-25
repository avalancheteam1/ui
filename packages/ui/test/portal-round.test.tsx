import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from '../src/app-shell'
import { Banner } from '../src/banner'
import { BarList } from '../src/bar-list'
import { Button } from '../src/button'
import { Card } from '../src/card'
import { CheckboxList } from '../src/checkbox-list'
import { CommandPalette } from '../src/command-palette'
import { Dialog } from '../src/dialog'
import { Form, FormSubmit } from '../src/form'
import { ImageTile } from '../src/image-tile'
import { Input } from '../src/input'
import { NotificationBell } from '../src/notification-bell'
import { ProgressBar } from '../src/progress-bar'
import { RemovableChip } from '../src/removable-chip'
import { SectionLabel } from '../src/section-label'
import { Separator } from '../src/separator'
import { SocialLink } from '../src/social-link'
import { StatCard } from '../src/stat-card'
import { Stepper } from '../src/stepper'
import { VoteButton } from '../src/vote-button'

describe('Card', () => {
  it('padding, highlighted and render', () => {
    const { rerender } = render(<Card data-testid="c">x</Card>)
    expect(screen.getByTestId('c')).toHaveClass('p-6', 'border-border')
    rerender(<Card data-testid="c" padding="compact">x</Card>)
    expect(screen.getByTestId('c')).toHaveClass('p-4')
    rerender(<Card data-testid="c" padding="none" highlighted>x</Card>)
    expect(screen.getByTestId('c')).toHaveClass('p-0', 'border-accent', 'ring-accent')
    rerender(<Card padding="none" render={<a href="/x" className="block" />}>go</Card>)
    const link = screen.getByRole('link', { name: 'go' })
    expect(link).toHaveAttribute('href', '/x')
    expect(link).toHaveClass('block', 'rounded-card', 'p-0')
  })
})

describe('Separator and SectionLabel', () => {
  it('a labelled separator reads its text and hides the lines', () => {
    const { container } = render(<Separator label="or" />)
    expect(screen.getByText('or')).toBeInTheDocument()
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
  })
  it('a plain separator is still a separator', () => {
    render(<Separator />)
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })
  it('SectionLabel can be a span', () => {
    render(<SectionLabel as="span">Group</SectionLabel>)
    expect(screen.getByText('Group').tagName).toBe('SPAN')
  })
})

describe('Button plain', () => {
  it('wraps and starts at the inline start, so a long title needs no overrides', () => {
    render(<Button variant="plain">A long card title</Button>)
    expect(screen.getByRole('button')).toHaveClass('whitespace-normal', 'justify-start', 'text-start')
    expect(screen.getByRole('button')).not.toHaveClass('whitespace-nowrap')
  })
})

describe('Dialog size fullscreen', () => {
  it('fills the screen without radius, width cap or padding', async () => {
    render(<Dialog open aria-label="Preview" size="fullscreen">body</Dialog>)
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveClass('inset-x-0', 'max-h-none', 'max-w-none', 'rounded-none', 'p-0')
    expect(dialog).not.toHaveClass('max-w-lg')
  })
})

describe('Banner', () => {
  it('has an accent tone, and a warning can opt out of role=alert', () => {
    const { rerender } = render(<Banner tone="accent">Hello</Banner>)
    expect(screen.getByRole('status')).toHaveClass('border-accent')
    rerender(<Banner tone="warning">Careful</Banner>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(<Banner tone="warning" role="status">Careful</Banner>)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})

describe('RemovableChip', () => {
  it('takes a tone and a leading visual', () => {
    render(<RemovableChip tone="success" leading={<span data-testid="av" />}>Ada</RemovableChip>)
    const chip = screen.getByText('Ada').parentElement!
    expect(chip).toHaveClass('border-tone-success', 'bg-tone-success-soft', 'ps-1')
    expect(chip).not.toHaveClass('bg-surface-2')
    expect(screen.getByTestId('av').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: 'Remove Ada' })).toBeInTheDocument()
  })
})

describe('ProgressBar, Stepper, VoteButton', () => {
  it('ProgressBar has a neutral tone', () => {
    render(<ProgressBar aria-label="Upload" value={40} tone="neutral" />)
    expect(screen.getByRole('progressbar').firstElementChild).toHaveClass('bg-tone-neutral')
  })
  it('Stepper colours a step by its tone', () => {
    const { container } = render(<Stepper current={1} steps={[{ label: 'A', tone: 'success' }, { label: 'B', tone: 'danger' }, { label: 'C' }]} />)
    const circles = container.querySelectorAll('li > span[aria-hidden]')
    expect(circles[0]).toHaveClass('bg-tone-success')
    expect(circles[1]).toHaveClass('border-tone-danger', 'border-2')
    expect(circles[2]).not.toHaveClass('border-tone-danger')
  })
  it('VoteButton has a size and a custom icon', () => {
    render(<VoteButton count={3} voted={false} onToggle={() => {}} size="md" icon={<svg data-testid="heart" />} />)
    expect(screen.getByRole('button', { name: 'Upvote 3' })).toHaveClass('h-control-md')
    expect(screen.getByTestId('heart').parentElement).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('ImageTile busy', () => {
  it('shows a status spinner, sets aria-busy and disables the upload button', () => {
    const { container } = render(<ImageTile name="Acme" onUpload={() => {}} busy />)
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload image' })).toBeDisabled()
  })
})

describe('StatCard and BarList tones', () => {
  it('StatCard takes cat tones and a value tone', () => {
    render(<StatCard label="Balance" value={-12} icon={<svg />} tone="cat-3" valueTone="danger" />)
    expect(screen.getByText('-12').closest('p')).toHaveClass('text-tone-danger')
    expect(document.querySelector('.bg-tone-cat-3-soft')).toBeInTheDocument()
  })
  it('BarList colours a row by its own tone', () => {
    const { container } = render(<BarList rows={[{ label: 'A', value: 4 }, { label: 'B', value: 2, tone: 'danger' }]} />)
    const fills = container.querySelectorAll('li .rounded-pill > div')
    expect(fills[0]).toHaveClass('bg-accent')
    expect(fills[1]).toHaveClass('bg-tone-danger')
  })
})

describe('CheckboxList emptyText', () => {
  it('shows it for an empty option list, without a search box', () => {
    render(<CheckboxList aria-label="Chapters" options={[]} emptyText="No chapters yet" />)
    expect(screen.getByText('No chapters yet')).toBeInTheDocument()
  })
})

describe('CommandPalette search', () => {
  it('every word must match, in any order', async () => {
    const user = userEvent.setup()
    const items = [
      { id: '1', label: 'Add a new organisation', onSelect: () => {} },
      { id: '2', label: 'Add member', onSelect: () => {} },
    ]
    render(<CommandPalette open items={items} />)
    await user.type(screen.getByRole('combobox'), 'add org')
    expect(screen.getByText('Add a new organisation')).toBeInTheDocument()
    expect(screen.queryByText('Add member')).not.toBeInTheDocument()
    await user.clear(screen.getByRole('combobox'))
    await user.type(screen.getByRole('combobox'), 'org add')
    expect(screen.getByText('Add a new organisation')).toBeInTheDocument()
  })
})

describe('NotificationBell controlled open', () => {
  it('follows `open` and reports changes', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(<NotificationBell items={[]} open={false} onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole('button', { name: 'Notifications' }))
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    rerender(<NotificationBell items={[]} open onOpenChange={onOpenChange} />)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })
})

describe('Form onSubmit form argument', () => {
  it('passes the form element, since event.currentTarget is gone after an await', async () => {
    const user = userEvent.setup()
    let seen: HTMLFormElement | undefined
    render(
      <Form
        schema={{ '~standard': { validate: async (v: unknown) => ({ value: v }) } }}
        onSubmit={(_values, _event, form) => {
          seen = form
        }}
      >
        <Input aria-label="Title" name="title" />
        <FormSubmit>Save</FormSubmit>
      </Form>,
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(seen).toBeInstanceOf(HTMLFormElement))
  })
})

describe('SocialLink showPlatform', () => {
  it('shows the platform name before the handle, kept out of translation', () => {
    render(<SocialLink platform="github" value="ada" showPlatform />)
    expect(screen.getByText('GitHub')).toHaveAttribute('translate', 'no')
    expect(screen.getByRole('link', { name: /GitHub/ })).toBeInTheDocument()
  })
  it('shows nothing extra by default', () => {
    render(<SocialLink platform="github" value="ada" />)
    expect(screen.queryByText('GitHub')).not.toBeInTheDocument()
  })
})

describe('AppShell surfaces', () => {
  it('uses the page background, and the sidebar padding sits inside the scroll container', () => {
    const { container } = render(<AppShell sidebar={<nav aria-label="x">n</nav>}>c</AppShell>)
    expect(container.firstElementChild).toHaveClass('bg-background')
    expect(container.firstElementChild).not.toHaveClass('bg-surface')
    const aside = container.querySelector('aside')!
    expect(aside.className).not.toMatch(/(^| )p-3( |$)/)
    expect(aside.querySelector('.overflow-y-auto')).toHaveClass('px-3')
  })
})
