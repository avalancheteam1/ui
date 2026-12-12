import { Lock } from 'lucide-react'
import { AccessDenied } from '@avalancheteam1/ui/access-denied'

export const meta = { group: 'Feedback', name: 'AccessDenied', description: 'Permission-denied block with a link or button back.' }

export function WithLinkExample() {
  return <AccessDenied backHref="#/access-denied" />
}

export function WithButtonExample() {
  return <AccessDenied title="Admins only" description="Ask an admin for access." onBack={() => {}} labels={{ back: "Back" }} />
}

export function NoActionExample() {
  return <AccessDenied />
}

export function WithIconExample() {
  return <AccessDenied icon={<Lock />} onBack={() => {}} />
}
