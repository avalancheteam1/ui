import { ErrorBanner } from '@avalancheteam1/ui/error-banner'

export const meta = { group: 'Feedback', name: 'ErrorBanner', description: 'Inline error strip with role="alert" and an optional retry.' }

export function BasicExample() {
  return <ErrorBanner className="w-full">Could not save your changes.</ErrorBanner>
}

export function WithRetryExample() {
  return (
    <ErrorBanner className="w-full" onRetry={() => {}}>
      Could not save your changes.
    </ErrorBanner>
  )
}
