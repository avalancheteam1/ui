import { Banner } from '@avalancheteam1/ui/banner'

export const meta = { group: 'Feedback', name: 'Banner', description: 'Inline message strip in any tone.' }

export function TonesExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Banner tone="neutral">A neutral note.</Banner>
      <Banner tone="info" title="Heads up">Something to know.</Banner>
      <Banner tone="success">Saved.</Banner>
      <Banner tone="warning" title="Maintenance">Saturday 02:00 UTC.</Banner>
      <Banner tone="danger" onDismiss={() => {}}>Payment failed.</Banner>
    </div>
  )
}

export function AccentExample() {
  return <Banner tone="accent" title="New">Your chapter page has a fresh look.</Banner>
}

export function QuietWarningExample() {
  return <Banner tone="warning" role="status">A warning that is not urgent is announced politely.</Banner>
}
