import { NotFound } from '@avalancheteam1/ui/not-found'

export const meta = { group: 'Feedback', name: 'NotFound', description: '404 block with a way back.' }

export function BasicExample() {
  return <NotFound titleAs="h2" backHref="#" />
}
