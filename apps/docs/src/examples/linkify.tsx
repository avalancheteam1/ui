import { Linkify } from '@avalancheteam1/ui/linkify'

export const meta = { group: 'Display', name: 'Linkify', description: 'Plain text with http(s) URLs and email addresses as safe links.' }

export function BasicExample() {
  return (
    <p className="max-w-md text-sm">
      <Linkify text="Slides are at https://team1.network/slides (see page 3). Questions? Mail hello@team1.network." />
    </p>
  )
}
