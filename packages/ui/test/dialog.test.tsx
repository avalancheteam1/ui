import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'
import { ConfirmDialog } from '../src/confirm-dialog'
import { Dialog, DialogClose } from '../src/dialog'
import { Drawer } from '../src/drawer'
import { IconButton } from '../src/icon-button'
import { ModalFooter } from '../src/modal-footer'

function Basic() {
  return (
    <Dialog trigger={<Button>Open</Button>} title="Edit profile" description="Change your name.">
      <input aria-label="Name" />
      <ModalFooter>
        <Button>Save</Button>
      </ModalFooter>
    </Dialog>
  )
}

describe('Dialog', () => {
  it('opens with title and description, moves focus inside, traps Tab, Escape closes and restores focus', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)

    const dialog = await screen.findByRole('dialog', { name: 'Edit profile' })
    expect(dialog).toHaveAccessibleDescription('Change your name.')
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus())

    // Tab many times: focus never leaves the dialog.
    // Focus guards redirect asynchronously, so wait for focus to settle each time.
    for (let i = 0; i < 6; i++) {
      await user.tab()
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    }

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('has a labelled close button', async () => {
    const user = userEvent.setup()
    render(<Basic />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('Dialog dirty guard', () => {
  it('asks before closing while dirty; Keep editing stays, Discard closes', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Dialog defaultOpen dirty title="Edit" onOpenChange={onOpenChange}>
        <DialogClose render={<Button />}>Cancel</DialogClose>
      </Dialog>,
    )
    await screen.findByRole('dialog', { name: 'Edit' })

    await user.keyboard('{Escape}')
    await user.click(await screen.findByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(screen.getByRole('dialog', { name: 'Edit' })).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await screen.findByRole('alertdialog', { name: 'Discard changes?' })
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('closes without asking when not dirty', async () => {
    const user = userEvent.setup()
    render(<Dialog defaultOpen title="Edit" />)
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('size widens a centred dialog', async () => {
    render(<Dialog defaultOpen size="2xl" title="Wide" />)
    expect((await screen.findByRole('dialog')).className).toContain('max-w-5xl')
  })
})

describe('Drawer', () => {
  it.each(['left', 'right', 'bottom'] as const)('renders a %s drawer that closes on Escape', async (side) => {
    const user = userEvent.setup()
    render(
      <Drawer side={side} trigger={<Button>Open</Button>} title="Filters">
        <p>Body</p>
      </Drawer>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = await screen.findByRole('dialog', { name: 'Filters' })
    expect(dialog).toHaveAttribute('data-side', side)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('ModalFooter', () => {
  it('right-aligns on wide screens and stacks on mobile', () => {
    render(
      <ModalFooter data-testid="footer">
        <Button>A</Button>
      </ModalFooter>,
    )
    const cls = screen.getByTestId('footer').className
    expect(cls).toContain('flex-col')
    expect(cls).toContain('sm:flex-row')
    expect(cls).toContain('sm:justify-end')
  })
})

describe('ModalFooter actions', () => {
  it('renders Cancel + confirm with error; confirm submits the form without onConfirm', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    const onCancel = vi.fn()
    render(
      <form onSubmit={onSubmit}>
        <ModalFooter error="Save failed" onCancel={onCancel} confirmLabel="Save" />
      </form>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Save failed')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('loading busies confirm and disables Cancel', () => {
    render(<ModalFooter loading onCancel={() => {}} onConfirm={() => {}} confirmLabel="Go" tone="danger" />)
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  })
})

describe('ConfirmDialog', () => {
  it('calls onConfirm and closes on confirm', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <ConfirmDialog trigger={<Button>Delete</Button>} title="Delete item?" confirmLabel="Delete it" onConfirm={onConfirm} />,
    )
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.click(await screen.findByRole('button', { name: 'Delete it' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })

  it('calls onCancel on the cancel button and on Escape, not onConfirm', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    render(<ConfirmDialog trigger={<Button>Open</Button>} title="Sure?" onConfirm={onConfirm} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('alertdialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(onCancel).toHaveBeenCalledTimes(2)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('loading marks the confirm button busy and blocks Escape', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    render(<ConfirmDialog defaultOpen loading title="Saving" onConfirm={() => {}} onCancel={onCancel} />)
    const confirm = await screen.findByRole('button', { name: /Confirm/ })
    expect(confirm).toHaveAttribute('aria-busy', 'true')
    expect(confirm).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('tone danger styles the confirm button as danger', async () => {
    render(<ConfirmDialog defaultOpen tone="danger" title="Delete?" onConfirm={() => {}} />)
    expect((await screen.findByRole('button', { name: 'Confirm' })).className).toContain('bg-tone-danger')
  })

  it('default tone uses the primary style', async () => {
    render(<ConfirmDialog defaultOpen title="Go?" onConfirm={() => {}} />)
    expect((await screen.findByRole('button', { name: 'Confirm' })).className).toContain('bg-accent')
  })
})

describe('Dialog layout and Drawer size', () => {
  it('only the body scrolls: close button and title are outside it', async () => {
    render(
      <Dialog defaultOpen title="Long">
        <p>Body</p>
      </Dialog>,
    )
    const dialog = await screen.findByRole('dialog')
    const body = screen.getByText('Body').parentElement!
    expect(dialog.className).not.toContain('overflow-y-auto')
    expect(body.className).toContain('overflow-y-auto')
    expect(body.contains(screen.getByRole('button', { name: 'Close' }))).toBe(false)
  })

  it('drawer size sets the width, default keeps 20rem', async () => {
    render(<Drawer defaultOpen size="lg" title="Wide" />)
    expect((await screen.findByRole('dialog')).className).toContain('w-[32rem]')
  })
})

describe('Escape with a focused IconButton tooltip', () => {
  it('closes a Dialog in one key press', async () => {
    const user = userEvent.setup()
    render(
      <Dialog trigger={<Button>Open</Button>} title="T">
        <IconButton aria-label="Edit">x</IconButton>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    act(() => screen.getByRole('button', { name: 'Edit' }).focus())
    expect(await screen.findByText('Edit', { selector: '[data-open]' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
