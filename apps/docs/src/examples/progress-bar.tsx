import { ProgressBar } from '@avalancheteam1/ui/progress-bar'

export const meta = { group: 'Display', name: 'ProgressBar', description: 'Determinate progress with role="progressbar" and tones.' }

export function BasicExample() {
  return <ProgressBar aria-label="Upload" value={40} className="max-w-sm" />
}

export function TonesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ProgressBar aria-label="Info" tone="info" value={30} />
      <ProgressBar aria-label="Success" tone="success" value={100} />
      <ProgressBar aria-label="Warning" tone="warning" value={65} />
      <ProgressBar aria-label="Danger" tone="danger" value={90} />
    </div>
  )
}

export function CustomMaxExample() {
  return <ProgressBar aria-label="Step 2 of 5" value={2} max={5} className="max-w-sm" />
}

// Percentage after the bar; minPercent keeps tiny progress visible.
export function ShowValueExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ProgressBar aria-label="Onboarding" value={64} showValue />
      <ProgressBar aria-label="Import" value={0.4} showValue minPercent={3} />
    </div>
  )
}

export function NeutralExample() {
  return <ProgressBar className="w-full max-w-sm" aria-label="Storage" value={60} tone="neutral" />
}
