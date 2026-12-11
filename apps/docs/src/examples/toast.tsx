import { Button } from '@avalancheteam1/ui/button'
import { Toaster, toast } from '@avalancheteam1/ui/toast'

export const meta = { group: 'Feedback', name: 'Toast', description: 'Mount <Toaster /> once, then call toast(). Tones: neutral, info, success, warning, error (danger).' }

export function TonesExample() {
  return (
    <>
      <Toaster />
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => toast('Draft saved', { description: 'Only you can see it.' })}>
          Neutral
        </Button>
        <Button variant="secondary" onClick={() => toast.info('New version available')}>
          Info
        </Button>
        <Button variant="secondary" onClick={() => toast.success('Profile updated')}>
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.warning('Your session expires soon')}>
          Warning
        </Button>
        <Button variant="secondary" onClick={() => toast.error('Could not save changes')}>
          Error
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
              loading: 'Saving...',
              success: 'Saved',
              error: 'Save failed',
            })
          }
        >
          Loading, then success
        </Button>
      </div>
    </>
  )
}

// Per-toast options: an action button and an always-visible dismiss button (`closeButton` also works on <Toaster />).
export function ActionExample() {
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast('Item archived', { closeButton: true, action: { label: 'Undo', onClick: () => toast.success('Restored') } })
      }
    >
      Archive with undo
    </Button>
  )
}

// Error toasts carry a close button; the toast stays until it is dismissed or times out. Relies on the single <Toaster /> mounted above.
export function ErrorExample() {
  return (
    <Button variant="secondary" onClick={() => toast.error('Upload failed', { description: 'Check your connection and try again.' })}>
      Show error
    </Button>
  )
}
