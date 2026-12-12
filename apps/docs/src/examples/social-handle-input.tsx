import { useState } from 'react'
import { SocialHandleInput } from '@avalancheteam1/ui/social-handle-input'

export const meta = {
  group: 'Forms',
  name: 'SocialHandleInput',
  description:
    'Input for one social account. Paste a handle, @handle or profile URL; on blur it becomes one canonical value (t.me/foo, @foo and foo all become foo), with the profile link below.',
}

// Paste https://t.me/team1_network or @team1_network and leave the field.
export function TelegramExample() {
  const [value, setValue] = useState('')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SocialHandleInput platform="telegram" value={value} onValueChange={setValue} />
      <p className="text-sm text-fg-muted">Stored: <span>{value ? <code>{value}</code> : 'nothing'}</span></p>
    </div>
  )
}

export function PlatformsExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SocialHandleInput platform="x" defaultValue="team1_network" required />
      <SocialHandleInput platform="linkedin" defaultValue="company/team1" />
      <SocialHandleInput platform="youtube" />
    </div>
  )
}

// An x.com link in the Telegram field is flagged after blur.
export function WrongPlatformExample() {
  return (
    <div className="w-full max-w-sm">
      <SocialHandleInput platform="telegram" defaultValue="https://x.com/team1_network" />
    </div>
  )
}
