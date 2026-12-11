import { Breadcrumbs } from '@avalancheteam1/ui/breadcrumbs'

export const meta = { group: 'Navigation', name: 'Breadcrumbs', description: 'Breadcrumb trail; the last item is the current page.' }

export function BasicExample() {
  return <Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Members', href: '#' }, { label: 'Ada Lovelace' }]} />
}
