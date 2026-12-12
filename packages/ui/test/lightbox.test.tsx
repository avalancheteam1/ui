import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../src/button'
import { LabelsProvider } from '../src/labels'
import { Lightbox, type LightboxImage } from '../src/lightbox'

const images: LightboxImage[] = [
  { src: 'a.png', alt: 'Alpha', caption: 'First caption' },
  { src: 'b.png', alt: 'Beta' },
  { src: 'c.png', alt: 'Gamma', caption: 'Third caption' },
]

const shown = () => screen.getByRole('dialog').querySelector('img')?.getAttribute('alt')

/** The thumbnail-grid pattern: the app owns `open` and `index`. */
function Grid({ onIndexChange }: { onIndexChange?: (i: number) => void }) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  return (
    <>
      {images.map((img, i) => (
        <Button key={img.src} onClick={() => (setIndex(i), setOpen(true))}>
          {`Open ${img.alt}`}
        </Button>
      ))}
      <Lightbox
        images={images}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={(i) => (setIndex(i), onIndexChange?.(i))}
      />
    </>
  )
}

afterEach(() => {
  document.documentElement.style.direction = ''
})

describe('Lightbox', () => {
  it('opens from the trigger, Escape closes and focus returns to it', async () => {
    const user = userEvent.setup()
    render(<Lightbox images={images} trigger={<Button>View</Button>} className="extra" />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const trigger = screen.getByRole('button', { name: 'View' })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Image viewer' })
    expect(dialog).toHaveClass('extra')
    expect(shown()).toBe('Alpha')
    expect(screen.getByText('First caption')).toBeInTheDocument()
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('opens at the clicked thumbnail and returns focus to it; the close button closes', async () => {
    const user = userEvent.setup()
    render(<Grid />)
    const thumb = screen.getByRole('button', { name: 'Open Gamma' })
    await user.click(thumb)
    await screen.findByRole('dialog')
    expect(shown()).toBe('Gamma')
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(thumb).toHaveFocus()
  })

  it('steps with buttons and keys, wraps around, Home/End jump, and announces the position', async () => {
    const user = userEvent.setup()
    const onIndexChange = vi.fn()
    render(<Grid onIndexChange={onIndexChange} />)
    await user.click(screen.getByRole('button', { name: 'Open Alpha' }))
    await screen.findByRole('dialog')
    const live = screen.getByText('1 of 3: Alpha').closest('[aria-live]')
    expect(live).toHaveAttribute('aria-live', 'polite')

    await user.click(screen.getByRole('button', { name: 'Next image' }))
    expect(shown()).toBe('Beta')
    // Announces what the image is, not only where; the visible "2 of 3" is not read a second time.
    expect(live).toHaveTextContent('2 of 3: Beta')
    expect(screen.getByText('2 of 3').closest('[aria-hidden="true"]')).not.toBeNull()
    await user.keyboard('{ArrowRight}')
    expect(shown()).toBe('Gamma')
    await user.keyboard('{ArrowRight}')
    expect(shown()).toBe('Alpha')
    await user.keyboard('{ArrowLeft}')
    expect(shown()).toBe('Gamma')
    await user.keyboard('{Home}')
    expect(shown()).toBe('Alpha')
    await user.keyboard('{End}')
    expect(shown()).toBe('Gamma')
    await user.click(screen.getByRole('button', { name: 'Previous image' }))
    expect(shown()).toBe('Beta')
    expect(onIndexChange.mock.calls.map((c) => c[0])).toEqual([1, 2, 0, 2, 0, 2, 1])
  })

  it('leaves modified arrow keys (Alt+ArrowLeft is browser back) to the browser', async () => {
    const user = userEvent.setup()
    render(<Lightbox images={images} defaultOpen />)
    await screen.findByRole('dialog')
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}{Control>}{ArrowRight}{/Control}{Meta>}{End}{/Meta}')
    expect(shown()).toBe('Alpha')
  })

  it('in right-to-left, ArrowLeft goes to the next image', async () => {
    document.documentElement.style.direction = 'rtl'
    const user = userEvent.setup()
    render(<Lightbox images={images} defaultOpen />)
    await screen.findByRole('dialog')
    await user.keyboard('{ArrowLeft}')
    expect(shown()).toBe('Beta')
    await user.keyboard('{ArrowRight}')
    expect(shown()).toBe('Alpha')
  })

  it('touch swipe towards the start goes forward; mouse drags do not', async () => {
    render(<Lightbox images={images} defaultOpen />)
    const stage = (await screen.findByRole('dialog')).querySelector('img')!.parentElement!
    const touch = { pointerType: 'touch', pointerId: 1, isPrimary: true }
    fireEvent.pointerDown(stage, { ...touch, clientX: 200 })
    fireEvent.pointerUp(stage, { ...touch, clientX: 100 })
    expect(shown()).toBe('Beta')
    fireEvent.pointerDown(stage, { pointerType: 'mouse', pointerId: 2, isPrimary: true, clientX: 200 })
    fireEvent.pointerUp(stage, { pointerType: 'mouse', pointerId: 2, isPrimary: true, clientX: 100 })
    expect(shown()).toBe('Beta')
    fireEvent.pointerDown(stage, { ...touch, clientX: 100 })
    fireEvent.pointerUp(stage, { ...touch, clientX: 120 })
    expect(shown()).toBe('Beta')
  })

  it('a second finger (a pinch) or a cancelled pointer does not swipe', async () => {
    render(<Lightbox images={images} defaultOpen />)
    const stage = (await screen.findByRole('dialog')).querySelector('img')!.parentElement!
    fireEvent.pointerDown(stage, { pointerType: 'touch', pointerId: 1, isPrimary: true, clientX: 100 })
    fireEvent.pointerDown(stage, { pointerType: 'touch', pointerId: 2, isPrimary: false, clientX: 300 })
    fireEvent.pointerUp(stage, { pointerType: 'touch', pointerId: 2, isPrimary: false, clientX: 400 })
    fireEvent.pointerUp(stage, { pointerType: 'touch', pointerId: 1, isPrimary: true, clientX: 20 })
    expect(shown()).toBe('Alpha')
    // Another pointer's up does not end the primary one's swipe with its own position.
    fireEvent.pointerDown(stage, { pointerType: 'touch', pointerId: 3, isPrimary: true, clientX: 100 })
    fireEvent.pointerUp(stage, { pointerType: 'touch', pointerId: 4, isPrimary: false, clientX: 20 })
    expect(shown()).toBe('Alpha')
    fireEvent.pointerCancel(stage, { pointerType: 'touch', pointerId: 3, isPrimary: true })
    fireEvent.pointerUp(stage, { pointerType: 'touch', pointerId: 3, isPrimary: true, clientX: 20 })
    expect(shown()).toBe('Alpha')
  })

  it('a single image has no previous/next and ignores arrow keys', async () => {
    const user = userEvent.setup()
    const onIndexChange = vi.fn()
    render(<Lightbox images={[images[0]!]} defaultOpen onIndexChange={onIndexChange} />)
    await screen.findByRole('dialog')
    expect(screen.queryByRole('button', { name: 'Next image' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Previous image' })).not.toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(onIndexChange).not.toHaveBeenCalled()
  })

  it('clamps an out-of-range or invalid index and renders nothing without images', async () => {
    const { rerender } = render(<Lightbox images={images} index={99} open />)
    await screen.findByRole('dialog')
    expect(shown()).toBe('Gamma')
    rerender(<Lightbox images={images} index={-4} open />)
    expect(shown()).toBe('Alpha')
    rerender(<Lightbox images={images} index={Number.NaN} open />)
    expect(shown()).toBe('Alpha')
    rerender(<Lightbox images={[]} open trigger={<Button>View</Button>} />)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'View' })).not.toBeInTheDocument()
  })

  it('closes when emptied, so a refill does not pop it open again', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<Lightbox images={images} defaultOpen onOpenChange={onOpenChange} />)
    await screen.findByRole('dialog')
    rerender(<Lightbox images={[]} defaultOpen onOpenChange={onOpenChange} />)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(<Lightbox images={images} defaultOpen onOpenChange={onOpenChange} />)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('a controlled index only moves when the parent updates it', async () => {
    const user = userEvent.setup()
    const onIndexChange = vi.fn()
    render(<Lightbox images={images} index={1} onIndexChange={onIndexChange} defaultOpen />)
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: 'Next image' }))
    expect(onIndexChange).toHaveBeenCalledWith(2)
    expect(shown()).toBe('Beta')
  })

  it('shows the alt text and announces an error when the image fails to load', async () => {
    render(<Lightbox images={images} defaultOpen />)
    const img = (await screen.findByRole('dialog')).querySelector('img')!
    fireEvent.error(img)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the image')
    expect(screen.getByText('Alpha')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('a zoomed image that breaks unzooms and keeps focus on the zoom button', async () => {
    const user = userEvent.setup()
    render(<Lightbox images={images} defaultOpen />)
    await screen.findByRole('dialog')
    const zoom = screen.getByRole('button', { name: 'Zoom' })
    await user.click(zoom)
    expect(zoom).toHaveFocus()
    fireEvent.error(screen.getByRole('dialog').querySelector('img')!)
    expect(zoom).toHaveFocus()
    expect(zoom).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('group')).not.toHaveAttribute('tabindex')
    await user.click(zoom)
    expect(zoom).toHaveAttribute('aria-pressed', 'false')
  })

  it('zoom toggles natural size, makes the stage focusable, and resets on navigation', async () => {
    const user = userEvent.setup()
    render(<Lightbox images={images} defaultOpen />)
    await screen.findByRole('dialog')
    // One fixed name; the state is aria-pressed.
    const zoom = screen.getByRole('button', { name: 'Zoom' })
    expect(zoom).toHaveAttribute('aria-pressed', 'false')
    await user.click(zoom)
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'true')
    const stage = screen.getByRole('group')
    expect(stage).not.toHaveAttribute('aria-label')
    expect(stage).toHaveAttribute('tabindex', '0')
    // Arrow keys pan the focused stage instead of navigating.
    stage.focus()
    await user.keyboard('{ArrowRight}')
    expect(shown()).toBe('Alpha')
    await user.click(screen.getByRole('button', { name: 'Next image' }))
    expect(shown()).toBe('Beta')
    expect(zoom).toHaveAttribute('aria-pressed', 'false')
  })

  it('clicking the image with a mouse toggles zoom', async () => {
    const user = userEvent.setup()
    render(<Lightbox images={images} defaultOpen />)
    const img = (await screen.findByRole('dialog')).querySelector('img')!
    expect(img).toHaveClass('cursor-zoom-in')
    await user.click(img)
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'true')
    expect(img).toHaveClass('cursor-zoom-out')
    await user.click(img)
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('zoom resets when the parent closes and reopens or changes the index', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Lightbox images={images} open index={0} />)
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: 'Zoom' }))
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'true')
    rerender(<Lightbox images={images} open index={1} />)
    expect(shown()).toBe('Beta')
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'false')
    await user.click(screen.getByRole('button', { name: 'Zoom' }))
    rerender(<Lightbox images={images} open={false} index={1} />)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    rerender(<Lightbox images={images} open index={1} />)
    await screen.findByRole('dialog')
    expect(screen.getByRole('button', { name: 'Zoom' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('takes labels from the prop and the provider, with locale-formatted numbers', async () => {
    render(
      <LabelsProvider locale="ar-EG" labels={{ lightbox: { close: 'Schließen' } }}>
        <Lightbox images={images} defaultOpen labels={{ next: 'Weiter', position: (c, t) => `Bild ${c} von ${t}` }} />
      </LabelsProvider>,
    )
    await screen.findByRole('dialog')
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
    expect(screen.getByText(`Bild ${new Intl.NumberFormat('ar-EG').format(1)} von ${new Intl.NumberFormat('ar-EG').format(3)}`)).toBeInTheDocument()
  })

  it('falls back instead of crashing on a malformed locale', async () => {
    render(
      <LabelsProvider locale="en_US">
        <Lightbox images={images} defaultOpen />
      </LabelsProvider>,
    )
    await screen.findByRole('dialog')
    expect(screen.getByText('1 of 3')).toBeInTheDocument()
  })
})
