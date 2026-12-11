import { StatusPill } from '@avalancheteam1/ui/status-pill'

export const meta = { group: 'Display', name: 'StatusPill', description: 'Badge with a status dot, pulsing for live states.' }

export function BasicExample() {
  return (
    <>
      <StatusPill tone="neutral" dot>
        Upcoming
      </StatusPill>
      <StatusPill tone="success" pulse>
        Open for submissions
      </StatusPill>
      <StatusPill tone="info" dot>
        Judging
      </StatusPill>
      <StatusPill tone="accent">Featured</StatusPill>
    </>
  )
}

export function OutlineExample() {
  return (
    <StatusPill tone="danger" variant="outline" pulse>
      Live
    </StatusPill>
  )
}
