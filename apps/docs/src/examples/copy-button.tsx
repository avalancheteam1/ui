import { Link2 } from 'lucide-react'
import { CopyButton } from '@avalancheteam1/ui/copy-button'

export const meta = {
  group: 'Actions',
  name: 'CopyButton',
  description: 'Copies a value with navigator.clipboard. Success and failure are shown and announced via aria-live.',
}

export function IconOnlyExample() {
  return <CopyButton value="0x0000000000000000000000000000000000000000" label="Copy address" />
}

export function WithTextExample() {
  return (
    <CopyButton value="https://team1.network" variant="secondary">
      Copy link
    </CopyButton>
  )
}

export function DisabledExample() {
  return <CopyButton value="nothing" label="Copy" disabled />
}

// Failure state: the clipboard is not available (insecure context, permission denied).
export function FailureExample() {
  return (
    <CopyButton value="x" variant="secondary" writeText={() => Promise.reject(new Error('Clipboard unavailable'))}>
      Copy (fails)
    </CopyButton>
  )
}

// Custom idle icon, e.g. for copy-link buttons.
export function CustomIconExample() {
  return <CopyButton value="https://team1.network/perks" label="Copy member link" icon={<Link2 />} />
}
