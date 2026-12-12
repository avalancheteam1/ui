import { useState } from 'react'
import { SocialLink } from '@avalancheteam1/ui/social-link'
import { SocialLinksInput, type SocialLinkValue } from '@avalancheteam1/ui/social-links-input'

export const meta = {
  group: 'Forms',
  name: 'SocialLinksInput',
  description:
    'Editable list of social accounts. Paste one or several links into the empty row and each platform is detected (x.com selects X, t.me selects Telegram); values become canonical on blur and each row links to the profile.',
}

// Paste https://t.me/team1_network into the empty row: it becomes a Telegram row storing team1_network. Pasting several links adds one row each.
export function DefaultExample() {
  const [links, setLinks] = useState<SocialLinkValue[]>([
    { platform: 'x', value: 'team1_network' },
    { platform: 'website', value: 'https://team1.network' },
  ])
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <SocialLinksInput label="Socials" value={links} onValueChange={setLinks} />
      <div className="flex flex-col gap-1">
        {links.map((l, i) => (
          <SocialLink key={i} platform={l.platform} value={l.value} />
        ))}
      </div>
    </div>
  )
}

export function ErrorExample() {
  const [links, setLinks] = useState<SocialLinkValue[]>([{ platform: 'github', value: 'avalancheteam1' }])
  return (
    <div className="w-full max-w-lg">
      <SocialLinksInput label="Project links" value={links} onValueChange={setLinks} max={3} error="Add at least one link." />
    </div>
  )
}
