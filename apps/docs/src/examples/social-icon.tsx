import { SocialIcon, detectSocialPlatform, type SocialPlatform } from '@avalancheteam1/ui/social-icon'

export const meta = {
  group: 'Display',
  name: 'SocialIcon',
  description:
    'Platform icon: brand glyph where one exists, lucide otherwise. Drawn in currentColor, so it follows the text colour and the theme.',
}

const platforms: SocialPlatform[] = [
  'x',
  'discord',
  'telegram',
  'github',
  'linkedin',
  'instagram',
  'reddit',
  'youtube',
  'tiktok',
  'twitch',
  'farcaster',
  'linktree',
  'medium',
  'facebook',
  'bluesky',
  'google',
  'podcast',
  'blog',
  'website',
  'buildersHub',
  'arena',
]

export function AllPlatformsExample() {
  return (
    <ul className="flex flex-wrap gap-4 text-fg">
      {platforms.map((platform) => (
        <li key={platform} className="flex items-center gap-2 text-sm">
          <SocialIcon platform={platform} size={20} />
          {platform}
        </li>
      ))}
    </ul>
  )
}

export function ColourExample() {
  return (
    <div className="flex items-center gap-4">
      <SocialIcon platform="github" size={32} className="text-fg-strong" />
      <SocialIcon platform="github" size={32} className="text-fg-accent" />
      <SocialIcon platform="github" size={32} className="text-fg-muted" />
    </div>
  )
}

// Standalone icon: give it a name for assistive tech.
export function LabelledExample() {
  return <SocialIcon platform="discord" size={24} label="Discord" />
}

// Platform from a link's host; unknown hosts get the globe.
export function DetectExample() {
  const urls = ['https://github.com/avalancheteam1', 'bsky.app/profile/team1', 'https://example.com']
  return (
    <ul className="flex flex-col gap-2 text-sm text-fg">
      {urls.map((url) => (
        <li key={url} className="flex items-center gap-2">
          <SocialIcon platform={detectSocialPlatform(url)} size={16} />
          {url}
        </li>
      ))}
    </ul>
  )
}
