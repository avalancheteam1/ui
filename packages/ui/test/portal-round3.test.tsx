import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'
import { Card, GlassCard } from '../src/card'
import { CopyButton } from '../src/copy-button'
import { DataTable } from '../src/data-table'
import { Dialog } from '../src/dialog'
import { Form, FormSubmit } from '../src/form'
import { Input } from '../src/input'
import { ListState } from '../src/list-state'
import { ModalFooter } from '../src/modal-footer'
import { PageHeader } from '../src/page-header'
import { RemovableChip } from '../src/removable-chip'

describe('PageHeader badge', () => {
  it('wraps badges with a gap so they never touch', () => {
    render(<PageHeader title="Proposal" badge={<><span>Open</span><span>Leads only</span></>} />)
    expect(screen.getByText('Open').parentElement).toHaveClass('flex-wrap', 'gap-2')
  })
})

describe('GlassCard takes the Card props', () => {
  it('padding, highlighted and render', () => {
    const { rerender } = render(<GlassCard data-testid="g" padding="compact" highlighted>x</GlassCard>)
    expect(screen.getByTestId('g')).toHaveClass('p-4', 'border-accent', 'bg-surface-glass')
    expect(screen.getByTestId('g')).not.toHaveClass('p-6')
    rerender(<GlassCard padding="none" render={<a href="/x" />}>go</GlassCard>)
    expect(screen.getByRole('link', { name: 'go' })).toHaveClass('p-0', 'backdrop-blur-xl')
  })
  it('Card as a plain Button keeps the card radius', () => {
    render(<Card render={<Button variant="plain" />}>Pick</Card>)
    expect(screen.getByRole('button', { name: 'Pick' })).toHaveClass('rounded-card')
    expect(screen.getByRole('button', { name: 'Pick' })).not.toHaveClass('rounded-none')
  })
})

describe('RemovableChip categorical tones', () => {
  it('cat-1 to cat-8 match the Badge tones', () => {
    render(<RemovableChip tone="cat-3">Mentor</RemovableChip>)
    expect(screen.getByText('Mentor').parentElement).toHaveClass('border-tone-cat-3', 'bg-tone-cat-3-soft')
  })
})

describe('DataTable rowHref', () => {
  it('keeps a button in the first cell out of the row link', () => {
    const { container } = render(
      <DataTable
        columns={[{ key: 'name', label: 'Name', render: (p: { name: string }) => <><CopyButton value={p.name} label={`Copy ${p.name}`} /> {p.name}</> }]}
        data={[{ id: 'a', name: 'Carol' }]}
        rowKey={(p) => p.id}
        rowHref={(p) => `/p/${p.id}`}
      />,
    )
    const link = screen.getByRole('link', { name: 'Carol' })
    expect(link).toHaveAttribute('href', '/p/a')
    expect(link.querySelector('button')).toBeNull()
    expect(container.querySelector('a button')).toBeNull()
    expect(screen.getByRole('button', { name: 'Copy Carol' }).closest('td')).toHaveClass('[&_:is(a,button,input,select,[role=checkbox]):not([data-row-link])]:relative')
  })
})

describe('Form nested submit', () => {
  it('ignores a submit that bubbles from a nested form', async () => {
    const user = userEvent.setup()
    const outer = vi.fn()
    const inner = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <Form onSubmit={outer}>
        <Input aria-label="Outer" name="outer" />
        <form onSubmit={inner}>
          <Input aria-label="Inner" name="inner" />
        </form>
        <FormSubmit>Save</FormSubmit>
      </Form>,
    )
    await user.type(screen.getByLabelText('Inner'), 'x{Enter}')
    expect(inner).toHaveBeenCalled()
    expect(outer).not.toHaveBeenCalled()
  })
})

describe('ModalFooter Cancel in a dirty Dialog', () => {
  function Host({ dirty }: { dirty: boolean }) {
    const [open, setOpen] = useState(true)
    return (
      <Dialog open={open} onOpenChange={setOpen} title="Edit" dirty={dirty}>
        <ModalFooter onCancel={() => setOpen(false)} confirmLabel="Save" />
      </Dialog>
    )
  }
  it('asks to discard first, then closes', async () => {
    const user = userEvent.setup()
    render(<Host dirty />)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument()
    expect(screen.getByText('Edit')).toBeInTheDocument() // still open behind the prompt
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByText('Edit')).not.toBeInTheDocument())
  })
  it('closes at once when not dirty and still calls onCancel', async () => {
    const user = userEvent.setup()
    render(<Host dirty={false} />)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('ListState emptyState', () => {
  it('null renders nothing instead of the default empty state', () => {
    const { container } = render(<ListState empty emptyState={null}>rows</ListState>)
    expect(container).toBeEmptyDOMElement()
  })
  it('undefined keeps the default', () => {
    render(<ListState empty>rows</ListState>)
    expect(screen.getByText('Nothing here yet')).toBeInTheDocument()
  })
})
