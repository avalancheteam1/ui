import { Stepper } from '@avalancheteam1/ui/stepper'

export const meta = { group: 'Navigation', name: 'Stepper', description: 'Read-only progress through a multi-step flow.' }

const steps = [{ label: 'Account', description: 'Email and password' }, { label: 'Profile' }, { label: 'Done' }]

export function HorizontalExample() {
  return <Stepper steps={steps} current={1} />
}

export function VerticalExample() {
  return <Stepper steps={steps} current={1} orientation="vertical" />
}

export function StepToneExample() {
  return <Stepper current={2} steps={[{ label: 'Details', tone: 'success' }, { label: 'Review', tone: 'danger', description: 'Needs a fix' }, { label: 'Publish' }]} />
}
