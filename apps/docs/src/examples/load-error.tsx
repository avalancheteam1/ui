import { TriangleAlert } from 'lucide-react'
import { LoadError } from '@avalancheteam1/ui/load-error'

export const meta = { group: 'Feedback', name: 'LoadError', description: 'Block-level load failure with role="alert" and an optional retry.' }

export function WithRetryExample() {
  return <LoadError onRetry={() => {}} />
}

export function CustomMessageExample() {
  return <LoadError title="Members unavailable" message="The members service did not respond." />
}

export function WithIconExample() {
  return <LoadError icon={<TriangleAlert />} onRetry={() => {}} />
}

// One inline line for cards and feeds.
export function CompactExample() {
  return <LoadError compact title="Failed to load" message="Service unavailable." onRetry={() => {}} />
}
