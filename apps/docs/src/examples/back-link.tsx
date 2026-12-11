import { BackLink } from '@avalancheteam1/ui/back-link'

export const meta = { group: 'Actions', name: 'BackLink', description: 'Back link rendered as <a>; use the render prop for router links.' }

export function BasicExample() {
  return <BackLink href="#/back-link" />
}

export function CustomLabelExample() {
  return <BackLink href="#/back-link">All members</BackLink>
}
